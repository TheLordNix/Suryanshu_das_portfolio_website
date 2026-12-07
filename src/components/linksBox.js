import React from 'react';
import useDraggable from '../hooks/useDraggable';
import { LinksContent } from './portfolioContent';

const LinkBox = ({ show, setShow, zIndex, bringToFront }) => {
  const { boxRef, position, zIndex: localZ, onMouseDown } = useDraggable({ x: 980, y: 400 });
  if (!show) return null;

  return (
    <div id="draggable-box" ref={boxRef} className="bg-white rounded-2xl shadow-xl w-[450px] h-[220px] text-center fixed overflow-hidden border border-gray-300"
      style={{ left: `${position.x}px`, top: `${position.y}px`, zIndex: zIndex || localZ }} onMouseDown={bringToFront}>
      <div onMouseDown={onMouseDown} className="bg-[#1c1c1c] text-white py-3 px-4 font-semibold text-xl flex justify-between items-center cursor-move">
        <span>Links</span>
        <button onClick={(e) => { e.stopPropagation(); setShow(false); }} className="text-white font-bold text-lg hover:scale-110 transition-transform" aria-label="Close Links Box">[x]</button>
      </div>
      <LinksContent />
    </div>
  );
};

export default LinkBox;
