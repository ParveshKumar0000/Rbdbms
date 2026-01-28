
import React, { useState } from 'react';
import { Labor } from '../types';

interface LaborViewProps {
  labors: Labor[];
  setLabors: React.Dispatch<React.SetStateAction<Labor[]>>;
}

const LaborView: React.FC<LaborViewProps> = ({ labors, setLabors }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLabor, setNewLabor] = useState<Partial<Labor>>({
    name: '',
    upiId: '',
    phoneNo: '',
    photo: '',
    barcode: ''
  });

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewLabor(prev => ({ ...prev, photo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const addLabor = () => {
    if (!newLabor.name || !newLabor.upiId || !newLabor.phoneNo) {
      alert("Please fill in all required fields.");
      return;
    }
    const labor: Labor = {
      id: Date.now().toString(),
      name: newLabor.name!,
      upiId: newLabor.upiId!,
      phoneNo: newLabor.phoneNo!,
      photo: newLabor.photo || '',
      barcode: newLabor.barcode || `BC-${Math.random().toString(36).substring(7).toUpperCase()}`
    };
    setLabors(prev => [...prev, labor]);
    setNewLabor({ name: '', upiId: '', phoneNo: '', photo: '', barcode: '' });
    setShowAddForm(false);
  };

  const deleteLabor = (id: string) => {
    if (confirm("Are you sure you want to remove this worker?")) {
      setLabors(prev => prev.filter(l => l.id !== id));
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Labor Management</h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition"
        >
          <i className={`fa-solid ${showAddForm ? 'fa-times' : 'fa-user-plus'}`}></i>
          {showAddForm ? 'Cancel' : 'Register Worker'}
        </button>
      </div>

      {showAddForm && (
        <div className="bg-white p-6 rounded-xl shadow-lg border border-indigo-100 animate-slideDown">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  value={newLabor.name}
                  onChange={e => setNewLabor(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  placeholder="e.g. Ramesh Kumar"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">UPI ID *</label>
                <input
                  type="text"
                  value={newLabor.upiId}
                  onChange={e => setNewLabor(prev => ({ ...prev, upiId: e.target.value }))}
                  className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  placeholder="name@bank / upi-number"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number *</label>
                <input
                  type="tel"
                  value={newLabor.phoneNo}
                  onChange={e => setNewLabor(prev => ({ ...prev, phoneNo: e.target.value }))}
                  className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  placeholder="+91 XXXXX XXXXX"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Worker ID / Barcode (Optional)</label>
                <input
                  type="text"
                  value={newLabor.barcode}
                  onChange={e => setNewLabor(prev => ({ ...prev, barcode: e.target.value }))}
                  className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  placeholder="Auto-generated if left blank"
                />
              </div>
            </div>

            <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-xl p-4 bg-slate-50">
              {newLabor.photo ? (
                <div className="relative group">
                  <img src={newLabor.photo} alt="Preview" className="w-40 h-40 object-cover rounded-full shadow-md border-4 border-white" />
                  <button 
                    onClick={() => setNewLabor(prev => ({...prev, photo: ''}))}
                    className="absolute top-0 right-0 bg-red-500 text-white w-8 h-8 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                  >
                    <i className="fa-solid fa-trash text-xs"></i>
                  </button>
                </div>
              ) : (
                <div className="text-center space-y-2">
                  <div className="w-20 h-20 bg-indigo-100 text-indigo-400 rounded-full flex items-center justify-center mx-auto mb-2">
                    <i className="fa-solid fa-camera text-3xl"></i>
                  </div>
                  <p className="text-sm text-slate-500 font-medium">Worker Photo</p>
                  <label className="cursor-pointer bg-white border border-slate-300 px-4 py-2 rounded-lg text-xs font-semibold hover:bg-slate-50 transition block">
                    Choose Image
                    <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                  </label>
                </div>
              )}
            </div>
          </div>
          <div className="mt-6 flex justify-end">
            <button
              onClick={addLabor}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-2 rounded-lg font-semibold transition shadow-md"
            >
              Confirm Registration
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {labors.map(labor => (
          <div key={labor.id} className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition group">
            <div className="p-4 flex gap-4">
              <div className="flex-shrink-0">
                {labor.photo ? (
                  <img src={labor.photo} alt={labor.name} className="w-20 h-20 rounded-lg object-cover border" />
                ) : (
                  <div className="w-20 h-20 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-400">
                    <i className="fa-solid fa-user text-3xl"></i>
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-lg text-slate-800 truncate">{labor.name}</h3>
                <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
                  <i className="fa-solid fa-wallet text-indigo-400"></i>
                  <span className="truncate">{labor.upiId}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
                  <i className="fa-solid fa-phone text-indigo-400"></i>
                  <span>{labor.phoneNo}</span>
                </div>
              </div>
            </div>
            <div className="bg-slate-50 px-4 py-3 border-t border-slate-100 flex justify-between items-center">
              <div className="flex gap-4">
                <a 
                  href={`tel:${labor.phoneNo}`} 
                  className="text-indigo-600 hover:text-indigo-800 flex items-center gap-1 text-sm font-medium"
                >
                  <i className="fa-solid fa-phone"></i> Call
                </a>
                <button className="text-slate-600 hover:text-indigo-600 flex items-center gap-1 text-sm font-medium">
                  <i className="fa-solid fa-qrcode"></i> Barcode
                </button>
              </div>
              <button 
                onClick={() => deleteLabor(labor.id)}
                className="text-slate-300 group-hover:text-red-500 transition-colors"
              >
                <i className="fa-solid fa-trash-can"></i>
              </button>
            </div>
          </div>
        ))}
        {labors.length === 0 && !showAddForm && (
          <div className="col-span-full py-20 bg-white border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-slate-400">
            <i className="fa-solid fa-users-slash text-5xl mb-4"></i>
            <p className="text-lg font-medium">No workers registered yet</p>
            <button 
              onClick={() => setShowAddForm(true)}
              className="mt-4 text-indigo-600 font-semibold hover:underline"
            >
              Click here to add your first worker
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default LaborView;
