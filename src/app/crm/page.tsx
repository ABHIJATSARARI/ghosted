"use client";
import { useState, useEffect, useRef } from "react";
import { Plus, Database, Wand2, DollarSign, Activity, AlertCircle, FastForward, MessageCircleReply, Trash2 } from "lucide-react";

export default function CRMView() {
  const [ops, setOps] = useState<any[]>([]);
  const opsRef = useRef<any[]>([]);
  const [formData, setFormData] = useState({ name: "", value: "", daysSilent: "", previousFollowUps: "", lastMessageContext: "" });

  useEffect(() => {
    const fetchOps = async () => {
      try {
        const res = await fetch('/api/opportunities');
        const data = await res.json();
        if (data.success && JSON.stringify(opsRef.current) !== JSON.stringify(data.opportunities)) {
          setOps(data.opportunities);
          opsRef.current = data.opportunities;
        }
      } catch (err) {}
    };
    fetchOps();
    const interval = setInterval(fetchOps, 2000);
    return () => clearInterval(interval);
  }, []);

  const addLead = async (e: any) => {
    e.preventDefault();
    await fetch('/api/opportunities', { method: 'POST', body: JSON.stringify({ name: formData.name, value: Number(formData.value), daysSilent: Number(formData.daysSilent), previousFollowUps: Number(formData.previousFollowUps), lastMessageContext: formData.lastMessageContext }) });
    setFormData({ name: "", value: "", daysSilent: "", previousFollowUps: "", lastMessageContext: "" });
  };

  const seedData = async () => await fetch('/api/opportunities/seed', { method: 'POST' });
  const timeTravel = async () => await fetch('/api/opportunities/time-travel', { method: 'POST' });
  const simulateReply = async (id: string) => await fetch('/api/opportunities/reply', { method: 'POST', body: JSON.stringify({ id }) });
  const clearDatabase = async () => await fetch('/api/opportunities/clear', { method: 'POST' });

  const totalValue = ops.reduce((acc, o) => acc + (Number(o.value) || 0), 0);
  const atRisk = ops.filter(o => o.state === 'Ghosted').reduce((acc, o) => acc + (Number(o.value) || 0), 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">AcmeSales OS</h1>
            <p className="text-slate-500 font-medium mt-1">Enterprise Pipeline Management</p>
          </div>
          <div className="flex gap-4">
            <button onClick={clearDatabase} className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-700 px-4 py-2 rounded-lg text-sm font-semibold transition-colors border border-red-200">
              <Trash2 className="w-4 h-4" /> Wipe Database
            </button>
            <button onClick={timeTravel} className="flex items-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-4 py-2 rounded-lg text-sm font-semibold transition-colors border border-indigo-200">
              <FastForward className="w-4 h-4" /> Fast Forward 5 Days
            </button>
            <button onClick={seedData} className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 py-2 rounded-lg text-sm font-semibold transition-colors border border-slate-300">
              <Wand2 className="w-4 h-4" /> Load Test Scenarios
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex items-center gap-4">
            <div className="p-4 bg-blue-100 rounded-xl text-blue-600"><DollarSign className="w-8 h-8" /></div>
            <div>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Total Pipeline</p>
              <p className="text-3xl font-black text-slate-800">${totalValue.toLocaleString()}</p>
            </div>
          </div>
          <div className="bg-white border border-red-200 p-6 rounded-2xl shadow-sm flex items-center gap-4">
            <div className="p-4 bg-red-100 rounded-xl text-red-600"><AlertCircle className="w-8 h-8" /></div>
            <div>
              <p className="text-sm font-bold text-red-400 uppercase tracking-wider">Ghosted / At Risk</p>
              <p className="text-3xl font-black text-red-600">${atRisk.toLocaleString()}</p>
            </div>
          </div>
          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex items-center gap-4">
            <div className="p-4 bg-emerald-100 rounded-xl text-emerald-600"><Activity className="w-8 h-8" /></div>
            <div>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Active Agents</p>
              <p className="text-3xl font-black text-slate-800">1 <span className="text-sm text-emerald-500 font-medium">Online</span></p>
            </div>
          </div>
        </div>

        <div className="flex gap-8">
          <div className="w-1/3 bg-white p-6 rounded-2xl shadow-sm border border-slate-200 h-fit">
            <h2 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-800"><Plus className="text-blue-600" /> New Opportunity</h2>
            <form onSubmit={addLead} className="space-y-4">
              <div><label className="text-xs font-bold text-slate-500 uppercase">Company Name</label><input required className="w-full mt-1 p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-xs font-bold text-slate-500 uppercase">Value ($)</label><input required type="number" className="w-full mt-1 p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={formData.value} onChange={e => setFormData({...formData, value: e.target.value})} /></div>
                <div><label className="text-xs font-bold text-slate-500 uppercase">Days Silent</label><input required type="number" className="w-full mt-1 p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={formData.daysSilent} onChange={e => setFormData({...formData, daysSilent: e.target.value})} /></div>
              </div>
              <div><label className="text-xs font-bold text-slate-500 uppercase">Previous Follow-ups (0-5)</label><input required type="number" className="w-full mt-1 p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={formData.previousFollowUps} onChange={e => setFormData({...formData, previousFollowUps: e.target.value})} /></div>
              <div><label className="text-xs font-bold text-slate-500 uppercase">Last Message Context</label><textarea required className="w-full mt-1 p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none h-24 resize-none" value={formData.lastMessageContext} onChange={e => setFormData({...formData, lastMessageContext: e.target.value})} /></div>
              <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 mt-4">Save to Pipeline</button>
            </form>
          </div>

          <div className="w-2/3 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-800"><Database className="text-blue-600"/> Live Database Feed</h2>
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full text-left border-collapse">
                <thead><tr className="bg-slate-50 border-b border-slate-200"><th className="p-4 text-xs font-bold text-slate-500 uppercase">Company</th><th className="p-4 text-xs font-bold text-slate-500 uppercase">Status</th><th className="p-4 text-xs font-bold text-slate-500 uppercase">Action</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {ops.map(o => (
                    <tr key={o.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 font-semibold text-slate-800">{o.name} <span className="block text-xs font-mono text-slate-400 font-medium">Silent: {o.daysSilent} days</span></td>
                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide ${o.state === 'Ghosted' ? 'bg-red-100 text-red-700' : o.state === 'Abandoned' ? 'bg-slate-200 text-slate-700' : 'bg-emerald-100 text-emerald-700'}`}>
                          {o.state}
                        </span>
                      </td>
                      <td className="p-4">
                        {o.state === 'Action Taken' && (
                          <button onClick={() => simulateReply(o.id)} className="flex items-center gap-1 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-lg transition-colors border border-blue-200">
                            <MessageCircleReply className="w-3 h-3" /> SIMULATE REPLY
                          </button>
                        )}
                        {o.state === 'Recovered' && <span className="text-xs font-bold text-emerald-600">🎉 RECOVERED</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
