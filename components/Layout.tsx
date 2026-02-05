import React from 'react';
import { Menu, Bell, Shield, User } from 'lucide-react';
import { APP_NAME, VERSION, MENU_ITEMS } from '../constants';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab }) => {
  return (
    <div className="min-h-screen bg-cyber-900 text-gray-100 flex font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-cyber-800 border-r border-cyber-600 flex flex-col hidden md:flex">
        <div className="p-6 border-b border-cyber-600 flex items-center space-x-3">
          <Shield className="w-8 h-8 text-cyber-accent animate-pulse" />
          <div>
            <h1 className="text-xl font-bold tracking-wider text-cyber-accent">{APP_NAME}</h1>
            <p className="text-xs text-gray-500">v{VERSION}</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {MENU_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                activeTab === item.id
                  ? 'bg-cyber-700 text-cyber-accent border-l-4 border-cyber-accent'
                  : 'text-gray-400 hover:bg-cyber-700 hover:text-white'
              }`}
            >
              <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-cyber-accent' : 'group-hover:text-white'}`} />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-cyber-600">
          <div className="flex items-center space-x-3 p-3 bg-cyber-700 rounded-lg">
            <div className="w-8 h-8 rounded-full bg-cyber-500 flex items-center justify-center text-xs font-bold">
              OP
            </div>
            <div>
              <p className="text-sm font-semibold">Operator: Admin</p>
              <p className="text-xs text-green-400">● Online</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-cyber-800 border-b border-cyber-600 flex items-center justify-between px-6">
          <div className="flex items-center md:hidden">
            <Menu className="w-6 h-6 text-gray-400" />
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-400">
            <span className="px-2 py-1 rounded bg-cyber-700 border border-cyber-500">ENV: PRODUCTION</span>
            <span className="px-2 py-1 rounded bg-red-900/30 border border-red-500/50 text-red-400 animate-pulse">LIVE THREAT FEED</span>
          </div>
          <div className="flex items-center space-x-4">
            <button className="relative p-2 text-gray-400 hover:text-white">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-cyber-danger rounded-full"></span>
            </button>
            <div className="h-8 w-px bg-cyber-600"></div>
            <button className="text-gray-400 hover:text-white">
              <User className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-6 relative">
          <div className="absolute inset-0 pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5"></div>
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
