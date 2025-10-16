
import React from 'react';
import { UserRole } from '../types';
import Select from './common/Select';

interface HeaderProps {
  currentUserRole: UserRole;
  setCurrentUserRole: (role: UserRole) => void;
}

const Header: React.FC<HeaderProps> = ({ currentUserRole, setCurrentUserRole }) => {
  const roles = Object.values(UserRole);

  return (
    <header className="bg-white shadow-sm sticky top-0 z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-indigo-600" viewBox="0 0 20 20" fill="currentColor">
              <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-800">
              Smart Timetable Dashboard
            </h1>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-slate-500 hidden sm:block">Viewing as:</span>
            <Select
              value={currentUserRole}
              onChange={(e) => setCurrentUserRole(e.target.value as UserRole)}
              options={roles.map(role => ({ value: role, label: role }))}
              className="w-32"
            />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
