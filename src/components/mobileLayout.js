import React, { useState, useRef } from 'react';
import about from './assets/icon_about.png';
import project from './assets/icon_project.png';
import work from './assets/icon_work3.png';
import edu from './assets/icon_edu2.png';
import links from './assets/icon_links.png';
import ButtonToggle from './buttonToggle';
import WaveCanvas from './wavebackground';
import RainCanvas from './RainCanvas';
import SlideInBox from './slideInBox';
import { AboutContent, EducationContent, ExperienceContent, LinksContent, ProjectsContent } from './portfolioContent';
import { usePortfolioData } from '../data/PortfolioDataContext';

export default function MobileLayout({ nightMode, setNightMode, rainActive, setRainActive }) {
  const { profile } = usePortfolioData();

  const [activePanel, setActivePanel] = useState(null);
  const touchStartY = useRef(null);
  const buttonClass = 'flex flex-col items-center bg-yellow-50 rounded-xl py-3 shadow h-[88px] w-full';

  const handleTouchStart = (e) => { touchStartY.current = e.touches[0].clientY; };
  const handleTouchMove = (e) => {
    if (touchStartY.current === null) return;
    if (e.touches[0].clientY - touchStartY.current > 60) {
      setActivePanel(null);
      touchStartY.current = null;
    }
  };
  const handleTouchEnd = () => { touchStartY.current = null; };

  // These panels reuse the exact same content components as the desktop layout.
  const panelContent = {
    about: { title: 'about', content: <AboutContent compact /> },
    links: { title: 'links', content: <LinksContent compact />, maxHeight: '40vh' },
    work: { title: 'experience & certifications', content: <ExperienceContent compact /> },
    education: { title: 'education', content: <EducationContent compact /> },
    project: { title: 'projects', content: <ProjectsContent compact /> },
  };

  const activeContent = activePanel ? panelContent[activePanel] : null;

  return (
    <div className={`min-h-screen flex flex-col relative ${nightMode ? 'bg-[#6b5d43]' : 'bg-[#ebc686]'}`}>
      <RainCanvas rainActive={rainActive} nightMode={nightMode} mobile />

      <div className="flex items-center justify-between px-4 py-2 bg-transparent z-20">
        <div className="flex gap-2">
          <ButtonToggle label="night" isActive={nightMode} onToggle={() => setNightMode(!nightMode)} />
          <ButtonToggle label="rain" isActive={rainActive} onToggle={() => setRainActive(!rainActive)} />
        </div>
      </div>

      <div className={`main-home-box flex-1 flex flex-col items-center justify-center px-4 pt-8 pb-2 z-10 transition-all duration-300 ${activePanel ? 'pointer-events-none select-none opacity-70 blur-sm' : ''}`}>
        <h1 className="text-4xl font-bold text-gray-800 mb-2 text-center">
          hi! <span className="text-orange-500">i'm {profile.displayName}</span>
        </h1>
        <p className="text-lg text-gray-700 mb-6 text-center">{profile.headline}</p>

        <div className="grid grid-cols-3 gap-4 w-full max-w-xs mb-4">
          <button onClick={() => setActivePanel('about')} className={`${buttonClass} rain-hitbox`}>
            <img src={about} alt="About" className="w-10 h-10" /><span className="font-bold text-base mt-2">about</span>
          </button>
          <button onClick={() => setActivePanel('education')} className={`${buttonClass} rain-hitbox`}>
            <img src={edu} alt="Education" className="w-10 h-10" /><span className="font-bold text-base mt-2">education</span>
          </button>
          <button onClick={() => setActivePanel('work')} className={`${buttonClass} rain-hitbox`}>
            <img src={work} alt="Experience" className="w-10 h-10" /><span className="font-bold text-base mt-2">experience</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 w-60 max-w-xs">
          <button onClick={() => setActivePanel('project')} className={`${buttonClass} rain-hitbox`}>
            <img src={project} alt="Projects" className="w-10 h-10" /><span className="font-bold text-base mt-2">projects</span>
          </button>
          <button onClick={() => setActivePanel('links')} className={`${buttonClass} rain-hitbox`}>
            <img src={links} alt="Links" className="w-10 h-10" /><span className="font-bold text-base mt-2">links</span>
          </button>
        </div>
      </div>

      <SlideInBox
        open={!!activeContent}
        onClose={() => setActivePanel(null)}
        title={activeContent ? activeContent.title : ''}
        maxHeight={activeContent && activeContent.maxHeight ? activeContent.maxHeight : '80vh'}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {activeContent ? activeContent.content : null}
      </SlideInBox>

      <div className="absolute bottom-0 left-0 w-full z-0 pointer-events-none">
        <WaveCanvas nightMode={nightMode} />
      </div>
    </div>
  );
}
