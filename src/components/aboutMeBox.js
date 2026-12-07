import React from 'react';
import useDraggable from '../hooks/useDraggable';
import { AboutContent } from './portfolioContent';

const AboutMeBox = ({ show, setShow }) => {
  const { boxRef, position, zIndex, onMouseDown } = useDraggable({ x: 60, y: 30 });
  if (!show) return null;

  return (
    <div id="draggable-box" ref={boxRef} className="bg-white p-0 rounded-2xl shadow-lg w-[800px] h-[450px] text-center overflow-hidden fixed"
      style={{ left: `${position.x}px`, top: `${position.y}px`, zIndex }}>
      <div onMouseDown={onMouseDown} className="bg-[#1c1c1c] text-white py-4 px-4 font-semibold text-xl flex justify-between items-center cursor-move">
        <span>About</span>
        <button onClick={(e) => { e.stopPropagation(); setShow(false); }} className="text-white text-lg font-bold hover:scale-110 transition-transform" aria-label="Close About Me Box">[x]</button>
      </div>
      <AboutContent />
    </div>
  );
};

export default AboutMeBox;
