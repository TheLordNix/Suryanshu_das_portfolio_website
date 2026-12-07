import React from 'react';
import useDraggable from '../hooks/useDraggable';
import { ExperienceContent } from './portfolioContent';

const WorkBox = ({ show, setShow, zIndex, bringToFront }) => {
  const { boxRef, position, zIndex: localZ, onMouseDown } = useDraggable({ x: 100, y: 300 });
  if (!show) return null;

  return (
    <div id="draggable-box" ref={boxRef} className="bg-white p-0 rounded-2xl shadow-lg w-[550px] h-[350px] text-center overflow-hidden fixed"
      style={{ left: `${position.x}px`, top: `${position.y}px`, zIndex: zIndex || localZ }} onMouseDown={bringToFront}>
      <div onMouseDown={onMouseDown} className="bg-[#1c1c1c] text-white py-4 px-4 font-semibold text-xl flex justify-between items-center cursor-move">
        <span>Experience &amp; Certifications</span>
        <button onClick={(e) => { e.stopPropagation(); setShow(false); }} className="text-white text-lg font-bold hover:scale-110 transition-transform" aria-label="Close Experience Box">[x]</button>
      </div>
      <div className="h-[290px] overflow-y-auto px-6 py-3">
        <ExperienceContent />
      </div>
    </div>
  );
};

export default WorkBox;
