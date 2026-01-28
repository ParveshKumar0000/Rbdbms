
import React, { useState } from 'react';
import { Labor, Lot, ProductionLog, PaymentRecord } from '../types';

interface PaymentsViewProps {
  labors: Labor[];
  lots: Lot[];
  logs: ProductionLog[];
  payments: PaymentRecord[];
  setLogs: React.Dispatch<React.SetStateAction<ProductionLog[]>>;
  setPayments: React.Dispatch<React.SetStateAction<PaymentRecord[]>>;
}

const PaymentsView: React.FC<PaymentsViewProps> = ({ labors, lots, logs, payments, setLogs, setPayments }) => {
  const [filterLabor, setFilterLabor] = useState('');

  // Group pending logs by labor
  const pendingByLabor = labors.map(labor => {
    const laborLogs = logs.filter(l => l.laborId === labor.id && !l.isPaid);
    const totalAmount = laborLogs.reduce((acc, curr) => acc + (curr.pieces * curr.rate), 0);
    return {
      labor,
      logs: laborLogs,
      totalAmount
    };
  }).filter(item => item.totalAmount > 0);

  const settlePayment = (laborId: string) => {
    const item = pendingByLabor.find(i => i.labor.id === laborId);
    if (!item) return;

    if (!confirm(`Settle ₹${item.totalAmount.toFixed(2)} for ${item.labor.name}? This will archive these logs.`)) {
      return;
    }

    const newPayment: PaymentRecord = {
      id: Date.now().toString(),
      laborId,
      amount: item.totalAmount,
      timestamp: new Date().toISOString(),
      status: 'SUCCESS',
      logIds: item.logs.map(l => l.id)
    };

    setPayments(prev => [newPayment, ...prev]);
    
    // Mark logs as paid
    setLogs(prev => prev.map(log => 
      item.logs.some(il => il.id === log.id) 
        ? { ...log, isPaid: true, paymentId: newPayment.id } 
        : log
    ));
  };

  const exportToCSV = () => {
    const header = ['Date', 'Worker', 'Design/Lot', 'Stage', 'Pieces', 'Rate', 'Total Amount', 'Payment Status', 'Payment ID'];
    const rows = payments.flatMap(p => {
      const labor = labors.find(l => l.id === p.laborId);
      const paidLogs = logs.filter(l => l.paymentId === p.id);
      
      return paidLogs.map(log => {
        const lot = lots.find(l => l.id === log.lotId);
        const stage = lot?.stages.find(s => s.id === log.stageId);
        return [
          new Date(p.timestamp).toLocaleDateString(),
          labor?.name || 'Unknown',
          lot?.designName || 'Unknown',
          stage?.name || 'Unknown',
          log.pieces,
          log.rate,
          (log.pieces * log.rate).toFixed(2),
          p.status,
          p.id
        ];
      });
    });

    const csvContent = [header, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `stitchflow_payments_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Settlements</h2>
        <button 
          onClick={exportToCSV}
          className="bg-slate-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-slate-700 transition shadow"
        >
          <i className="fa-solid fa-file-export"></i> Export CSV
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Settlement Panel */}
        <div className="lg:col-span-1 space-y-4">
          <h3 className="font-bold text-slate-700 flex items-center gap-2">
            <i className="fa-solid fa-hourglass-half text-amber-500"></i> Outstanding Payments
          </h3>
          <div className="space-y-4">
            {pendingByLabor.map(({ labor, totalAmount, logs: laborLogs }) => (
              <div key={labor.id} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm hover:border-indigo-300 transition">
                <div className="flex items-center gap-4 mb-3">
                  {labor.photo ? (
                    <img src={labor.photo} alt={labor.name} className="w-12 h-12 rounded-full object-cover border" />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-700">
                      {labor.name.charAt(0)}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-800 truncate">{labor.name}</p>
                    <p className="text-xs text-slate-500 font-mono">{labor.upiId}</p>
                  </div>
                </div>
                
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">To be Paid</p>
                    <p className="text-2xl font-black text-slate-800">₹{totalAmount.toFixed(2)}</p>
                  </div>
                  <button 
                    onClick={() => settlePayment(labor.id)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2"
                  >
                    <i className="fa-solid fa-check"></i> Settle
                  </button>
                </div>
              </div>
            ))}
            {pendingByLabor.length === 0 && (
              <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl p-8 text-center text-slate-400">
                All workers are fully paid.
              </div>
            )}
          </div>
        </div>

        {/* History Panel */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <i className="fa-solid fa-clock-rotate-left text-indigo-500"></i> Paid & Archived Logs
            </h3>
            <div className="flex items-center gap-2">
              <i className="fa-solid fa-filter text-slate-400 text-xs"></i>
              <select 
                value={filterLabor} 
                onChange={e => setFilterLabor(e.target.value)}
                className="text-xs border-none bg-transparent focus:ring-0 font-bold text-indigo-600 outline-none"
              >
                <option value="">All Workers</option>
                {labors.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </div>
          </div>
          
          <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold tracking-widest sticky top-0">
                <tr>
                  <th className="px-6 py-4">Settled On</th>
                  <th className="px-6 py-4">Worker</th>
                  <th className="px-6 py-4">Lot/Design</th>
                  <th className="px-6 py-4">Stage</th>
                  <th className="px-6 py-4 text-center">Amount</th>
                  <th className="px-6 py-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {payments
                  .filter(p => !filterLabor || p.laborId === filterLabor)
                  .map(p => {
                    const labor = labors.find(l => l.id === p.laborId);
                    const paidLogs = logs.filter(l => l.paymentId === p.id);
                    
                    return (
                      <React.Fragment key={p.id}>
                        {paidLogs.map((log, idx) => {
                          const lot = lots.find(l => l.id === log.lotId);
                          const stage = lot?.stages.find(s => s.id === log.stageId);
                          return (
                            <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                              {idx === 0 && (
                                <td rowSpan={paidLogs.length} className="px-6 py-4 align-top text-xs text-slate-400 whitespace-nowrap">
                                  {new Date(p.timestamp).toLocaleDateString()} <br/>
                                  {new Date(p.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </td>
                              )}
                              {idx === 0 && (
                                <td rowSpan={paidLogs.length} className="px-6 py-4 align-top">
                                  <span className="font-bold text-slate-800">{labor?.name}</span>
                                </td>
                              )}
                              <td className="px-6 py-4 text-slate-600 font-medium">{lot?.designName || 'N/A'}</td>
                              <td className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-tight">{stage?.name || 'N/A'}</td>
                              <td className="px-6 py-4 text-center font-bold text-slate-700">₹{(log.pieces * log.rate).toFixed(2)}</td>
                              {idx === 0 && (
                                <td rowSpan={paidLogs.length} className="px-6 py-4 text-center align-top">
                                  <div className="flex flex-col items-center gap-1">
                                    <span className="bg-emerald-100 text-emerald-700 text-[10px] px-2 py-0.5 rounded-full font-bold">SUCCESS</span>
                                    <span className="text-[8px] text-slate-300 font-mono select-all">#{p.id.slice(-6)}</span>
                                  </div>
                                </td>
                              )}
                            </tr>
                          );
                        })}
                      </React.Fragment>
                    );
                })}
                {payments.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-20 text-center text-slate-400 italic">No settlement history found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentsView;
