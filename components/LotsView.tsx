
import React, { useState } from 'react';
import { Lot, Stage } from '../types';

interface LotsViewProps {
  lots: Lot[];
  setLots: React.Dispatch<React.SetStateAction<Lot[]>>;
}

const LotsView: React.FC<LotsViewProps> = ({ lots, setLots }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLot, setNewLot] = useState<Partial<Lot>>({
    designName: '',
    stages: [
      { id: '1', name: 'Shoulder', rate: 0 },
      { id: '2', name: 'Side', rate: 0 }
    ]
  });

  const addStage = () => {
    setNewLot(prev => ({
      ...prev,
      stages: [...(prev.stages || []), { id: Date.now().toString(), name: '', rate: 0 }]
    }));
  };

  const updateStage = (index: number, field: keyof Stage, value: any) => {
    const updatedStages = [...(newLot.stages || [])];
    updatedStages[index] = { ...updatedStages[index], [field]: value };
    setNewLot(prev => ({ ...prev, stages: updatedStages }));
  };

  const removeStage = (index: number) => {
    const updatedStages = (newLot.stages || []).filter((_, i) => i !== index);
    setNewLot(prev => ({ ...prev, stages: updatedStages }));
  };

  const saveLot = () => {
    if (!newLot.designName || (newLot.stages || []).some(s => !s.name || s.rate <= 0)) {
      alert("Please enter design name and ensure all stages have valid names and rates.");
      return;
    }
    const lot: Lot = {
      id: Date.now().toString(),
      designName: newLot.designName!,
      date: new Date().toISOString(),
      stages: newLot.stages!
    };
    setLots(prev => [...prev, lot]);
    setNewLot({ designName: '', stages: [{ id: '1', name: 'Shoulder', rate: 0 }, { id: '2', name: 'Side', rate: 0 }] });
    setShowAddForm(false);
  };

  const deleteLot = (id: string) => {
    if (confirm("Delete this lot configuration?")) {
      setLots(prev => prev.filter(l => l.id !== id));
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Designs & Lot Rates</h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition"
        >
          <i className={`fa-solid ${showAddForm ? 'fa-times' : 'fa-plus'}`}></i>
          {showAddForm ? 'Cancel' : 'New Design'}
        </button>
      </div>

      {showAddForm && (
        <div className="bg-white p-6 rounded-xl shadow-lg border border-indigo-100 animate-slideDown max-w-2xl mx-auto">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Design / T-Shirt Type Name *</label>
              <input
                type="text"
                value={newLot.designName}
                onChange={e => setNewLot(prev => ({ ...prev, designName: e.target.value }))}
                className="w-full p-2 text-lg border-b-2 border-slate-200 focus:border-indigo-500 outline-none transition"
                placeholder="e.g. Round Neck V1, Polo Classic..."
              />
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-slate-700">Stitching Stages & Rates</h3>
                <button onClick={addStage} className="text-indigo-600 hover:text-indigo-800 text-sm font-bold flex items-center gap-1">
                  <i className="fa-solid fa-circle-plus"></i> Add Stage
                </button>
              </div>
              
              <div className="space-y-3">
                {newLot.stages?.map((stage, idx) => (
                  <div key={stage.id} className="flex gap-3 items-center animate-fadeIn">
                    <input
                      type="text"
                      value={stage.name}
                      onChange={e => updateStage(idx, 'name', e.target.value)}
                      className="flex-1 p-2 border border-slate-300 rounded-lg text-sm"
                      placeholder="Stage Name (e.g. Neck)"
                    />
                    <div className="relative w-32">
                      <span className="absolute left-3 top-2 text-slate-400 text-sm">₹</span>
                      <input
                        type="number"
                        value={stage.rate || ''}
                        onChange={e => updateStage(idx, 'rate', parseFloat(e.target.value) || 0)}
                        className="w-full pl-7 pr-2 py-2 border border-slate-300 rounded-lg text-sm"
                        placeholder="Rate"
                      />
                    </div>
                    <button onClick={() => removeStage(idx)} className="text-slate-300 hover:text-red-500 transition">
                      <i className="fa-solid fa-trash"></i>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4">
              <button
                onClick={saveLot}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-bold shadow-md transition"
              >
                Save Design Pattern
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {lots.map(lot => (
          <div key={lot.id} className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 hover:border-indigo-200 transition">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold text-slate-800">{lot.designName}</h3>
                <p className="text-xs text-slate-500 uppercase tracking-widest mt-1">
                  Pattern Defined on {new Date(lot.date).toLocaleDateString()}
                </p>
              </div>
              <button onClick={() => deleteLot(lot.id)} className="text-slate-300 hover:text-red-500 transition">
                <i className="fa-solid fa-xmark text-xl"></i>
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              {lot.stages.map(stage => (
                <div key={stage.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-sm font-medium text-slate-700">{stage.name}</span>
                  <span className="text-sm font-bold text-indigo-600">₹{stage.rate.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
        {lots.length === 0 && !showAddForm && (
          <div className="col-span-full py-20 bg-white border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-slate-400">
            <i className="fa-solid fa-layer-group text-5xl mb-4"></i>
            <p className="text-lg font-medium">No design patterns defined</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LotsView;
