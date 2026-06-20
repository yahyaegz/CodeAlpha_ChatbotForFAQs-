import React from 'react';
import { MessageSquare, Package, RotateCcw, Truck, FileText, Settings, Bot } from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab }) {
  const tabs = [
    { id: 'chat', icon: MessageSquare, label: 'Chat' },
    { id: 'orders', icon: Package, label: 'Orders' },
    { id: 'returns', icon: RotateCcw, label: 'Returns' },
    { id: 'shipping', icon: Truck, label: 'Shipping' },
    { id: 'policies', icon: FileText, label: 'Policies' },
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">
          <Bot size={28} className="text-accent" />
        </div>
      </div>
      
      <nav className="sidebar-nav">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
              style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
            >
              <Icon size={22} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <button 
          className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
          style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
        >
          <Settings size={22} />
          <span>Settings</span>
        </button>
      </div>
    </div>
  );
}
