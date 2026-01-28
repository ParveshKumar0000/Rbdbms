
import React, { useState } from 'react';
import { Labor, Lot, ProductionLog } from '../types';

interface ProductionViewProps {
  labors: Labor[];
  lots: Lot[];
  logs: ProductionLog[];
  setLogs: React.Dispatch<React.SetStateAction<ProductionLog[]>>;
}

const ProductionView: React.FC<ProductionViewProps> = ({ labors, lots, logs, setLogs }) => {
  const [selectedLabor, setSelectedLabor] = useState('');
  const [selectedLot, setSelectedLot] = useState('');
  const [selectedStage, setSelectedStage] = useState('');
  const [pieces, setPieces] = useState<number | string>('');

  const currentLot = lots.find(l => l.id === selectedLot);
  const currentStage = currentLot?.stages.find(s => s.id === selectedStage);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLabor || !selectedLot || !selectedStage || !pieces || Number(pieces) <= 0) {
      alert("Please complete all fields correctly.");
      return;
    }

    const newLog: ProductionLog = {
      id: Date.now().toString(),
      laborId: selectedLabor,
      lotId: selectedLot,
      stageId: selectedStage,
      pieces: Number(pieces),
      rate: currentStage!.rate,
      timestamp: new Date().toISOString(),
      isPaid: false
    };

    setLogs(prev => [newLog, ...prev]);
    setPieces('');
    // Keep labor/lot/stage selected for bulk entry if needed, or clear.
    // Let's clear pieces but keep context.
  };

  const deleteLog = (id: string) => {
    if (confirm("Delete this log?")) {
      setLogs(prev => prev.filter(l => l.id !== id));
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <h2 className="text-2xl font-bold text-slate-800">Production Tracking</h2>
      
      {/* Entry Form */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Select Worker</label>
            <select 
              value={selectedLabor}
              onChange={e => setSelectedLabor(e.target.value)}
              className="w-full p-3 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white outline-none transition"
            >
              <option value="">Choose Worker...</option>
              {labors.map(l => (
                <option key={l.id} value={l.id}>{l.name} ({l.phoneNo})</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Design/Lot</label>
            <select 
              value={selectedLot}
              onChange={e => { setSelectedLot(e.target.value); setSelectedStage(''); }}
              className="w-full p-3 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white outline-none transition"
            >
              <option value="">Choose Design...</option>
              {lots.map(l => (
                <option key={l.id} value={l.id}>{l.designName}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Stitching Stage</label>
            <select 
              value={selectedStage}
              disabled={!selectedLot}
              onChange={e => setSelectedStage(e.target.value)}
              className="w-full p-3 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white outline-none transition disabled:opacity-50"
            >
              <option value="">Choose Stage...</option>
              {currentLot?.stages.map(s => (
                <option key={s.id} value={s.id}>{s.name} (₹{s.rate})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Pieces Finished</label>
            <div className="flex gap-2">
              <input
                type="number"
                value={pieces}
                onChange={e => setPieces(e.target.value)}
                className="w-full p-3 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white outline-none transition"
                placeholder="Qty"
              />
              <button 
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold transition shadow-lg shrink-0"
              >
                Log Done
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Recent Logs Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h3 className="font-bold text-slate-800">Latest Production Entries</h3>
          <span className="text-xs text-slate-400 font-medium uppercase tracking-widest">Unpaid Logs Only</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold tracking-widest">
              <tr>
                <th className="px-6 py-4">Worker</th>
                <th className="px-6 py-4">Design / Lot</th>
                <th className="px-6 py-4">Stage</th>
                <th className="px-6 py-4 text-center">Qty</th>
                <th className="px-6 py-4 text-center">Rate</th>
                <th className="px-6 py-4 text-right">Total</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {logs.filter(log => !log.isPaid).slice(0, 20).map(log => {
                const labor = labors.find(l => l.id === log.laborId);
                const lot = lots.find(l => l.id === log.lotId);
                const stage = lot?.stages.find(s => s.id === log.stageId);
                const total = log.pieces * log.rate;

                return (
                  <tr key={log.id} className="hover:bg-indigo-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-xs">
                          {labor?.name.charAt(0)}
                        </div>
                        <span className="font-semibold text-slate-700">{labor?.name || 'Unknown'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium">{lot?.designName || 'N/A'}</td>
                    <td className="px-6 py-4">
                      <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-semibold">
                        {stage?.name || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center font-bold">{log.pieces}</td>
                    <td className="px-6 py-4 text-center text-slate-500">₹{log.rate.toFixed(2)}</td>
                    <td className="px-6 py-4 text-right font-bold text-indigo-600">₹{total.toFixed(2)}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="bg-amber-100 text-amber-700 text-[10px] px-2 py-0.5 rounded font-bold uppercase">Pending</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => deleteLog(log.id)} className="text-slate-300 hover:text-red-500 transition">
                        <i className="fa-solid fa-trash-can"></i>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {logs.filter(l => !l.isPaid).length === 0 && (
            <div className="p-20 text-center text-slate-400 italic">
              No pending production entries.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductionView;
