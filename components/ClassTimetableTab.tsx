
import React, { useState, useMemo } from 'react';
import { UserRole, PopulatedTimetableEntry, Class, Subject, Professor } from '../types';
import { useTimetable } from '../hooks/useTimetable';
import TimetableView from './TimetableView';
import Select from './common/Select';

interface ClassTimetableTabProps extends ReturnType<typeof useTimetable> {
    currentUserRole: UserRole;
}

const ClassTimetableTab: React.FC<ClassTimetableTabProps> = ({
    masterTimetable,
    classes,
    subjects,
    professors,
}) => {
    const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id || '');

    const populatedTimetable = useMemo((): PopulatedTimetableEntry[] => {
        return masterTimetable
            .filter(entry => entry.classId === selectedClassId)
            .map(entry => ({
                ...entry,
                class: classes.find(c => c.id === entry.classId) as Class,
                subject: subjects.find(s => s.id === entry.subjectId) as Subject,
                professor: professors.find(p => p.id === entry.profId) as Professor,
            }))
            .filter(p => p.class && p.subject && p.professor);
    }, [masterTimetable, classes, subjects, professors, selectedClassId]);

    const selectedClass = classes.find(c => c.id === selectedClassId);

    return (
        <div>
            <div className="mb-4">
                <label htmlFor="class-view-filter" className="block text-sm font-medium text-slate-700">Select Class</label>
                <Select
                    id="class-view-filter"
                    value={selectedClassId}
                    onChange={(e) => setSelectedClassId(e.target.value)}
                    options={classes.map(c => ({ value: c.id, label: c.name }))}
                    className="mt-1 w-full sm:w-1/3"
                />
            </div>
            
            <TimetableView
                timetableData={populatedTimetable}
                viewClass={selectedClass}
                isEditable={false}
                onCellClick={() => {}} // Not editable
                title={`Schedule for: ${selectedClass?.name || ''}`}
            />
        </div>
    );
};

export default ClassTimetableTab;
