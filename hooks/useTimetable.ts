// Fix: Removed invalid file header.
import { useState, useEffect, useCallback } from 'react';
import { Class, Professor, Student, Subject, Timetable, TimetableEntry, PeriodTimes, MergeInfo } from '../types';
import { fetchData, updateTimetableEntry, addTimetableEntry, removeTimetableEntry, addClass, addProfessor, addSubject, addStudent, deleteClass, deleteProfessor, deleteSubject, addWeeklyEntry, updateWeeklyEntry, removeWeeklyEntry } from '../services/dataService';
import { suggestAlternativeSlots } from '../services/geminiService';
import { INITIAL_PERIOD_TIMES } from '../constants';

export const useTimetable = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [classes, setClasses] = useState<Class[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [professors, setProfessors] = useState<Professor[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [masterTimetable, setMasterTimetable] = useState<Timetable>([]);
  const [periodTimes, setPeriodTimes] = useState<PeriodTimes>(INITIAL_PERIOD_TIMES);
  const [mergedCells, setMergedCells] = useState<MergeInfo[]>([]);


  const [conflict, setConflict] = useState<{ entry: TimetableEntry, message: string } | null>(null);
  const [suggestions, setSuggestions] = useState<{ day: string, period: number }[]>([]);
  const [isSuggesting, setIsSuggesting] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const { classes, subjects, professors, students, masterTimetable } = await fetchData();
      setClasses(classes);
      setSubjects(subjects);
      setProfessors(professors);
      setStudents(students);
      setMasterTimetable(masterTimetable);
    } catch (error) {
      console.error("Failed to fetch data", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);
  
  const checkForConflict = (entry: TimetableEntry): { isConflict: boolean, message: string } => {
    // A professor cannot be in two places at once, only check if a prof is assigned.
    if (entry.profId) {
      const professorConflict = masterTimetable.find(
        (e) =>
          e.id !== entry.id &&
          e.day === entry.day &&
          e.period === entry.period &&
          e.profId === entry.profId
      );
      if (professorConflict) {
        const conflictingClass = classes.find(c => c.id === professorConflict.classId);
        return { isConflict: true, message: `Professor is already scheduled for ${conflictingClass?.name || 'another class'} at this time.` };
      }
    }

    // A room cannot be used for two classes at once, only check if a room is assigned.
    if (entry.room && entry.room.trim() !== '') {
      const roomConflict = masterTimetable.find(
        (e) =>
          e.id !== entry.id &&
          e.day === entry.day &&
          e.period === entry.period &&
          e.room === entry.room
      );
      if (roomConflict) {
          const conflictingClass = classes.find(c => c.id === roomConflict.classId);
          return { isConflict: true, message: `Room ${entry.room} is already booked for ${conflictingClass?.name || 'another class'} at this time.` };
      }
    }
    
    return { isConflict: false, message: '' };
  };

  const handleUpdateEntry = async (updatedEntry: TimetableEntry) => {
    const { isConflict, message } = checkForConflict(updatedEntry);

    if (isConflict) {
      setConflict({ entry: updatedEntry, message });
      setIsSuggesting(true);
      const professor = professors.find(p => p.id === updatedEntry.profId);
      if (professor) {
        suggestAlternativeSlots(masterTimetable, updatedEntry, professor)
            .then(setSuggestions)
            .finally(() => setIsSuggesting(false));
      }
      return;
    }
    
    const newTimetable = await updateTimetableEntry(updatedEntry);
    setMasterTimetable(newTimetable);
  };
  
  const handleAddEntry = async (newEntryData: Omit<TimetableEntry, 'id'>) => {
    // Simulate the full entry to check for conflicts before adding
    const conflictCheckEntry: TimetableEntry = { ...newEntryData, id: 'temp-id' };
    const { isConflict, message } = checkForConflict(conflictCheckEntry);

    if (isConflict) {
      setConflict({ entry: conflictCheckEntry, message });
      // Suggestions are not triggered for brand new entries to simplify the flow
      return;
    }

    const newTimetable = await addTimetableEntry(newEntryData);
    setMasterTimetable(newTimetable);
  };

  const handleRemoveEntry = async (idToRemove: string) => {
      const newTimetable = await removeTimetableEntry(idToRemove);
      setMasterTimetable(newTimetable);
  };

  // --- WEEKLY HANDLERS ---
  const handleAddWeeklyEntry = async (newEntryData: Omit<TimetableEntry, 'id' | 'day'>) => {
    // Conflict check for one day is enough as it's a proxy for all days
    const conflictCheckEntry: TimetableEntry = { ...newEntryData, id: 'temp-id', day: 'Monday' };
     const { isConflict, message } = checkForConflict(conflictCheckEntry);

    if (isConflict) {
      setConflict({ entry: conflictCheckEntry, message });
      return;
    }
    const newTimetable = await addWeeklyEntry(newEntryData);
    setMasterTimetable(newTimetable);
  };

  const handleUpdateWeeklyEntry = async (updatedEntry: TimetableEntry) => {
     const { isConflict, message } = checkForConflict(updatedEntry);
    if (isConflict) {
      setConflict({ entry: updatedEntry, message });
      return;
    }
    const newTimetable = await updateWeeklyEntry(updatedEntry);
    setMasterTimetable(newTimetable);
  };

  const handleRemoveWeeklyEntry = async (idToRemove: string) => {
    const newTimetable = await removeWeeklyEntry(idToRemove);
    setMasterTimetable(newTimetable);
  };


  const clearConflict = () => {
    setConflict(null);
    setSuggestions([]);
  };
  
  const handlePeriodTimeChange = (period: number, time: string) => {
    setPeriodTimes(prev => ({ ...prev, [period]: time }));
  };

  const handleMergeCells = (mergeInfo: MergeInfo) => {
    setMergedCells(prevMergedCells => {
        // Filter out any existing merges that overlap with the new merge area.
        const filteredCells = prevMergedCells.filter(existingMerge => {
            // Ensure we are only comparing merges within the same year's timetable
            if (existingMerge.year !== mergeInfo.year) {
                return true;
            }

            const newEnds = { row: mergeInfo.startRow + mergeInfo.rowSpan - 1, col: mergeInfo.startCol + mergeInfo.colSpan - 1 };
            const existingEnds = { row: existingMerge.startRow + existingMerge.rowSpan - 1, col: existingMerge.startCol + existingMerge.colSpan - 1 };

            // AABB intersection test. If they DON'T overlap, keep it.
            const noOverlap = (
                newEnds.row < existingMerge.startRow ||
                mergeInfo.startRow > existingEnds.row ||
                newEnds.col < existingMerge.startCol ||
                mergeInfo.startRow > existingEnds.col
            );
            return noOverlap;
        });

        // Add the new merge to the filtered list.
        return [...filteredCells, mergeInfo];
    });
  };

  const handleUnmergeCell = (year: number, row: number, col: number) => {
    setMergedCells(prev => prev.filter(m => 
      !(m.year === year && row >= m.startRow && row < m.startRow + m.rowSpan && col >= m.startCol && col < m.startCol + m.colSpan)
    ));
  };


  const handleAddClass = useCallback(async (name: string, year: number) => {
    const newClasses = await addClass(name, year);
    setClasses(newClasses);
  }, []);

  const handleDeleteClass = useCallback(async (id: string) => {
    const { classes, subjects, masterTimetable } = await deleteClass(id);
    setClasses(classes);
    setSubjects(subjects);
    setMasterTimetable(masterTimetable);
  }, []);

  const handleAddProfessor = useCallback(async (profData: Omit<Professor, 'id'>) => {
      const newProfessors = await addProfessor(profData);
      setProfessors(newProfessors);
  }, []);

  const handleDeleteProfessor = useCallback(async (id: string) => {
    const { professors, masterTimetable } = await deleteProfessor(id);
    setProfessors(professors);
    setMasterTimetable(masterTimetable);
  }, []);

  const handleAddSubject = useCallback(async (subjectData: Omit<Subject, 'id' | 'colorCode'>) => {
      const newSubjects = await addSubject(subjectData);
      setSubjects(newSubjects);
  }, []);

    const handleDeleteSubject = useCallback(async (id: string) => {
    const { subjects, masterTimetable } = await deleteSubject(id);
    setSubjects(subjects);
    setMasterTimetable(masterTimetable);
  }, []);


  const handleAddStudent = useCallback(async (studentData: Omit<Student, 'id'>) => {
      const newStudents = await addStudent(studentData);
      setStudents(newStudents);
  }, []);


  return {
    isLoading,
    classes,
    subjects,
    professors,
    students,
    masterTimetable,
    periodTimes,
    mergedCells,
    handleMergeCells,
    handleUnmergeCell,
    handleUpdateEntry,
    handleAddEntry,
    handleRemoveEntry,
    handlePeriodTimeChange,
    conflict,
    suggestions,
    isSuggesting,
    clearConflict,
    handleAddClass,
    handleDeleteClass,
    handleAddProfessor,
    handleDeleteProfessor,
    handleAddSubject,
    handleDeleteSubject,
    handleAddStudent,
    handleAddWeeklyEntry,
    handleUpdateWeeklyEntry,
    handleRemoveWeeklyEntry,
  };
};