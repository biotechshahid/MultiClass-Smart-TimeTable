// Fix: Removed invalid file header.
import React, { useState, useEffect } from 'react';
import { Class, Professor, Subject, TimetableEntry } from '../types';
import Modal from './common/Modal';
import Select from './common/Select';
import Button from './common/Button';

interface EditEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  // Daily handlers
  onSave: (entry: TimetableEntry) => void;
  onAdd: (entry: Omit<TimetableEntry, 'id'>) => void;
  onRemove: (id: string) => void;
  // Weekly handlers
  onSaveWeekly: (entry: TimetableEntry) => void;
  onAddWeekly: (entry: Omit<TimetableEntry, 'id' | 'day'>) => void;
  onRemoveWeekly: (id: string) => void;
  entryData: Partial<TimetableEntry> | null;
  subjects: Subject[];
  professors: Professor[];
  classes: Class[];
  isWeeklyMode?: boolean;
}

const EditEntryModal: React.FC<EditEntryModalProps> = ({
  isOpen,
  onClose,
  onSave,
  onAdd,
  onRemove,
  onSaveWeekly,
  onAddWeekly,
  onRemoveWeekly,
  entryData,
  subjects,
  professors,
  classes,
  isWeeklyMode = false,
}) => {
  const [subjectId, setSubjectId] = useState('');
  const [profId, setProfId] = useState('');
  const [room, setRoom] = useState('');
  const [classId, setClassId] = useState('');
  
  useEffect(() => {
    if (entryData) {
      setSubjectId(entryData.subjectId || '');
      setProfId(entryData.profId || '');
      setRoom(entryData.room || '');
      setClassId(entryData.classId || '');
    } else {
      // Reset form for new entry
      setSubjectId('');
      setProfId('');
      setRoom('');
      setClassId(entryData?.classId || ''); // Pre-fill classId if provided for a new standard entry
    }
  }, [entryData]);
  
  if (!entryData) return null;

  const isEditing = !!entryData?.id;

  const handleSaveClick = () => {
    if (isEditing) {
      const saveData: TimetableEntry = {
        ...entryData,
        subjectId,
        profId,
        room,
        classId
      } as TimetableEntry;
      isWeeklyMode ? onSaveWeekly(saveData) : onSave(saveData);
    } else {
      if (isWeeklyMode) {
        onAddWeekly({
            period: entryData!.period!,
            classId,
            subjectId,
            profId,
            room
        });
      } else {
        onAdd({
            day: entryData!.day!,
            period: entryData!.period!,
            classId,
            subjectId,
            profId,
            room
        });
      }
    }
    onClose();
  };

  const handleRemoveClick = () => {
    if (isEditing) {
      isWeeklyMode ? onRemoveWeekly(entryData!.id!) : onRemove(entryData!.id!);
    }
    onClose();
  }

  const contextClassId = isEditing ? entryData!.classId : classId;
  const selectedClass = classes.find(c => c.id === contextClassId);
  
  // All subjects are now available for any class.
  const availableSubjects = subjects;

  const title = isEditing 
      ? `Edit Slot: ${selectedClass?.name || ''}` 
      : isWeeklyMode 
        ? `Add Weekly Entry for Period ${entryData!.period}`
        : 'Add New Entry';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="space-y-4 p-2">
        {!isWeeklyMode && <p className="text-sm text-slate-600">{entryData!.day}, Period {entryData!.period}</p>}
        
        {!isEditing && (
            <div>
                <label className="block text-sm font-medium text-slate-700">Class</label>
                <Select
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                    options={[{ value: '', label: 'Select Class' }, ...classes.map(c => ({ value: c.id, label: `${c.name} (${c.year === 1 ? '1st' : '2nd'} Yr)` }))]}
                />
            </div>
        )}
        
        <div>
          <label className="block text-sm font-medium text-slate-700">Subject</label>
          <Select
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            options={[
              { value: '', label: 'Select Subject' },
              ...availableSubjects.map(s => ({ value: s.id, label: s.name }))
            ]}
            disabled={!selectedClass}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Professor</label>
          <Select
            value={profId}
            onChange={(e) => setProfId(e.target.value)}
            options={[
              { value: '', label: 'Select Professor' },
              ...professors.map(p => ({ value: p.id, label: p.name }))
            ]}
            disabled={isWeeklyMode}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Room</label>
          <input
            type="text"
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          />
        </div>
        <div className="flex justify-between items-center pt-4">
          <div>
            {isEditing && <Button onClick={handleRemoveClick} variant="danger">Remove Entry</Button>}
          </div>
          <div className="flex space-x-3">
            <Button onClick={onClose} variant="secondary">Cancel</Button>
            <Button onClick={handleSaveClick}>Save Changes</Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default EditEntryModal;