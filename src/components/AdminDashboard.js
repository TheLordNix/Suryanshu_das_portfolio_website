import React, { useMemo, useState } from 'react';
import { portfolioData, savePortfolioData } from '../data/portfolioData';

const SECTIONS = [
  { id: 'overview', label: 'Overview', icon: '▦' },
  { id: 'projects', label: 'Projects', icon: '⌘' },
  { id: 'experiences', label: 'Experience & Certifications', icon: '▤' },
  { id: 'skills', label: 'Skills', icon: '✳' },
  { id: 'education', label: 'Education', icon: '⌂' },
  { id: 'about', label: 'About Me', icon: '☺' },
  { id: 'media', label: 'Media & Resume', icon: '↥' },
];

const EMPTY = {
  projects: { title: '', url: '', points: '', image: '', imageAlt: '' },
  experiences: { type: 'experience', title: '', organization: '', description: '', documentUrl: '', image: '', imageAlt: '' },
  skills: { name: '', category: '' },
  education: { title: '', details: '', image: '', imageAlt: '' },
};

const LABELS = {
  projects: 'Project',
  experiences: 'Experience / certification',
  skills: 'Skill',
  education: 'Education entry',
};

function makeId() {
  return `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function readFile(file, maxBytes = 1500000) {
  return new Promise((resolve, reject) => {
    if (!file) return resolve('');
    if (file.size > maxBytes) return reject(new Error('File is too large for this local prototype. Choose a smaller file.'));
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read this file.'));
    reader.readAsDataURL(file);
  });
}

function Field({ label, value, onChange, placeholder, multiline = false, type = 'text', required = false }) {
  const common = 'w-full rounded-xl border border-stone-200 bg-white px-3.5 py-3 text-sm text-stone-800 outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-100';
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">{label}</span>
      {multiline ? (
        <textarea className={`${common} min-h-28 resize-y`} value={value || ''} onChange={onChange} placeholder={placeholder} required={required} />
      ) : (
        <input className={common} type={type} value={value || ''} onChange={onChange} placeholder={placeholder} required={required} />
      )}
    </label>
  );
}

function UploadField({ label, value, onChange, accept = 'image/*', help }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError('');
    setBusy(true);
    try {
      const data = await readFile(file);
      onChange(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
      event.target.value = '';
    }
  };
  return (
    <div className="space-y-2">
      <span className="block text-xs font-semibold uppercase tracking-wide text-stone-500">{label}</span>
      <div className="flex flex-wrap items-center gap-3">
        {value && accept.startsWith('image') && <img src={value} alt="Upload preview" className="h-14 w-20 rounded-lg border border-stone-200 bg-white object-contain" />}
        <label className="inline-flex cursor-pointer items-center rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50">
          {busy ? 'Reading…' : 'Choose file'}
          <input type="file" accept={accept} className="hidden" onChange={handleFile} />
        </label>
        {value && <button type="button" onClick={() => onChange('')} className="text-xs text-red-600 hover:underline">Remove</button>}
      </div>
      {help && <p className="text-xs text-stone-400">{help}</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-[#fffdf8] shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-200 bg-[#fffdf8] px-6 py-4">
          <h2 className="text-lg font-bold text-stone-900">{title}</h2>
          <button onClick={onClose} className="rounded-lg px-3 py-1 text-xl text-stone-500 hover:bg-stone-100" aria-label="Close">×</button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState(() => JSON.parse(JSON.stringify(portfolioData)));
  const [section, setSection] = useState('overview');
  const [search, setSearch] = useState('');
  const [editor, setEditor] = useState(null);
  const [notice, setNotice] = useState('');
  const [resumeBusy, setResumeBusy] = useState(false);
  const [profileDraft, setProfileDraft] = useState(() => ({
    ...portfolioData.profile,
    about: (portfolioData.profile.about || []).join('\n'),
    coding: (portfolioData.profile.coding || []).join('\n'),
    hobbies: (portfolioData.profile.hobbies || []).join('\n'),
    languages: (portfolioData.profile.languages || []).join('\n'),
  }));

  const counts = useMemo(() => ({
    projects: data.projects.length,
    experiences: data.experiences.length,
    skills: data.skills.length,
    education: data.education.length,
  }), [data]);

  const persist = (next) => {
    const result = savePortfolioData(next);
    if (!result.success) {
      setNotice('Could not save. Browser storage may be full; try a smaller image or resume.');
      return false;
    }
    setData(next);
    setNotice('Saved in this browser. Refresh the public portfolio to see the changes.');
    return true;
  };

  const openNew = (collection) => setEditor({ collection, item: { ...EMPTY[collection] }, isNew: true });
  const openEdit = (collection, item) => setEditor({ collection, item: { ...item, points: Array.isArray(item.points) ? item.points.join('\n') : (typeof item.points === 'string' ? item.points : ''), details: Array.isArray(item.details) ? item.details.join('\n') : (typeof item.details === 'string' ? item.details : '') }, isNew: false });

  const saveItem = (event) => {
    event.preventDefault();
    const { collection, item, isNew } = editor;
    const prepared = { ...item, id: item.id || makeId() };
    if (collection === 'projects') prepared.points = item.points.split('\n').map(x => x.trim()).filter(Boolean);
    if (collection === 'education') prepared.details = item.details.split('\n').map(x => x.trim()).filter(Boolean);
    const next = { ...data, [collection]: isNew ? [...data[collection], prepared] : data[collection].map(x => x.id === prepared.id ? prepared : x) };
    if (persist(next)) setEditor(null);
  };

  const deleteItem = (collection, id) => {
    if (!window.confirm('Delete this entry? This change is saved in this browser.')) return;
    persist({ ...data, [collection]: data[collection].filter(x => x.id !== id) });
  };

  const saveProfile = (event) => {
    event.preventDefault();
    const profile = {
      ...profileDraft,
      about: String(profileDraft.about || '').split('\n').map(x => x.trim()).filter(Boolean),
      coding: String(profileDraft.coding || '').split('\n').map(x => x.trim()).filter(Boolean),
      hobbies: String(profileDraft.hobbies || '').split('\n').map(x => x.trim()).filter(Boolean),
      languages: String(profileDraft.languages || '').split('\n').map(x => x.trim()).filter(Boolean),
    };
    if (persist({ ...data, profile })) setNotice('About Me content saved locally. Refresh the public portfolio to see changes.');
  };

  const uploadResume = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setResumeBusy(true);
    try {
      const resumeUrl = await readFile(file, 1800000);
      persist({ ...data, profile: { ...data.profile, resumeUrl } });
      setNotice('Resume saved locally. It is not uploaded to a server yet.');
    } catch (err) {
      setNotice(err.message);
    } finally {
      setResumeBusy(false);
      event.target.value = '';
    }
  };

  const filtered = section !== 'overview' && section !== 'media' && section !== 'about'
    ? data[section].filter(item => JSON.stringify(item).toLowerCase().includes(search.toLowerCase()))
    : [];

  const title = SECTIONS.find(x => x.id === section)?.label || 'Overview';
  const collections = ['projects', 'experiences', 'skills', 'education'];

  return (
    <div className="min-h-screen bg-[#f5f1e8] text-stone-800">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col bg-[#211f1b] text-stone-100 md:flex">
        <div className="border-b border-white/10 px-6 py-6">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-300">Portfolio CMS</p>
          <h1 className="mt-2 text-xl font-bold">Suryanshu Das</h1>
          <p className="mt-1 text-xs text-stone-400">Personal website administration</p>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-5">
          {SECTIONS.map(item => (
            <button key={item.id} onClick={() => { setSection(item.id); setSearch(''); }} className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${section === item.id ? 'bg-amber-700 text-white' : 'text-stone-300 hover:bg-white/10 hover:text-white'}`}>
              <span className="w-5 text-center text-base">{item.icon}</span>{item.label}
            </button>
          ))}
        </nav>
        <div className="border-t border-white/10 p-5 text-xs leading-relaxed text-stone-400">
          Local prototype mode<br />Changes stay in this browser.
        </div>
      </aside>

      <div className="md:pl-64">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-200 bg-[#fffdf8]/95 px-5 py-4 backdrop-blur md:px-9">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">Admin / {title}</p>
            <h2 className="mt-1 text-xl font-bold text-stone-900">{title}</h2>
          </div>
          <a href="/" className="rounded-lg border border-stone-300 px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100">← View portfolio</a>
        </header>

        <div className="border-b border-stone-200 bg-[#eee6d8] px-5 py-2.5 text-xs text-stone-700 md:px-9">
          <strong>Prototype:</strong> This dashboard currently saves to this browser only. Do not treat it as secure or publish it as a live admin system yet.
        </div>

        <main className="mx-auto max-w-6xl p-5 pb-24 md:p-9">
          {notice && <div className="mb-5 flex items-start justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"><span>{notice}</span><button onClick={() => setNotice('')} aria-label="Dismiss" className="font-bold">×</button></div>}

          {section === 'overview' && <>
            <div className="mb-8">
              <p className="text-sm text-stone-500">Welcome back. Manage the content displayed on your portfolio.</p>
              <h3 className="mt-2 text-2xl font-bold text-stone-900">Your portfolio at a glance</h3>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {collections.map(key => <button key={key} onClick={() => setSection(key)} className="rounded-2xl border border-stone-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <p className="text-sm font-medium text-stone-500">{key === 'experiences' ? 'Experience & Certifications' : key[0].toUpperCase() + key.slice(1)}</p>
                <p className="mt-3 text-4xl font-bold text-stone-900">{counts[key]}</p>
                <p className="mt-2 text-xs text-amber-800">Manage entries →</p>
              </button>)}
            </div>
            <div className="mt-8 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
              <section className="rounded-2xl border border-stone-200 bg-white p-6">
                <h4 className="font-bold text-stone-900">Quick actions</h4>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {collections.map(key => <button key={key} onClick={() => openNew(key)} className="rounded-xl border border-stone-200 px-4 py-3 text-left text-sm font-semibold hover:border-amber-600 hover:bg-amber-50">＋ Add {LABELS[key].toLowerCase()}</button>)}
                </div>
              </section>
              <section className="rounded-2xl border border-stone-200 bg-white p-6">
                <h4 className="font-bold text-stone-900">Before going live</h4>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-stone-600">
                  <li>Connect real authentication and server-side authorization.</li>
                  <li>Move content from browser storage to a database.</li>
                  <li>Move uploaded files to private object storage.</li>
                  <li>Test publishing and public read permissions.</li>
                </ul>
              </section>
            </div>
          </>}

          {collections.includes(section) && <>
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div><p className="text-sm text-stone-500">Add, update or remove portfolio content.</p><h3 className="mt-1 text-2xl font-bold">{title}</h3></div>
              <button onClick={() => openNew(section)} className="rounded-xl bg-[#9a542d] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#824321]">＋ Add {LABELS[section]}</button>
            </div>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder={`Search ${title.toLowerCase()}…`} className="mb-4 w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none focus:border-amber-700 sm:max-w-sm" />
            <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
              {filtered.length === 0 ? <div className="p-10 text-center"><p className="font-semibold text-stone-700">Nothing here yet</p><p className="mt-1 text-sm text-stone-500">Add your first {LABELS[section].toLowerCase()} entry.</p></div> : filtered.map(item => <div key={item.id} className="flex flex-col gap-4 border-b border-stone-100 p-5 last:border-0 sm:flex-row sm:items-center">
                {item.image && <img src={item.image} alt="" className="h-14 w-16 rounded-lg border border-stone-100 bg-stone-50 object-contain" />}
                <div className="min-w-0 flex-1"><p className="font-semibold text-stone-900">{item.title || item.name}</p><p className="mt-1 truncate text-xs text-stone-500">{item.organization || item.category || item.url || (Array.isArray(item.details) ? item.details.join(' · ') : '') || (Array.isArray(item.points) ? item.points.join(' · ') : '') || item.description || ''}</p></div>
                <div className="flex gap-2"><button onClick={() => openEdit(section, item)} className="rounded-lg border border-stone-300 px-3 py-2 text-xs font-semibold hover:bg-stone-50">Edit</button><button onClick={() => deleteItem(section, item.id)} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50">Delete</button></div>
              </div>)}
            </div>
          </>}

          {section === 'about' && <>
            <div className="mb-6"><p className="text-sm text-stone-500">Edit all text and profile details displayed in your About window.</p><h3 className="mt-1 text-2xl font-bold">About Me content</h3></div>
            <form onSubmit={saveProfile} className="space-y-5 rounded-2xl border border-stone-200 bg-white p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Display name" value={profileDraft.displayName} onChange={e => setProfileDraft({ ...profileDraft, displayName: e.target.value })} required />
                <Field label="Native name" value={profileDraft.nativeName} onChange={e => setProfileDraft({ ...profileDraft, nativeName: e.target.value })} />
                <Field label="Headline (home screen)" value={profileDraft.headline} onChange={e => setProfileDraft({ ...profileDraft, headline: e.target.value })} />
                <Field label="Short description" value={profileDraft.description} onChange={e => setProfileDraft({ ...profileDraft, description: e.target.value })} multiline />
                <Field label="Email" value={profileDraft.email} onChange={e => setProfileDraft({ ...profileDraft, email: e.target.value })} type="email" />
                <Field label="Phone" value={profileDraft.phone} onChange={e => setProfileDraft({ ...profileDraft, phone: e.target.value })} />
              </div>
              <UploadField label="Profile photo" value={profileDraft.photo} onChange={value => setProfileDraft({ ...profileDraft, photo: value })} help="Upload a square profile image." />
              <Field label="About paragraphs (one per line)" value={profileDraft.about} onChange={e => setProfileDraft({ ...profileDraft, about: e.target.value })} multiline />
              <Field label="Coding interests (one per line)" value={profileDraft.coding} onChange={e => setProfileDraft({ ...profileDraft, coding: e.target.value })} multiline />
              <Field label="Hobbies (one per line)" value={profileDraft.hobbies} onChange={e => setProfileDraft({ ...profileDraft, hobbies: e.target.value })} multiline />
              <Field label="Languages (one per line)" value={profileDraft.languages} onChange={e => setProfileDraft({ ...profileDraft, languages: e.target.value })} multiline />
              <div className="flex justify-end border-t border-stone-200 pt-4"><button type="submit" className="rounded-xl bg-[#9a542d] px-5 py-3 text-sm font-semibold text-white hover:bg-[#824321]">Save About Me</button></div>
            </form>
          </>}

          {section === 'media' && <>
            <div className="mb-6"><p className="text-sm text-stone-500">Manage the files used by your portfolio.</p><h3 className="mt-1 text-2xl font-bold">Media & Resume</h3></div>
            <div className="grid gap-5 lg:grid-cols-2">
              <section className="rounded-2xl border border-stone-200 bg-white p-6">
                <h4 className="font-bold">Resume</h4><p className="mt-1 text-sm text-stone-500">Upload the PDF linked from your About section.</p>
                <div className="mt-5 rounded-xl border border-dashed border-stone-300 bg-stone-50 p-5">
                  <p className="text-sm font-medium">{data.profile.resumeUrl ? 'A resume is currently configured' : 'No resume configured'}</p>
                  <label className="mt-4 inline-flex cursor-pointer items-center rounded-lg bg-[#9a542d] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#824321]">{resumeBusy ? 'Uploading locally…' : 'Choose resume PDF'}<input type="file" accept="application/pdf,.pdf" onChange={uploadResume} className="hidden" /></label>
                  {data.profile.resumeUrl && <a href={data.profile.resumeUrl} download="Suryanshu-Das-Resume.pdf" className="ml-3 inline-block text-sm font-semibold text-amber-800 underline">Preview / download</a>}
                </div>
                <p className="mt-3 text-xs leading-relaxed text-stone-400">Local prototype limit: 1.8 MB. This file is stored in browser storage, not uploaded to a server.</p>
              </section>
              <section className="rounded-2xl border border-stone-200 bg-white p-6">
                <h4 className="font-bold">Project and organization images</h4><p className="mt-1 text-sm text-stone-500">Add images while creating or editing an entry in its collection.</p>
                <div className="mt-5 rounded-xl bg-[#f7f2e9] p-5 text-sm leading-relaxed text-stone-600">Each project, experience and education form includes an image upload with a preview. For this prototype, keep each image under 1.5 MB to avoid filling browser storage.</div>
              </section>
            </div>
          </>}
        </main>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-30 flex gap-1 overflow-x-auto border-t border-stone-300 bg-[#211f1b] p-2 md:hidden">
        {SECTIONS.map(item => <button key={item.id} onClick={() => { setSection(item.id); setSearch(''); }} className={`min-w-max rounded-lg px-3 py-2 text-xs ${section === item.id ? 'bg-amber-700 text-white' : 'text-stone-300'}`}>{item.label}</button>)}
      </div>

      {editor && <Modal title={`${editor.isNew ? 'Add' : 'Edit'} ${LABELS[editor.collection]}`} onClose={() => setEditor(null)}>
        <form onSubmit={saveItem} className="space-y-4">
          {editor.collection === 'projects' && <>
            <Field label="Project title" value={editor.item.title} onChange={e => setEditor({ ...editor, item: { ...editor.item, title: e.target.value } })} required />
            <Field label="Project URL" value={editor.item.url} onChange={e => setEditor({ ...editor, item: { ...editor.item, url: e.target.value } })} placeholder="https://github.com/..." />
            <Field label="Description points (one per line)" value={editor.item.points} onChange={e => setEditor({ ...editor, item: { ...editor.item, points: e.target.value } })} multiline placeholder="Built an interactive application\nImplemented ..." />
          </>}
          {editor.collection === 'experiences' && <>
            <label className="block space-y-1.5"><span className="text-xs font-semibold uppercase tracking-wide text-stone-500">Entry type</span><select value={editor.item.type} onChange={e => setEditor({ ...editor, item: { ...editor.item, type: e.target.value } })} className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-3 text-sm"><option value="experience">Experience</option><option value="certification">Certification</option></select></label>
            <Field label="Title" value={editor.item.title} onChange={e => setEditor({ ...editor, item: { ...editor.item, title: e.target.value } })} required />
            <Field label="Organization" value={editor.item.organization} onChange={e => setEditor({ ...editor, item: { ...editor.item, organization: e.target.value } })} />
            <Field label="Short description (optional)" value={editor.item.description} onChange={e => setEditor({ ...editor, item: { ...editor.item, description: e.target.value } })} multiline placeholder="Briefly describe your role, responsibilities, achievement or certification..." />
            <UploadField label="Supporting document / certificate (optional)" value={editor.item.documentUrl} onChange={value => setEditor({ ...editor, item: { ...editor.item, documentUrl: value } })} accept=".pdf,application/pdf,image/*" help="Upload a certificate, offer letter or other proof (up to 1.5 MB in this local prototype)." />
            {editor.item.documentUrl && <a href={editor.item.documentUrl} target="_blank" rel="noreferrer" className="inline-block text-sm font-semibold text-amber-800 underline">Preview supporting document</a>}
          </>}
          {editor.collection === 'skills' && <>
            <Field label="Skill name" value={editor.item.name} onChange={e => setEditor({ ...editor, item: { ...editor.item, name: e.target.value } })} required />
            <Field label="Category" value={editor.item.category} onChange={e => setEditor({ ...editor, item: { ...editor.item, category: e.target.value } })} placeholder="Development, Security, Tools…" />
          </>}
          {editor.collection === 'education' && <>
            <Field label="Institution / qualification" value={editor.item.title} onChange={e => setEditor({ ...editor, item: { ...editor.item, title: e.target.value } })} required />
            <Field label="Details (one per line)" value={editor.item.details} onChange={e => setEditor({ ...editor, item: { ...editor.item, details: e.target.value } })} multiline placeholder="Degree / course\nGrades / achievements" />
          </>}
          {['projects', 'experiences', 'education'].includes(editor.collection) && <>
            <UploadField label="Image" value={editor.item.image} onChange={value => setEditor({ ...editor, item: { ...editor.item, image: value } })} help="Choose an image under 1.5 MB, or leave the existing image unchanged." />
            <Field label="Image description (alt text)" value={editor.item.imageAlt} onChange={e => setEditor({ ...editor, item: { ...editor.item, imageAlt: e.target.value } })} />
          </>}
          <div className="flex justify-end gap-3 border-t border-stone-200 pt-4"><button type="button" onClick={() => setEditor(null)} className="rounded-lg border border-stone-300 px-4 py-2.5 text-sm font-semibold">Cancel</button><button type="submit" className="rounded-lg bg-[#9a542d] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#824321]">Save entry</button></div>
        </form>
      </Modal>}
    </div>
  );
}
