
import React, { useState } from 'react';
import { UserRole } from './types';
import Header from './components/Header';
import Dashboard from './components/Dashboard';

const App: React.FC = () => {
  const [currentUserRole, setCurrentUserRole] = useState<UserRole>(UserRole.ADMIN);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <Header
        currentUserRole={currentUserRole}
        setCurrentUserRole={setCurrentUserRole}
      />
      <main className="p-4 sm:p-6 lg:p-8">
        <Dashboard currentUserRole={currentUserRole} />
      </main>
    </div>
  );
};

export default App;
