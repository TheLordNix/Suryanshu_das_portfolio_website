import React, { useEffect, useState } from 'react';
import { usePortfolioData } from '../data/PortfolioDataContext';
import { getPortfolioFileUrl } from '../data/storageService';

// Resolves AWS S3 paths while continuing to support local React assets.
function ResolvedAssetImage({ src, alt = '', className = '', ...props }) {
  const [resolvedSrc, setResolvedSrc] = useState('');

  useEffect(() => {
    let active = true;

    async function resolveImage() {
      if (!src) {
        setResolvedSrc('');
        return;
      }

      try {
        const url = await getPortfolioFileUrl(src);

        if (active) {
          setResolvedSrc(url);
        }
      } catch (error) {
        console.error('Could not resolve portfolio image:', error);

        if (active) {
          setResolvedSrc('');
        }
      }
    }

    resolveImage();

    return () => {
      active = false;
    };
  }, [src]);

  if (!resolvedSrc) return null;

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      className={className}
      {...props}
    />
  );
}

// Resolves AWS S3 paths before displaying document or resume links.
function ResolvedAssetLink({ path, children, className = '', ...props }) {
  const [resolvedUrl, setResolvedUrl] = useState('');

  useEffect(() => {
    let active = true;

    async function resolveLink() {
      if (!path) {
        setResolvedUrl('');
        return;
      }

      try {
        const url = await getPortfolioFileUrl(path);

        if (active) {
          setResolvedUrl(url);
        }
      } catch (error) {
        console.error('Could not resolve portfolio file:', error);

        if (active) {
          setResolvedUrl('');
        }
      }
    }

    resolveLink();

    return () => {
      active = false;
    };
  }, [path]);

  if (!path || !resolvedUrl) return null;

  return (
    <a
      href={resolvedUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      {...props}
    >
      {children}
    </a>
  );
}

export function ProjectsContent({ compact = false }) {
  const { projects } = usePortfolioData();

  return (
    <ul className={compact ? 'space-y-5 px-2 py-3' : 'space-y-5 px-8 py-8'}>
      {projects.map((item, index) => (
        <li key={item.id} className={`relative flex items-center gap-5 sm:gap-7 ${compact ? 'flex-col items-stretch' : ''} ${index !== projects.length - 1 ? 'border-b border-gray-200 pb-5' : 'pb-1'}`}>
          <div className="min-w-0 flex-1 text-left">
            <a
              href={item.url || '#'}
              target={item.url ? '_blank' : undefined}
              rel={item.url ? 'noopener noreferrer' : undefined}
              className={`font-semibold text-blue-500 underline underline-offset-2 hover:text-blue-700 ${compact ? 'text-lg' : 'text-xl sm:text-2xl'}`}
            >
              {item.title}
            </a>

            {Array.isArray(item.points) && item.points.length > 0 && (
              <ul className={`mt-2 list-disc space-y-1.5 pl-5 text-gray-800 ${compact ? 'text-sm' : 'text-base sm:text-lg'}`}>
                {item.points.map((point, pointIndex) => (
                  <li key={`${item.id}-point-${pointIndex}`}>{point}</li>
                ))}
              </ul>
            )}
          </div>

          {item.image && (
            <div className={`${compact ? 'h-36 w-full' : 'h-28 w-36 sm:h-32 sm:w-44'} flex flex-shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-50`}>
              <ResolvedAssetImage
                src={item.image}
                alt={item.imageAlt || item.title}
                className="h-full w-full object-contain"
              />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

export function ExperienceContent({ compact = false }) {
  const { experiences } = usePortfolioData();

  return (
    <div className={`flex flex-col items-center text-left ${compact ? 'px-2' : 'px-4'}`}>
      <p className="mt-2 text-center text-base text-gray-700">
        Work <span className="text-lg text-blue-500">experience &amp; certifications </span>
        shape professionalism and decision-making. I'm grateful for opportunities that strengthened
        my core skills and enhanced communication in real-world contexts.
      </p>

      <ul className="mt-5 w-full space-y-4">
        {experiences.map((item) => (
          <li key={item.id} className="flex items-start gap-3 border-b border-gray-200 pb-4 last:border-0">
            <span className="mt-2 h-2 w-2 flex-shrink-0 rounded-full bg-gray-800" />

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className={`font-semibold text-gray-900 ${compact ? 'text-base' : 'text-lg'}`}>
                  {item.title}
                </h3>

                <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                  {item.type === 'certification' ? 'Certification' : 'Experience'}
                </span>
              </div>

              {item.organization && (
                <p className="mt-1 text-sm font-medium text-gray-500">
                  {item.organization}
                </p>
              )}

              {item.description && (
                <p className="mt-2 text-sm leading-relaxed text-gray-700">
                  {item.description}
                </p>
              )}

              {item.documentUrl && (
                <ResolvedAssetLink
                  path={item.documentUrl}
                  className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-blue-600 underline underline-offset-2 hover:text-blue-800"
                >
                  View supporting document ↗
                </ResolvedAssetLink>
              )}
            </div>

            {item.image && (
              <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center">
                <ResolvedAssetImage
                  src={item.image}
                  alt={item.imageAlt || item.organization || item.title}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function EducationContent({ compact = false }) {
  const { education } = usePortfolioData();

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
              <div className={compact ? 'font-semibold text-base' : 'font-semibold text-xl'}>
                {item.title}
              </div>

              <ul className={`list-disc list-inside mt-1 space-y-1 ${compact ? 'text-base' : 'text-lg'}`}>
                {(item.details || []).map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            </div>

            <div className={`${compact ? 'w-14 h-14' : 'w-24 h-20'} ml-auto flex-shrink-0 flex items-center justify-center`}>
              <ResolvedAssetImage
                src={item.image}
                alt={item.imageAlt || item.title}
                className="max-w-full max-h-full object-contain"
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AboutContent({ compact = false }) {
  const { profile } = usePortfolioData();

  return (
    <div className={compact ? 'flex flex-col items-center text-center px-2 sm:px-4' : ''}>
      {compact ? (
        <>
          <ResolvedAssetImage
            src={profile.photo}
            alt={profile.displayName}
            className="w-28 h-28 rounded-full object-cover shadow-md mb-4"
          />

          <div className="flex w-full items-center justify-between gap-3 mb-1">
            <h2 className="min-w-0 text-left text-2xl sm:text-3xl font-bold text-orange-500">
              {profile.displayName}{' '}
              <span className="text-orange-400 text-lg align-middle">| {profile.nativeName}</span>
            </h2>

            {profile.resumeUrl && (
              <ResolvedAssetLink
                path={profile.resumeUrl}
                className="shrink-0 text-sm font-medium text-blue-600 underline underline-offset-2 hover:text-blue-800"
              >
                Resume
              </ResolvedAssetLink>
            )}
          </div>

          <p className="text-lg text-gray-700 mb-2">{profile.description}</p>
        </>
      ) : (
        <div className="flex items-center p-6 gap-6">
          <ResolvedAssetImage
            src={profile.photo}
            alt={profile.displayName}
            className="w-28 h-28 rounded-full object-cover shadow-md"
          />

          <div className="flex-1 min-w-0 text-left">
            <div className="flex items-center justify-between gap-4">
              <h1 className="min-w-0 text-3xl font-bold text-gray-800 leading-snug">
                <span className="text-blue-500">{profile.displayName} </span>
                <span className="text-orange-400 text-xl">| {profile.nativeName}</span>
              </h1>

              {profile.resumeUrl && (
                <ResolvedAssetLink
                  path={profile.resumeUrl}
                  className="shrink-0 text-sm font-medium text-blue-600 underline underline-offset-2 hover:text-blue-800"
                >
                  Resume
                </ResolvedAssetLink>
              )}
            </div>

            <p className="text-gray-700 mt-2 max-w-sm">{profile.description}</p>
          </div>
        </div>
      )}

      <div className={compact ? 'w-full text-left text-gray-600 text-base' : 'px-6 pl-12 pb-2 h-[220px] overflow-y-auto text-left text-gray-600 text-lg mt-1'}>
        <ul className={`list-disc ${compact ? 'pl-6' : 'pl-10'} space-y-1`}>
          {(profile.about || []).map((item, index) => (
            <li key={`${index}-${item}`}>{item}</li>
          ))}
        </ul>

        <p className="mt-4 font-semibold">Coding:</p>
        <ul className={`list-disc ${compact ? 'pl-6' : 'pl-10'} space-y-1`}>
          {(profile.coding || []).map((item, index) => (
            <li key={`${index}-${item}`}>{item}</li>
          ))}
        </ul>

        <p className="mt-4 font-semibold">Hobbies:</p>
        <ul className={`list-disc ${compact ? 'pl-6' : 'pl-10'} space-y-1`}>
          {(profile.hobbies || []).map((item, index) => (
            <li key={`${index}-${item}`}>{item}</li>
          ))}
        </ul>

        <p className="mt-4 font-semibold">Language Proficiency:</p>
        <ul className={`list-disc ${compact ? 'pl-6' : 'pl-10'} space-y-1`}>
          {(profile.languages || []).map((item, index) => (
            <li key={`${index}-${item}`}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function LinksContent({ compact = false }) {
  const { profile } = usePortfolioData();

  return (
    <div className="flex flex-col items-center">
      <div className="grid grid-cols-3 gap-6 p-6">
        {(profile.socialLinks || []).map((link) => (
          <a
            key={link.label}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center hover:scale-105 transition-transform"
          >
            <ResolvedAssetImage
              src={link.image}
              alt={link.label}
              className="w-10 h-10"
            />

            <span className="mt-2 text-sm font-medium text-gray-800">
              {link.label}
            </span>
          </a>
        ))}
      </div>

      <div className="text-xs text-gray-500 pb-4 text-center">
        contact me @ <br />
        <a className="block font-medium" href={`mailto:${profile.email}`}>
          {profile.email}
        </a>
        <span className="block font-medium">{profile.phone}</span>
      </div>
    </div>
  );
}