
// Fix: Removed invalid file header.
import React, { useState, useMemo } from 'react';
import { Class, PopulatedTimetableEntry, PeriodTimes, TimetableEntry, MergeInfo } from '../types';
import { PERIODS } from '../constants';
import TimetableCell from './TimetableCell';
import Button from './common/Button';

type CellIdentifier = { year: number, row: number, col: number };

interface MultiClassTimetableViewProps {
  year: number;
  classes: Class[];
  timetableData: PopulatedTimetableEntry[];
  periodTimes: PeriodTimes;
  isEditable: boolean;
  onAddClick: (period: number, classId: string) => void;
  onEntryClick: (entry: PopulatedTimetableEntry) => void;
  onPeriodTimeChange: (period: number, time: string) => void;
  onEntryDrop: (entry: TimetableEntry) => void;
  highlightedProfId?: string;
  mergedCells: MergeInfo[];
  selectedCells: Omit<CellIdentifier, 'year'>[];
  onCellSelect: (e: React.MouseEvent, year: number, row: number, col: number) => void;
}

const MultiClassTimetableView: React.FC<MultiClassTimetableViewProps> = ({
  year,
  classes,
  timetableData,
  periodTimes,
  isEditable,
  onAddClick,
  onEntryClick,
  onPeriodTimeChange,
  onEntryDrop,
  highlightedProfId,
  mergedCells,
  selectedCells,
  onCellSelect,
}) => {
  const [dragOverCell, setDragOverCell] = useState<{ classId: string, period: number } | null>(null);

  const handleDragOver = (e: React.DragEvent<HTMLTableCellElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };
  
  const handleDragEnter = (e: React.DragEvent<HTMLTableCellElement>, classId: string, period: number) => {
    e.preventDefault();
    setDragOverCell({ classId, period });
  };
  
  const handleDragLeave = (e: React.DragEvent<HTMLTableCellElement>) => {
    e.preventDefault();
    setDragOverCell(null);
  };
  
  const handleDrop = (e: React.DragEvent<HTMLTableCellElement>, targetClassId: string, targetPeriod: number) => {
    e.preventDefault();
    setDragOverCell(null);

    const entryId = e.dataTransfer.getData('application/timetable-entry-id');
    if (!entryId) return;

    const draggedEntry = timetableData.find(entry => entry.id === entryId);
    if (!draggedEntry) return;

    if (draggedEntry.class.id === targetClassId && draggedEntry.period === targetPeriod) {
      return;
    }

    const { class: classInfo, subject: subjectInfo, professor: professorInfo, ...baseEntry } = draggedEntry;

    const updatedEntry: TimetableEntry = {
      ...baseEntry,
      classId: targetClassId,
      period: targetPeriod,
    };
    
    onEntryDrop(updatedEntry);
  };

  const sharedLecturesMap = useMemo(() => {
    const map = new Map<number, { isStart: boolean, startRow: number, rowSpan: number, entries: PopulatedTimetableEntry[] }>();
    if (classes.length === 0) return map;

    for (const period of PERIODS) {
        const entriesForPeriod = timetableData.filter(e => e.period === period);
        if (entriesForPeriod.length < classes.length) continue;

        const firstEntry = entriesForPeriod.find(e => e.class.id === classes[0].id);
        if (!firstEntry || !firstEntry.subjectId) continue;

        const isShared = classes.every(cls => {
            const entryForClass = entriesForPeriod.find(e => e.class.id === cls.id);
            return entryForClass && entryForClass.subjectId === firstEntry.subjectId && entryForClass.profId === firstEntry.profId;
        });

        if (isShared) {
            const allEntriesForSharedLecture = classes.map(cls => entriesForPeriod.find(e => e.class.id === cls.id)!);
            map.set(period, {
                isStart: true,
                startRow: 0, 
                rowSpan: classes.length,
                entries: allEntriesForSharedLecture
            });
        }
    }
    return map;
  }, [timetableData, classes]);


  const mergeMap = useMemo(() => {
      const map = new Map<string, { isStart: boolean; mergeInfo?: MergeInfo }>();
      mergedCells.forEach(merge => {
          for(let r = 0; r < merge.rowSpan; r++) {
              for(let c = 0; c < merge.colSpan; c++) {
                  const isStart = r === 0 && c === 0;
                  map.set(`${merge.startRow + r}-${merge.startCol + c}`, {
                      isStart,
                      mergeInfo: isStart ? merge : undefined,
                  });
              }
          }
      });
      return map;
  }, [mergedCells]);
  
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border-collapse border border-slate-300">
        <thead>
          <tr className="bg-slate-200">
            <th className="p-2 font-semibold text-xs uppercase tracking-wider text-slate-700 border border-slate-300 w-40 sticky left-0 bg-slate-200 z-10">Class</th>
            {PERIODS.map(period => (
              <th key={period} className="p-2 font-semibold text-xs uppercase tracking-wider text-slate-700 border border-slate-300 min-w-[150px]">
                <div>Period {period}</div>
                <input 
                    type="text"
                    value={periodTimes[period] || ''}
                    onChange={(e) => onPeriodTimeChange(period, e.target.value)}
                    disabled={!isEditable}
                    className="mt-1 text-xs font-normal text-center bg-transparent w-24 focus:bg-white focus:ring-1 focus:ring-indigo-500 rounded"
                />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {classes.map((cls, rowIndex) => (
            <tr key={cls.id}>
              <td className="p-2 font-bold text-base text-slate-700 border border-slate-300 bg-slate-100 sticky left-0 z-10">{cls.name}</td>
              {PERIODS.map((period, colIndex) => {

                const sharedLectureInfo = sharedLecturesMap.get(period);
                if (sharedLectureInfo) {
                    if (rowIndex === sharedLectureInfo.startRow) {
                        const representativeEntry = sharedLectureInfo.entries[0];
                        return (
                            <td key={`${cls.id}-${period}`} rowSpan={sharedLectureInfo.rowSpan} className="border border-slate-300 p-0 align-middle">
                                <TimetableCell
                                    entries={[representativeEntry]}
                                    isEditable={isEditable}
                                    onAddClick={() => {}} // Cannot add to a shared event
                                    onEntryClick={(entry) => onEntryClick(entry)}
                                    isMerged={true}
                                />
                            </td>
                        );
                    }
                    return null;
                }

                const cellMergeState = mergeMap.get(`${rowIndex}-${colIndex}`);
                if (cellMergeState && !cellMergeState.isStart) {
                    return null;
                }

                let entries: PopulatedTimetableEntry[] = [];
                if (cellMergeState?.isStart) {
                    const { startRow, startCol, rowSpan, colSpan } = cellMergeState.mergeInfo!;
                    const aggregatedEntries: PopulatedTimetableEntry[] = [];
                    for (let r = 0; r < rowSpan; r++) {
                        for (let c = 0; c < colSpan; c++) {
                            const targetClass = classes[startRow + r];
                            const targetPeriod = PERIODS[startCol + c];
                            if (targetClass && targetPeriod !== undefined) {
                                const entriesForCell = timetableData.filter(
                                    e => e.class.id === targetClass.id && e.period === targetPeriod
                                );
                                aggregatedEntries.push(...entriesForCell);
                            }
                        }
                    }
                    entries = aggregatedEntries;
                } else {
                    entries = timetableData.filter(e => e.class.id === cls.id && e.period === period);
                }

                const isDraggingOver = dragOverCell?.classId === cls.id && dragOverCell?.period === period;
                const isSelected = selectedCells.some(c => c.row === rowIndex && c.col === colIndex);

                return (
                  <td 
                    key={`${cls.id}-${period}`} 
                    rowSpan={cellMergeState?.mergeInfo?.rowSpan}
                    colSpan={cellMergeState?.mergeInfo?.colSpan}
                    className={`border border-slate-300 p-0 align-middle transition-colors ${isDraggingOver ? 'drag-over-active' : ''} ${isSelected ? 'cell-selected' : ''}`}
                    onDragOver={isEditable ? handleDragOver : undefined}
                    onDragEnter={isEditable ? (e) => handleDragEnter(e, cls.id, period) : undefined}
                    onDragLeave={isEditable ? handleDragLeave : undefined}
                    onDrop={isEditable ? (e) => handleDrop(e, cls.id, period) : undefined}
                    onClick={isEditable ? (e) => onCellSelect(e, year, rowIndex, colIndex) : undefined}
                  >
                     <TimetableCell
                        entries={entries}
                        isEditable={isEditable}
                        onAddClick={() => onAddClick(period, cls.id)}
                        onEntryClick={onEntryClick}
                        highlightedProfId={highlightedProfId}
                        isMerged={!!cellMergeState?.isStart}
                     />
                  </td>
                );
              })}
            </tr>
          ))}
           {classes.length === 0 && (
              <tr>
                  <td colSpan={PERIODS.length + 1} className="text-center py-10 text-slate-500">
                      No classes found for this year.
                  </td>
              </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default MultiClassTimetableView;
