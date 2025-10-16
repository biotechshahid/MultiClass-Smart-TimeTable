
import React, { useMemo, useState } from 'react';
import { Professor, PopulatedTimetableEntry, TimetableEntry } from '../types';
import { PERIODS } from '../constants';
import Button from './common/Button';

interface ProfessorScheduleViewProps {
  professor: Professor;
  timetable: PopulatedTimetableEntry[];
  isEditable: boolean;
  onEdit: (entry: TimetableEntry) => void;
  onAdd: (period: number, profId: string) => void;
}

const ProfessorScheduleView: React.FC<ProfessorScheduleViewProps> = ({
  professor,
  timetable,
  isEditable,
  onEdit,
  onAdd
}) => {
  const [selectedYear, setSelectedYear] = useState<number>(1);

  const weeklySchedule = useMemo(() => {
    const schedule = new Map<number, PopulatedTimetableEntry[]>();
    const seen = new Set<string>();

    const filteredTimetable = timetable.filter(entry => entry.class.year === selectedYear);

    for (const entry of filteredTimetable) {
      const uniqueKey = `${entry.period}-${entry.class.id}-${entry.subject?.id}-${entry.room}`;
      if (!seen.has(uniqueKey)) {
        if (!schedule.has(entry.period)) {
          schedule.set(entry.period, []);
        }
        schedule.get(entry.period)?.push(entry);
        seen.add(uniqueKey);
      }
    }
    return schedule;
  }, [timetable, selectedYear]);

  if (!professor) {
    return <div className="text-center p-8 text-slate-500">Please select a professor to view their schedule.</div>;
  }
  
  const YearButton: React.FC<{year: number, label: string}> = ({ year, label }) => {
    const isActive = selectedYear === year;
    return (
         <button
            onClick={() => setSelectedYear(year)}
            className={`px-3 py-1 text-sm font-semibold rounded-md ${
                isActive ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
            }`}
        >
            {label}
        </button>
    );
  };


  return (
    <div>
      <div className="flex flex-wrap justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-slate-700">Weekly Schedule for {professor.name}</h3>
        <div className="flex items-center space-x-2">
            <YearButton year={1} label="1st Year" />
            <YearButton year={2} label="2nd Year" />
        </div>
      </div>
      <div className="overflow-x-auto">
        <div className="grid gap-px bg-slate-200 border border-slate-200 rounded-lg overflow-hidden min-w-[900px]">
          {/* Header Row */}
          <div className="grid grid-cols-[repeat(8,1fr)]">
            {PERIODS.map(period => (
              <div key={period} className="bg-slate-100 p-2 font-semibold text-center text-sm text-slate-600">Period {period}</div>
            ))}
          </div>
          
          {/* Data Row */}
          <div className="grid grid-cols-[repeat(8,1fr)] items-start">
              {PERIODS.map(period => {
                const entries = weeklySchedule.get(period) || [];
                return (
                  <div key={period} className="bg-white p-2 min-h-[120px] flex flex-col justify-between">
                    <div className="space-y-2">
                      {entries.map(entry => (
                         <div 
                           key={entry.id}
                           onClick={() => isEditable && onEdit(entry)}
                           className={`p-2 rounded-md text-xs shadow-sm ${isEditable ? 'cursor-pointer hover:shadow-md' : ''}`}
                           style={{ backgroundColor: entry.subject?.colorCode || '#FFFFFF' }}
                         >
                           <p className="font-bold text-slate-800">{entry.subject?.name || 'Unassigned Subject'}</p>
                           <p className="text-slate-700">{entry.class.name}</p>
                           {entry.room && <p className="text-slate-600 italic">Room: {entry.room}</p>}
                         </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
        </div>
      </div>
    </div>
  );
};

export default ProfessorScheduleView;
