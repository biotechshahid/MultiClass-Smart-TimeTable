import React from 'react';
import { PopulatedTimetableEntry } from '../types';

interface TimetableCellProps {
  entries?: PopulatedTimetableEntry[];
  isEditable: boolean;
  onAddClick: () => void;
  onEntryClick: (entry: PopulatedTimetableEntry) => void;
  highlightedProfId?: string;
  isMerged?: boolean;
}

const TimetableCell: React.FC<TimetableCellProps> = ({ entries, isEditable, onAddClick, onEntryClick, highlightedProfId, isMerged = false }) => {
  const hasEntries = entries && entries.length > 0;

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, entry: PopulatedTimetableEntry) => {
    e.dataTransfer.setData('application/timetable-entry-id', entry.id);
    e.dataTransfer.effectAllowed = 'move';
    (e.target as HTMLDivElement).classList.add('dragging-item');
  };

  const handleDragEnd = (e: React.DragEvent<HTMLDivElement>) => {
    (e.target as HTMLDivElement).classList.remove('dragging-item');
  };

  const getBackground = () => {
    if (!hasEntries) return '#F8FAFC'; // Light gray for empty
    const colors = entries.map(e => e.subject?.colorCode).filter(Boolean) as string[];
    if (colors.length === 0) return '#FFFFFF'; // White for entries without a subject
    if (colors.length === 1) return colors[0];
    
    return `linear-gradient(135deg, ${colors.join(', ')})`;
  };

  // --- Single Entry / Centered View ---
  if (hasEntries && entries.length === 1) {
    const entry = entries[0];
    const isHighlighted = highlightedProfId && entry.professor?.id === highlightedProfId;
    const highlightClasses = isHighlighted ? 'ring-2 ring-yellow-400 ring-inset rounded' : '';
    const draggableCursor = isEditable ? 'cursor-grab' : 'cursor-default';
    const clickableCursor = isEditable ? 'cursor-pointer' : 'cursor-default';

    return (
      <div 
        className="min-h-[144px] w-full h-full flex flex-col justify-center items-center relative group p-2" 
        style={{ background: getBackground() }}
      >
        <div
          draggable={isEditable}
          onDragStart={isEditable ? (e) => handleDragStart(e, entry) : undefined}
          onDragEnd={isEditable ? handleDragEnd : undefined}
          onClick={isEditable ? () => onEntryClick(entry) : undefined}
          className={`flex flex-col justify-center items-center text-center p-1 w-full h-full ${draggableCursor} ${clickableCursor} ${highlightClasses}`}
        >
          <p className="font-bold text-sm text-slate-900">{entry.subject?.name || 'Unassigned Subject'}</p>
          {entry.professor && <p className="text-xs text-slate-700 mt-1">{entry.professor.name}</p>}
          {entry.room && <p className="text-xs text-slate-600 italic">Room: {entry.room}</p>}
        </div>
      </div>
    );
  }

  // --- Multiple Entries or Empty View ---
  return (
    <div
      className="p-2 min-h-[144px] w-full h-full flex flex-col justify-start relative group transition-all duration-200 ease-in-out"
      style={{ background: getBackground() }}
    >
       {hasEntries ? (
        // Multiple entries view: list of small boxes from the top
        <div className="space-y-1 pr-1">
          {entries.map(entry => {
            const isHighlighted = highlightedProfId && entry.professor?.id === highlightedProfId;
            const highlightClasses = isHighlighted ? 'ring-2 ring-yellow-400 ring-inset' : '';
            const draggableCursor = isEditable ? 'cursor-grab' : 'cursor-default';
            const clickableCursor = isEditable ? 'cursor-pointer' : 'cursor-default';
            return (
              <div
                key={entry.id}
                draggable={isEditable}
                onDragStart={isEditable ? (e) => handleDragStart(e, entry) : undefined}
                onDragEnd={isEditable ? handleDragEnd : undefined}
                onClick={isEditable ? () => onEntryClick(entry) : undefined}
                className={`p-1.5 rounded bg-white/50 hover:bg-white/80 ${draggableCursor} ${clickableCursor} ${highlightClasses}`}
              >
                <p className="font-bold text-xs text-slate-800">{entry.subject?.name || 'Unassigned Subject'}</p>
                {entry.professor && <p className="text-[11px] text-slate-600">{entry.professor.name}</p>}
                {entry.room && <p className="text-[11px] text-slate-500 italic">Room: {entry.room}</p>}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex-grow flex items-center justify-center text-center text-slate-400 text-xs">Empty Slot</div>
      )}
      {isEditable && (
        <button
            onClick={onAddClick}
            className="absolute bottom-1 right-1 bg-slate-500 hover:bg-slate-600 text-white rounded-full h-6 w-6 flex items-center justify-center text-lg font-bold opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Add new entry"
        >
          +
        </button>
      )}
    </div>
  );
};

export default TimetableCell;