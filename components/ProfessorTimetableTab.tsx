
import React, { useState, useMemo } from 'react';
import { UserRole, PopulatedTimetableEntry, Class, Subject, Professor } from '../types';
import { useTimetable } from '../hooks/useTimetable';
import TimetableView from './TimetableView';
import Select from './common/Select';

interface ProfessorTimetableTabProps extends ReturnType<typeof useTimetable> {
    currentUserRole: UserRole;
}

const ProfessorTimetableTab: React.FC<ProfessorTimetableTabProps> = ({
    masterTimetable,
    classes,
    subjects,
    professors,
}) => {
    const [selectedProfId, setSelectedProfId] = useState<string>(professors[0]?.id || '');
    
    const populatedTimetable = useMemo((): PopulatedTimetableEntry[] => {
        return masterTimetable
            .filter(entry => entry.profId === selectedProfId)
            .map(entry => ({
                ...entry,
                class: classes.find(c => c.id === entry.classId) as Class,
                subject: subjects.find(s => s.id === entry.subjectId) as Subject,
                professor: professors.find(p => p.id === entry.profId) as Professor,
            }))
            .filter(p => p.class && p.subject && p.professor);
    }, [masterTimetable, classes, subjects, professors, selectedProfId]);

    const selectedProfessor = professors.find(p => p.id === selectedProfId);

    return (
        <div>
            <div className="mb-4">
                <label htmlFor="prof-filter" className="block text-sm font-medium text-slate-700">Select Professor</label>
                <Select
                    id="prof-filter"
                    value={selectedProfId}
                    onChange={(e) => setSelectedProfId(e.target.value)}
                    options={professors.map(p => ({ value: p.id, label: p.name }))}
                    className="mt-1 w-full sm:w-1/3"
                />
            </div>

            <TimetableView
                timetableData={populatedTimetable}
                isEditable={false}
                onCellClick={() => {}} // Not editable
                title={`Schedule for: ${selectedProfessor?.name || ''}`}
            />
        </div>
    );
};

export default ProfessorTimetableTab;
