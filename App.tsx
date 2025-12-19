
import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './store';
import Layout from './components/Layout';
import DriverDashboard from './views/DriverDashboard';
import DriverHistory from './views/DriverHistory';
import AdminDashboard from './views/AdminDashboard';
import AdminDrivers from './views/AdminDrivers';
import AdminReports from './views/AdminReports';
import AdminSettings from './views/AdminSettings';
import Login from './views/Login';

const AppContent: React.FC = () => {
  const { currentUser } = useApp();
  const [activeTab, setActiveTab] = useState<string>('');

  useEffect(() => {
    if (currentUser) {
      setActiveTab(currentUser.role === 'admin' ? 'admin-dash' : 'driver-dash');
    }
  }, [currentUser]);

  if (!currentUser) return <Login />;

  const renderContent = () => {
    switch (activeTab) {
      case 'driver-dash': return <DriverDashboard />;
      case 'driver-history': return <DriverHistory />;
      case 'admin-dash': return <AdminDashboard />;
      case 'admin-drivers': return <AdminDrivers />;
      case 'admin-reports': return <AdminReports />;
      case 'admin-settings': return <AdminSettings />;
      default: return <DriverDashboard />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
    </Layout>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;
