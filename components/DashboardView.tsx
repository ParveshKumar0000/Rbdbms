
import React from 'react';
import { Labor, Lot, ProductionLog, PaymentRecord } from '../types';

interface DashboardViewProps {
  labors: Labor[];
  lots: Lot[];
  logs: ProductionLog[];
  payments: PaymentRecord[];
}

const DashboardView: React.FC<DashboardViewProps> = ({ labors, lots, logs, payments }) => {
  const pendingAmount = logs
    .filter(l => !l.isPaid)
    .reduce((acc, curr) => acc + (curr.pieces * curr.rate), 0);

  const totalPaid = payments.reduce((acc, curr) => acc + curr.amount, 0);
  
  const today = new Date().toISOString().split('T')[0];
  const piecesToday = logs
    .filter(l => l.timestamp.startsWith(today))
    .reduce((acc, curr) => acc + curr.pieces, 0);

  return (
    <div className="space-y-6 animate-fadeIn">
      <h2 className="text-2xl font-bold text-slate-800">Operational Overview</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="bg-indigo-100 p-3 rounded-lg text-indigo-600">
            <i className="fa-solid fa-users text-2xl"></i>
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Active Workers</p>
            <p className="text-2xl font-bold">{labors.length}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="bg-emerald-100 p-3 rounded-lg text-emerald-600">
            <i className="fa-solid fa-shirt text-2xl"></i>
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Pieces Today</p>
            <p className="text-2xl font-bold">{piecesToday}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="bg-amber-100 p-3 rounded-lg text-amber-600">
            <i className="fa-solid fa-clock-rotate-left text-2xl"></i>
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Pending Dues</p>
            <p className="text-2xl font-bold">₹{pendingAmount.toFixed(2)}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="bg-blue-100 p-3 rounded-lg text-blue-600">
            <i className="fa-solid fa-money-bill-transfer text-2xl"></i>
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Total Settled</p>
            <p className="text-2xl font-bold">₹{totalPaid.toFixed(2)}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <i className="fa-solid fa-fire text-orange-500"></i> Top Performers
          </h3>
          <div className="space-y-4">
            {labors.slice(0, 5).map(labor => {
              const laborLogs = logs.filter(l => l.laborId === labor.id);
              const totalPieces = laborLogs.reduce((acc, curr) => acc + curr.pieces, 0);
              return (
                <div key={labor.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    {labor.photo ? (
                      <img src={labor.photo} alt={labor.name} className="w-10 h-10 rounded-full object-cover border" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-indigo-200 flex items-center justify-center text-indigo-700 font-bold">
                        {labor.name.charAt(0)}
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-slate-800">{labor.name}</p>
                      <p className="text-xs text-slate-500">{labor.phoneNo}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-indigo-600">{totalPieces}</p>
                    <p className="text-[10px] text-slate-400 uppercase">Pieces Done</p>
                  </div>
                </div>
              );
            })}
            {labors.length === 0 && <p className="text-center py-10 text-slate-400">No labor records found</p>}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <i className="fa-solid fa-box-archive text-slate-500"></i> Recent Lots
          </h3>
          <div className="space-y-4">
            {lots.slice(-5).reverse().map(lot => (
              <div key={lot.id} className="p-3 border border-slate-100 rounded-lg hover:border-indigo-300 transition-colors">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold text-slate-800">{lot.designName}</p>
                    <p className="text-xs text-slate-500">{new Date(lot.date).toLocaleDateString()}</p>
                  </div>
                  <span className="bg-indigo-50 text-indigo-600 text-[10px] font-bold px-2 py-1 rounded uppercase">
                    {lot.stages.length} Stages
                  </span>
                </div>
              </div>
            ))}
            {lots.length === 0 && <p className="text-center py-10 text-slate-400">No active lots available</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
