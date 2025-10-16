
import React from 'react';
import { Class, TimetableEntry } from '../types';
import Modal from './common/Modal';
import Button from './common/Button';
import Spinner from './common/Spinner';

interface ConflictModalProps {
  isOpen: boolean;
  onClose: () => void;
  conflict: { entry: TimetableEntry, message: string };
  suggestions: { day: string, period: number }[];
  isSuggesting: boolean;
  classes: Class[];
}

const ConflictModal: React.FC<ConflictModalProps> = ({
  isOpen,
  onClose,
  conflict,
  suggestions,
  isSuggesting,
  classes
}) => {
  const conflictingClass = classes.find(c => c.id === conflict.entry.classId);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Scheduling Conflict Detected">
      <div className="p-4">
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md" role="alert">
          <p className="font-bold">Conflict for {conflictingClass?.name}</p>
          <p>{conflict.message}</p>
        </div>
        <div className="mt-6">
          <h4 className="text-md font-semibold text-slate-800">AI-Powered Suggestions</h4>
          {isSuggesting ? (
            <div className="flex items-center space-x-2 text-slate-500 mt-2">
              <Spinner />
              <span>Finding alternative slots...</span>
            </div>
          ) : suggestions.length > 0 ? (
            <ul className="list-disc list-inside mt-2 space-y-1 text-slate-600">
              {suggestions.map((s, i) => (
                <li key={i}>{s.day}, Period {s.period}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500 mt-2">No alternative slots could be suggested automatically.</p>
          )}
        </div>
        <div className="mt-8 flex justify-end">
          <Button onClick={onClose} variant="secondary">Close</Button>
        </div>
      </div>
    </Modal>
  );
};

export default ConflictModal;
