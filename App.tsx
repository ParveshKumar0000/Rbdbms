
import React, { useState, useEffect } from 'react';
import { Labor, Lot, ProductionLog, PaymentRecord } from './types';
import DashboardView from './components/DashboardView';
import LaborView from './components/LaborView';
import LotsView from './components/LotsView';
import ProductionView from './components/ProductionView';
import PaymentsView from './components/PaymentsView';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Persistence using LocalStorage
  const [labors, setLabors] = useState<Labor[]>(() => {
    const saved = localStorage.getItem('stitch_labors');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [lots, setLots] = useState<Lot[]>(() => {
    const saved = localStorage.getItem('stitch_lots');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [productionLogs, setProductionLogs] = useState<ProductionLog[]>(() => {
    const saved = localStorage.getItem('stitch_logs');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [paymentHistory, setPaymentHistory] = useState<PaymentRecord[]>(() => {
    const saved = localStorage.getItem('stitch_payments');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('stitch_labors', JSON.stringify(labors));
    localStorage.setItem('stitch_lots', JSON.stringify(lots));
    localStorage.setItem('stitch_logs', JSON.stringify(productionLogs));
    localStorage.setItem('stitch_payments', JSON.stringify(paymentHistory));
  }, [labors, lots, productionLogs, paymentHistory]);

  const renderView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView labors={labors} lots={lots} logs={productionLogs} payments={paymentHistory} />;
      case 'labor':
        return <LaborView labors={labors} setLabors={setLabors} />;
      case 'lots':
        return <LotsView lots={lots} setLots={setLots} />;
      case 'production':
        return <ProductionView labors={labors} lots={lots} logs={productionLogs} setLogs={setProductionLogs} />;
      case 'payments':
        return (
          <PaymentsView 
            labors={labors} 
            logs={productionLogs} 
            lots={lots}
            payments={paymentHistory}
            setLogs={setProductionLogs}
            setPayments={setPaymentHistory}
          />
        );
      default:
        return <DashboardView labors={labors} lots={lots} logs={productionLogs} payments={paymentHistory} />;
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'fa-chart-line' },
    { id: 'labor', label: 'Labor', icon: 'fa-users' },
    { id: 'lots', label: 'Lots/Designs', icon: 'fa-shirt' },
    { id: 'production', label: 'Production', icon: 'fa-industry' },
    { id: 'payments', label: 'Payments', icon: 'fa-indian-rupee-sign' },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="bg-indigo-700 text-white p-4 shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <i className="fa-solid fa-scissors"></i> StitchFlow Pro
          </h1>
          <div className="hidden md:flex gap-6">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 hover:text-indigo-200 transition ${activeTab === item.id ? 'border-b-2 border-white font-semibold' : ''}`}
              >
                <i className={`fa-solid ${item.icon}`}></i> {item.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 pb-24 md:pb-8">
        {renderView()}
      </main>

      {/* Mobile Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around p-3 shadow-2xl z-50">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center gap-1 transition ${activeTab === item.id ? 'text-indigo-700 font-bold' : 'text-slate-400'}`}
          >
            <i className={`fa-solid ${item.icon} text-xl`}></i>
            <span className="text-[10px] uppercase tracking-wider">{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default App;
