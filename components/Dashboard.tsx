
import React, { useState } from 'react';
import { UserRole } from '../types';
import MasterTimetableTab from './MasterTimetableTab';
import { useTimetable } from '../hooks/useTimetable';
import ConflictModal from './ConflictModal';
import Spinner from './common/Spinner';
import ManagementTab from './ManagementTab';

interface DashboardProps {
  currentUserRole: UserRole;
}

type Tab = 'Master' | 'Management';

const Dashboard: React.FC<DashboardProps> = ({ currentUserRole }) => {
  const [activeTab, setActiveTab] = useState<Tab>('Master');
  const timetableHook = useTimetable();

  const renderTabContent = () => {
    if (timetableHook.isLoading) {
      return <div className="flex justify-center items-center h-96"><Spinner /></div>;
    }
    switch (activeTab) {
      case 'Master':
        return <MasterTimetableTab {...timetableHook} currentUserRole={currentUserRole} />;
      case 'Management':
        if (currentUserRole === UserRole.ADMIN) {
          return <ManagementTab {...timetableHook} />;
        }
        return null;
      default:
        return null;
    }
  };

  const TabButton: React.FC<{ tabName: Tab; children: React.ReactNode }> = ({ tabName, children }) => {
    const isActive = activeTab === tabName;
    return (
      <button
        onClick={() => setActiveTab(tabName)}
        className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors duration-200 ${
          isActive
            ? 'bg-indigo-600 text-white shadow'
            : 'text-slate-600 hover:bg-slate-200'
        }`}
      >
        {children}
      </button>
    );
  };
  
  return (
    <div className="space-y-6">
      <div className="bg-white p-2 rounded-lg shadow-sm flex items-center space-x-2">
        <TabButton tabName="Master">Master Timetable</TabButton>
        {currentUserRole === UserRole.ADMIN && (
            <TabButton tabName="Management">Management</TabButton>
        )}
      </div>

      <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm">
        {renderTabContent()}
      </div>

      {timetableHook.conflict && (
        <ConflictModal
          isOpen={!!timetableHook.conflict}
          onClose={timetableHook.clearConflict}
          conflict={timetableHook.conflict}
          suggestions={timetableHook.suggestions}
          isSuggesting={timetableHook.isSuggesting}
          classes={timetableHook.classes}
        />
      )}
    </div>
  );
};

export default Dashboard;
