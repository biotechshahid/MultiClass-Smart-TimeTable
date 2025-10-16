// Fix: Removed invalid file header.
// Fix: Add necessary type imports from the corrected types.ts file.
import { Class, Professor, Student, Subject, TimetableEntry, Timetable } from '../types';
import { generatePastelColor } from '../utils/colorGenerator';
import { DAYS_OF_WEEK } from '../constants';

// --- MOCK DATABASE ---
// This service simulates a backend API that would normally interact with a database or Google Sheets.
// For this frontend-only app, we use in-memory data.

const generateId = (prefix: string, currentCount: number) => `${prefix}${currentCount + 1 + Math.floor(Math.random() * 1000)}`;

let classes: Class[] = [
  { id: 'C101', name: 'FA', year: 1 },
  { id: 'C102', name: 'FSC', year: 1 },
  { id: 'C103', name: 'ICS', year: 1 },
  { id: 'C201', name: 'FA', year: 2 },
  { id: 'C202', name: 'FSC', year: 2 },
  { id: 'C203', name: 'ICS', year: 2 },
];

let subjects: Subject[] = [
  { id: 'S1', name: 'English', colorCode: generatePastelColor('English') },
  { id: 'S2', name: 'Biology', colorCode: generatePastelColor('Biology') },
  { id: 'S3', name: 'Physics', colorCode: generatePastelColor('Physics') },
  { id: 'S4', name: 'Computer Science', colorCode: generatePastelColor('Computer Science') },
  { id: 'S5', name: 'Chemistry', colorCode: generatePastelColor('Chemistry') },
  { id: 'S6', name: 'Mathematics', colorCode: generatePastelColor('Mathematics')},
  { id: 'S7', name: 'Urdu', colorCode: generatePastelColor('Urdu') },
  { id: 'S9', name: 'Punjabi', colorCode: generatePastelColor('Punjabi')},
  { id: 'S10', name: 'Islamiyat', colorCode: generatePastelColor('Islamiyat')},
];

let professors: Professor[] = [
  { id: 'P1', name: 'Dr. Alan Grant' },
  { id: 'P2', name: 'Dr. Ellie Sattler' },
  { id: 'P3', name: 'Dr. Ian Malcolm' },
  { id: 'P4', name: 'John Hammond' },
  { id: 'P5', name: 'Rashid' },
  { id: 'P6', name: 'Usman' },
];

let students: Student[] = [
  { id: 'ST1', name: 'Alex Murphy', classId: 'C101' },
  { id: 'ST2', name: 'Sarah Connor', classId: 'C202' },
  { id: 'ST3', name: 'John Doe', classId: 'C202' },
  { id: 'ST4', name: 'Jane Smith', classId: 'C103' },
];

let masterTimetable: Timetable = [
  // Monday
  { id: 'E1', day: 'Monday', period: 1, classId: 'C202', subjectId: 'S2', profId: 'P1', room: 'Bio Lab' },
  { id: 'E15', day: 'Monday', period: 1, classId: 'C102', subjectId: 'S3', profId: 'P2', room: 'Phy Lab 1' },
  { id: 'E2', day: 'Monday', period: 1, classId: 'C202', subjectId: 'S3', profId: 'P2', room: 'Phy Lab' },
  { id: 'E3', day: 'Monday', period: 2, classId: 'C202', subjectId: 'S5', profId: 'P1', room: 'Chem Lab' },
  { id: 'E4', day: 'Monday', period: 2, classId: 'C202', subjectId: 'S6', profId: 'P3', room: '101' },
  { id: 'E5', day: 'Monday', period: 2, classId: 'C103', subjectId: 'S6', profId: 'P3', room: 'Comp Lab' },
  { id: 'E6', day: 'Monday', period: 4, classId: 'C101', subjectId: 'S1', profId: 'P4', room: '202'},
  // Sub-groups / Co-teaching example
  { id: 'E7', day: 'Monday', period: 5, classId: 'C101', subjectId: 'S9', profId: 'P5', room: '203'},
  { id: 'E8', day: 'Monday', period: 5, classId: 'C101', subjectId: 'S10', profId: 'P6', room: '204'},
  
  // Tuesday
  { id: 'E9', day: 'Tuesday', period: 3, classId: 'C101', subjectId: 'S7', profId: 'P2', room: '103' },
  { id: 'E10', day: 'Tuesday', period: 3, classId: 'C202', subjectId: 'S2', profId: 'P1', room: 'Bio Lab' }, 
  { id: 'E11', day: 'Tuesday', period: 3, classId: 'C202', subjectId: 'S3', profId: 'P2', room: 'Phy Lab' },
  { id: 'E12', day: 'Tuesday', period: 4, classId: 'C103', subjectId: 'S4', profId: 'P3', room: 'Comp Lab' },
  // Co-teaching: Multiple professors for the same class in the same slot
  { id: 'E13', day: 'Tuesday', period: 1, classId: 'C103', subjectId: 'S4', profId: 'P3', room: 'Comp Lab A'},
  { id: 'E14', day: 'Tuesday', period: 1, classId: 'C103', subjectId: 'S6', profId: 'P4', room: 'Comp Lab B'},
];

// --- AUTO-POPULATE Timetable for all days for consistency ---
const allDaysEntries: TimetableEntry[] = [];
const mondayEntries = masterTimetable.filter(e => e.day === 'Monday');

DAYS_OF_WEEK.forEach(day => {
    if (day === 'Monday') {
        allDaysEntries.push(...masterTimetable);
    } else {
        mondayEntries.forEach(entry => {
            // Find a corresponding Tuesday entry to avoid duplication if it already exists
            const existingEntry = masterTimetable.find(e => 
                e.day === day &&
                e.period === entry.period &&
                e.classId === entry.classId &&
                e.subjectId === entry.subjectId &&
                e.profId === entry.profId
            );
            if (!existingEntry) {
                 allDaysEntries.push({
                    ...entry,
                    id: `${entry.id}-${day.toLowerCase()}`,
                    day: day
                });
            }
        });
    }
});
// Remove duplicates that might have been created by manual entries
masterTimetable = [...new Map(allDaysEntries.map(item => [item.id, item])).values()];


const simulateApiLatency = <T,>(data: T): Promise<T> => {
    return new Promise(resolve => setTimeout(() => resolve(data), 200));
}

// API functions
export const fetchData = async () => {
  return simulateApiLatency({
    classes: [...classes],
    subjects: [...subjects],
    professors: [...professors],
    students: [...students],
    masterTimetable: [...masterTimetable],
  });
};

export const updateTimetableEntry = async (updatedEntry: TimetableEntry): Promise<Timetable> => {
    masterTimetable = masterTimetable.map(entry => 
        entry.id === updatedEntry.id ? updatedEntry : entry
    );
    return simulateApiLatency([...masterTimetable]);
}

export const addTimetableEntry = async (newEntryData: Omit<TimetableEntry, 'id'>): Promise<Timetable> => {
    const newEntry: TimetableEntry = {
      ...newEntryData,
      id: generateId('E', masterTimetable.length),
    };
    masterTimetable.push(newEntry);
    return simulateApiLatency([...masterTimetable]);
}

export const removeTimetableEntry = async (idToRemove: string): Promise<Timetable> => {
    masterTimetable = masterTimetable.filter(entry => entry.id !== idToRemove);
    return simulateApiLatency([...masterTimetable]);
}

// --- WEEKLY (BATCH) FUNCTIONS ---

export const addWeeklyEntry = async (weeklyEntryData: Omit<TimetableEntry, 'id' | 'day'>): Promise<Timetable> => {
    DAYS_OF_WEEK.forEach(day => {
        const newEntry: TimetableEntry = {
            ...weeklyEntryData,
            day,
            id: generateId('E', masterTimetable.length + Math.random()),
        };
        masterTimetable.push(newEntry);
    });
    return simulateApiLatency([...masterTimetable]);
};

export const removeWeeklyEntry = async (idToRemove: string): Promise<Timetable> => {
    const representativeEntry = masterTimetable.find(e => e.id === idToRemove);
    if (representativeEntry) {
        const { period, classId, subjectId, profId } = representativeEntry;
        masterTimetable = masterTimetable.filter(e => 
            !(e.period === period && e.classId === classId && e.subjectId === subjectId && e.profId === profId)
        );
    }
    return simulateApiLatency([...masterTimetable]);
};

export const updateWeeklyEntry = async (updatedEntry: TimetableEntry): Promise<Timetable> => {
    const originalEntry = masterTimetable.find(e => e.id === updatedEntry.id);
    if (originalEntry) {
        const { period, classId: originalClassId, subjectId: originalSubjectId, profId: originalProfId } = originalEntry;
        
        masterTimetable = masterTimetable.map(e => {
            if (e.period === period && e.classId === originalClassId && e.subjectId === originalSubjectId && e.profId === originalProfId) {
                // Update with new data, but keep the original day and ID
                return {
                    ...e,
                    classId: updatedEntry.classId,
                    subjectId: updatedEntry.subjectId,
                    profId: updatedEntry.profId,
                    room: updatedEntry.room,
                };
            }
            return e;
        });
    }
    return simulateApiLatency([...masterTimetable]);
};


// --- MANAGEMENT FUNCTIONS ---

export const addClass = async (name: string, year: number): Promise<Class[]> => {
    const newClass: Class = {
        id: generateId('C', classes.length),
        name,
        year,
    };
    classes.push(newClass);
    return simulateApiLatency([...classes]);
}

export const deleteClass = async (id: string): Promise<{ classes: Class[], subjects: Subject[], masterTimetable: Timetable }> => {
    classes = classes.filter(c => c.id !== id);
    // Subjects are now global and are not deleted when a class is deleted.
    masterTimetable = masterTimetable.filter(e => e.classId !== id);
    return simulateApiLatency({ classes: [...classes], subjects: [...subjects], masterTimetable: [...masterTimetable] });
}

export const addProfessor = async (profData: Omit<Professor, 'id'>): Promise<Professor[]> => {
    const newProfessor: Professor = {
        id: generateId('P', professors.length),
        name: profData.name,
    };
    professors.push(newProfessor);
    return simulateApiLatency([...professors]);
}

export const deleteProfessor = async (id: string): Promise<{ professors: Professor[], masterTimetable: Timetable }> => {
    professors = professors.filter(p => p.id !== id);
    // Unassign professor from any timetable slots but don't delete the entry
    masterTimetable = masterTimetable.map(e => e.profId === id ? { ...e, profId: '', subjectId: '', room: 'Unassigned' } : e);
    return simulateApiLatency({ professors: [...professors], masterTimetable: [...masterTimetable] });
}


export const addSubject = async (subjectData: Omit<Subject, 'id' | 'colorCode'>): Promise<Subject[]> => {
    const newSubject: Subject = {
        id: generateId('S', subjects.length),
        name: subjectData.name,
        colorCode: generatePastelColor(subjectData.name),
    };
    // Prevent adding duplicate subject names
    if (!subjects.some(s => s.name.toLowerCase() === newSubject.name.toLowerCase())) {
        subjects.push(newSubject);
    }
    return simulateApiLatency([...subjects]);
}

export const deleteSubject = async (id: string): Promise<{ subjects: Subject[], masterTimetable: Timetable }> => {
    subjects = subjects.filter(s => s.id !== id);
    // Unassign subject from any timetable slots
    masterTimetable = masterTimetable.map(e => e.subjectId === id ? { ...e, subjectId: '', profId: '', room: 'Unassigned' } : e);
    return simulateApiLatency({ subjects: [...subjects], masterTimetable: [...masterTimetable] });
}


export const addStudent = async (studentData: Omit<Student, 'id'>): Promise<Student[]> => {
    const newStudent: Student = {
        id: generateId('ST', students.length),
        ...studentData,
    };
    students.push(newStudent);
    return simulateApiLatency([...students]);
}