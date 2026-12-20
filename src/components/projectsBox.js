import React from 'react';
import useDraggable from '../hooks/useDraggable';
import { ProjectsContent } from './portfolioContent';

const ProjectBox = ({ show, setShow, zIndex, bringToFront }) => {
  const { boxRef, position, zIndex: localZ, onMouseDown } = useDraggable({ x: 60, y: 70 });

  if (!show) return null;

  return (
    <div
      id="draggable-box"
      ref={boxRef}
      className="bg-white p-0 rounded-2xl shadow-lg w-[750px] h-[450px] text-center overflow-hidden fixed flex flex-col"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        zIndex: zIndex || localZ
      }}
      onMouseDown={bringToFront}
    >
      {/* Fixed header */}
      <div
        onMouseDown={onMouseDown}
        className="bg-[#1c1c1c] text-white py-4 px-4 font-semibold text-xl flex justify-between items-center cursor-move flex-shrink-0"
      >
        <span>Projects</span>

        <button
          onClick={(e) => {
            e.stopPropagation();
            setShow(false);
          }}
          className="text-white text-lg font-bold hover:scale-110 transition-transform"
          aria-label="Close Project Box"
        >
          [x]
        </button>
      </div>

      {/* Scrollable project content */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        <ProjectsContent />
      </div>
    </div>
  );
};

export default ProjectBox;