
import React from 'react';
import { Class, PopulatedTimetableEntry, UserRole } from '../types';
import { DAYS_OF_WEEK, PERIODS } from '../constants';
import TimetableCell from './TimetableCell';

interface TimetableViewProps {
  timetableData: PopulatedTimetableEntry[];
  viewClass?: Class; // Used to create empty cells for a specific class view
  isEditable: boolean;
  onCellClick: (day: string, period: number, classId: string, currentEntry?: PopulatedTimetableEntry) => void;
  title: string;
}

const TimetableView: React.FC<TimetableViewProps> = ({ timetableData, viewClass, isEditable, onCellClick, title }) => {
  return (
    <div className="overflow-x-auto">
        <h2 className="text-xl font-bold mb-4 text-slate-700">{title}</h2>
        <div className="grid gap-px bg-slate-200 border border-slate-200 rounded-lg overflow-hidden min-w-[800px]">
            <div className="grid grid-cols-[80px_repeat(5,1fr)]">
                <div className="bg-slate-100 p-2 font-semibold text-center text-sm text-slate-600">Period</div>
                {DAYS_OF_WEEK.map(day => (
                    <div key={day} className="bg-slate-100 p-2 font-semibold text-center text-sm text-slate-600">{day}</div>
                ))}
            </div>
            {PERIODS.map(period => (
                <div key={period} className="grid grid-cols-[80px_repeat(5,1fr)]">
                    <div className="bg-slate-100 p-2 font-semibold text-center text-sm text-slate-600 flex items-center justify-center">{period}</div>
                    {DAYS_OF_WEEK.map(day => {
                        // Fix: Use filter to handle multiple entries per slot and align with TimetableCell's expectations.
                        const entries = timetableData.filter(e => e.day === day && e.period === period);
                        const classIdForCell = viewClass ? viewClass.id : (entries.length > 0 ? entries[0].class.id : '');

                        return (
                            // Fix: The TimetableCell component was being called with incorrect props.
                            // Updated to pass 'entries', 'onAddClick', and 'onEntryClick' as expected by the component.
                            <TimetableCell
                                key={`${day}-${period}`}
                                entries={entries}
                                isEditable={isEditable}
                                onAddClick={() => onCellClick(day, period, classIdForCell, undefined)}
                                onEntryClick={(entry) => onCellClick(day, period, classIdForCell, entry)}
                            />
                        );
                    })}
                </div>
            ))}
        </div>
    </div>
  );
};

export default TimetableView;
