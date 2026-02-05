import React, { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import { Terminal } from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'sessions':
        return (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <Terminal className="w-16 h-16 mb-4 opacity-20" />
            <h2 className="text-xl font-semibold">Active Sessions Monitor</h2>
            <p>Connect backend to view real-time production streams.</p>
          </div>
        );
      case 'intel':
        return (
          <div className="bg-cyber-800 p-6 rounded-lg border border-cyber-600">
            <h2 className="text-xl font-bold text-white mb-4">Intelligence Vault</h2>
            <p className="text-gray-400">Searchable database of all extracted entities, linked identities, and fraud patterns.</p>
          </div>
        );
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
    </Layout>
  );
};

export default App;
