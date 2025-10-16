import React, { useState } from 'react';
import { useTimetable } from '../hooks/useTimetable';
import Button from './common/Button';
import Select from './common/Select';
import { Professor, Subject } from '../types';

interface ManagementTabProps extends ReturnType<typeof useTimetable> {}

const TrashIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
    </svg>
);

const ManagementList: React.FC<{ 
    items: any[]; 
    onDelete: (id: string) => void; 
    renderItem: (item: any) => React.ReactNode;
}> = ({ items, onDelete, renderItem }) => (
  <div className="mt-4 border-t pt-4">
    <h4 className="text-sm font-semibold text-slate-600 mb-2">Existing Items ({items.length})</h4>
    <ul className="space-y-2 max-h-48 overflow-y-auto pr-2">
      {items.map(item => (
        <li key={item.id} className="flex justify-between items-center bg-white p-2 rounded-md border border-slate-200">
          <span className="text-sm text-slate-800">{renderItem(item)}</span>
          <button onClick={() => onDelete(item.id)} className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-100 transition-colors">
            <TrashIcon />
          </button>
        </li>
      ))}
       {items.length === 0 && <p className="text-sm text-slate-400 text-center py-4">No items yet.</p>}
    </ul>
  </div>
);


const FormCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
    <h3 className="text-lg font-semibold text-slate-800 mb-4">{title}</h3>
    {children}
  </div>
);

const AddClassForm: React.FC<{ handleAddClass: (name: string, year: number) => Promise<void> }> = ({ handleAddClass }) => {
  const [name, setName] = useState('');
  const [year, setYear] = useState('1');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      handleAddClass(name.trim(), parseInt(year, 10));
      setName('');
      setYear('1');
    }
  };
  return (
    <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-3 gap-2">
            <input
                type="text"
                placeholder="Class Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="col-span-2 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm"
                required
            />
            <Select
                value={year}
                onChange={e => setYear(e.target.value)}
                options={[{value: '1', label: '1st Year'}, {value: '2', label: '2nd Year'}]}
            />
        </div>
      <Button type="submit">Add Class</Button>
    </form>
  );
};

const AddProfessorForm: React.FC<{ handleAddProfessor: (profData: Omit<Professor, 'id'>) => Promise<void> }> = ({ handleAddProfessor }) => {
    const [name, setName] = useState('');
  
    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (name.trim()) {
        handleAddProfessor({ name: name.trim() });
        setName('');
      }
    };
  
    return (
      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="text"
          placeholder="e.g., Dr. Evelyn Reed"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm"
          required
        />
        <Button type="submit">Add Professor</Button>
      </form>
    );
};

const AddSubjectForm: React.FC<{ handleAddSubject: ReturnType<typeof useTimetable>['handleAddSubject'] }> = ({ handleAddSubject }) => {
    const [name, setName] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim()) {
            handleAddSubject({ name: name.trim() });
            setName('');
        }
    };
    return (
        <form onSubmit={handleSubmit} className="space-y-3">
             <input
                type="text"
                placeholder="e.g., Biology"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm"
                required
            />
            <Button type="submit">Add Subject</Button>
        </form>
    );
};

const ManagementTab: React.FC<ManagementTabProps> = ({
  classes,
  subjects,
  professors,
  handleAddClass,
  handleDeleteClass,
  handleAddProfessor,
  handleDeleteProfessor,
  handleAddSubject,
  handleDeleteSubject,
}) => {
  return (
    <div>
      <h2 className="text-xl font-bold mb-4 text-slate-700">Admin Management</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <FormCard title="Manage Classes">
          <AddClassForm handleAddClass={handleAddClass} />
          <ManagementList 
            items={classes} 
            onDelete={handleDeleteClass} 
            renderItem={(item) => `${item.name} (${item.year === 1 ? '1st' : '2nd'} Year)`} 
        />
        </FormCard>
        <FormCard title="Manage Professors">
          <AddProfessorForm handleAddProfessor={handleAddProfessor} />
          <ManagementList items={professors} onDelete={handleDeleteProfessor} renderItem={(item) => item.name} />
        </FormCard>
        <FormCard title="Manage Subjects">
            <AddSubjectForm handleAddSubject={handleAddSubject} />
            <ManagementList 
                items={subjects} 
                onDelete={handleDeleteSubject}
                renderItem={(item: Subject) => item.name}
            />
        </FormCard>
      </div>
    </div>
  );
};

export default ManagementTab;