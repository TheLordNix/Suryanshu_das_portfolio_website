import React from 'react';
import { education, experiences, profile, projects } from '../data/portfolioData';

export function ProjectsContent({ compact = false }) {
  return (
    <ul className={compact ? 'space-y-6' : 'space-y-4 pl-10 pr-8 pt-10 pb-4'}>
      {projects.map((item) => (
        <li key={item.id} className="flex items-start relative">
          <span className="absolute left-0 top-3 w-2 h-2 bg-gray-800 rounded-full" />
          <div className="ml-6 flex-grow min-w-0">
            <div className={compact ? 'font-semibold text-lg' : 'font-semibold text-2xl'}>
              <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-blue-500 underline">
                {item.title}
              </a>
            </div>
            <ul className={`list-disc list-inside mt-1 space-y-1 ${compact ? 'text-base' : 'text-lg'}`}>
              {item.points.map((point) => <li key={point}>{point}</li>)}
            </ul>
          </div>
          <div className={`${compact ? 'w-20 h-16' : 'w-48 h-36'} ml-auto flex-shrink-0 flex items-center justify-center`}>
            <img src={item.image} alt={item.imageAlt} className="max-w-full max-h-full object-contain" />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ExperienceContent({ compact = false }) {
  return (
    <div className="flex flex-col items-center text-left px-2 sm:px-4">
      <p className="mt-2 text-gray-700 text-base text-center">
        Work <span className="text-blue-500 text-lg">experience &amp; certifications </span>
        shape professionalism and decision-making. I'm grateful for opportunities that strengthened
        my core skills and enhanced communication in real-world contexts.
      </p>
      <ul className="space-y-4 w-full mt-4">
        {experiences.map((item) => (
          <li key={item.id} className="flex items-center relative">
            <span className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-2 bg-gray-800 rounded-full" />
            <div className="ml-6 flex-1">
              {item.title}
              {item.type === 'certification' && <span className="ml-2 text-xs text-blue-600">Certification</span>}
            </div>
            <div className={`${compact ? 'w-14 h-14' : 'w-14 h-14'} ml-auto flex-shrink-0 flex items-center justify-center`}>
              <img src={item.image} alt={item.imageAlt} className="max-w-full max-h-full object-contain" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function EducationContent({ compact = false }) {
  return (
    <div className="flex flex-col items-center text-left px-2 sm:px-4">
      <p className="mt-2 text-gray-700 text-base text-center">
        <span className="text-blue-500 text-lg">Education </span>
        shapes character and outlook. I'm grateful to be part of institutions with over{' '}
        <span className="text-lg">60+</span> years of legacy that ignite curiosity, instill discipline,
        and foster the determination to pursue goals.
      </p>
      <ul className={`space-y-4 w-full mt-4 ${compact ? '' : 'pl-2 pr-2'}`}>
        {education.map((item) => (
          <li key={item.id} className="flex items-start relative">
            <span className="absolute left-0 top-3 w-2 h-2 bg-gray-800 rounded-full" />
            <div className="ml-6 flex-1 min-w-0">
              <div className={compact ? 'font-semibold text-base' : 'font-semibold text-xl'}>{item.title}</div>
              <ul className={`list-disc list-inside mt-1 space-y-1 ${compact ? 'text-base' : 'text-lg'}`}>
                {item.details.map((detail) => <li key={detail}>{detail}</li>)}
              </ul>
            </div>
            <div className={`${compact ? 'w-14 h-14' : 'w-24 h-20'} ml-auto flex-shrink-0 flex items-center justify-center`}>
              <img src={item.image} alt={item.imageAlt} className="max-w-full max-h-full object-contain" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AboutContent({ compact = false }) {
  return (
    <div className={compact ? 'flex flex-col items-center text-center px-2 sm:px-4' : ''}>
      {compact ? (
        <>
          <img src={profile.photo} alt={profile.displayName} className="w-28 h-28 rounded-full object-cover shadow-md mb-4" />
          <h2 className="text-3xl font-bold text-orange-500 mb-1">
            {profile.displayName} <span className="text-orange-400 text-xl align-middle">| {profile.nativeName}</span>
          </h2>
          <p className="text-lg text-gray-700 mb-2">{profile.description}</p>
        </>
      ) : (
        <div className="flex items-center p-6 gap-6">
          <img src={profile.photo} alt={profile.displayName} className="w-28 h-28 rounded-full object-cover shadow-md" />
          <div className="flex flex-col text-left">
            <h1 className="text-3xl font-bold text-gray-800 leading-snug">
              <span className="text-blue-500">{profile.displayName} </span>
              <span className="text-orange-400 text-xl">| {profile.nativeName}</span>
            </h1>
            <p className="text-gray-700 mt-2 max-w-sm">{profile.description}</p>
          </div>
        </div>
      )}
      <div className={compact ? 'w-full text-left text-gray-600 text-base' : 'px-6 pl-12 pb-2 h-[220px] overflow-y-auto text-left text-gray-600 text-lg mt-1'}>
        <ul className={`list-disc ${compact ? 'pl-6' : 'pl-10'} space-y-1`}>
          {profile.about.map((item) => <li key={item}>{item}</li>)}
        </ul>
        <p className="mt-4 font-semibold">Coding:</p>
        <ul className={`list-disc ${compact ? 'pl-6' : 'pl-10'} space-y-1`}>
          {profile.coding.map((item) => <li key={item}>{item}</li>)}
        </ul>
        <p className="mt-4 font-semibold">Hobbies:</p>
        <ul className={`list-disc ${compact ? 'pl-6' : 'pl-10'} space-y-1`}>
          {profile.hobbies.map((item) => <li key={item}>{item}</li>)}
        </ul>
        <p className="mt-4 font-semibold">Language Proficiency:</p>
        <ul className={`list-disc ${compact ? 'pl-6' : 'pl-10'} space-y-1`}>
          {profile.languages.map((item) => <li key={item}>{item}</li>)}
        </ul>
        {profile.resumeUrl && (
          <p className="mt-5">
            <a href={profile.resumeUrl} download className="font-semibold text-blue-600 underline" target="_blank" rel="noopener noreferrer">
              Download my resume
            </a>
          </p>
        )}
      </div>
    </div>
  );
}

export function LinksContent({ compact = false }) {
  return (
    <div className="flex flex-col items-center">
      <div className="grid grid-cols-3 gap-6 p-6">
        {profile.socialLinks.map((link) => (
          <a key={link.label} href={link.url} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center hover:scale-105 transition-transform">
            <img src={link.image} alt={link.label} className="w-10 h-10" />
            <span className="mt-2 text-sm font-medium text-gray-800">{link.label}</span>
          </a>
        ))}
      </div>
      <div className="text-xs text-gray-500 pb-4 text-center">
        contact me @ <br />
        <a className="block font-medium" href={`mailto:${profile.email}`}>{profile.email}</a>
        <span className="block font-medium">{profile.phone}</span>
      </div>
    </div>
  );
}
