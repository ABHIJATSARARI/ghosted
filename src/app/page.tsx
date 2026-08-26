"use client";

import { useState } from "react";
import { Play, BrainCircuit, ShieldAlert, ShieldCheck, Activity, Target, Database, CloudLightning, LineChart, Briefcase, Server, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type Opportunity = {
  id: string;
  name: string;
  value: number;
  daysSilent: number;
  previousFollowUps: number;
  lastMessageContext: string;
  state: "Ghosted" | "Agent Analyzing" | "Action Taken" | "Waiting" | "Abandoned";
  agentLog?: { policyCheck: string; recoveryPriorityScore: number; reasoning: string; action: string; draftedMessage: string | null };
};

const initialOpportunities: Opportunity[] = [
  { id: "1", name: "Stark Industries", value: 120000, daysSilent: 14, previousFollowUps: 1, lastMessageContext: "Budget concerns.", state: "Ghosted" },
  { id: "2", name: "Wayne Ent", value: 30000, daysSilent: 2, previousFollowUps: 0, lastMessageContext: "Sent over the proposal.", state: "Ghosted" },
  { id: "3", name: "LexCorp", value: 85000, daysSilent: 22, previousFollowUps: 3, lastMessageContext: "Ghosted after technical review.", state: "Ghosted" },
];

export default function AppEcosystem() {
  const [activeTab, setActiveTab] = useState<"CRM" | "AGENT">("CRM");
  const [opportunities, setOpportunities] = useState<Opportunity[]>(initialOpportunities);
  const [isRunning, setIsRunning] = useState(false);
  const [activeLog, setActiveLog] = useState<Opportunity["agentLog"] | null>(null);

  const simulateCloudFunction = () => {
    setActiveTab("AGENT");
    setTimeout(() => {
      runAgent();
    }, 1000);
  };

  const runAgent = async () => {
    setIsRunning(true);
    for (let i = 0; i < opportunities.length; i++) {
      const opp = opportunities[i];
      setOpportunities(prev => prev.map(o => o.id === opp.id ? { ...o, state: "Agent Analyzing" } : o));
      
      try {
        const res = await fetch("/api/evaluate", {
          method: "POST",
          body: JSON.stringify({ opportunity: opp }),
          headers: { "Content-Type": "application/json" }
        });
        const data = await res.json();
        
        if (data.success && data.decision) {
          let newState: Opportunity["state"] = "Action Taken";
          if (data.decision.action === "WAIT") newState = "Waiting";
          if (data.decision.action === "STOP_CONTACTING") newState = "Abandoned";
          
          setActiveLog(data.decision);
          setOpportunities(prev => prev.map(o => o.id === opp.id ? { ...o, state: newState, agentLog: data.decision } : o));
        }
      } catch (err) { console.error(err); }
      await new Promise(r => setTimeout(r, 2500)); 
    }
    setIsRunning(false);
  };

  const KanbanColumn = ({ title, stateFilter }: { title: string, stateFilter: Opportunity["state"] }) => (
    <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 flex flex-col gap-4 min-h-[400px]">
      <div className="flex justify-between items-center pb-2 border-b border-slate-800/50">
        <h3 className="font-semibold text-slate-300">{title}</h3>
      </div>
      <AnimatePresence>
        {opportunities.filter(o => o.state === stateFilter).map(opp => (
          <motion.div layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} key={opp.id} className="bg-slate-800 p-4 rounded-lg border border-slate-700 shadow-lg relative overflow-hidden">
            {opp.state === "Agent Analyzing" && <div className="absolute inset-0 bg-blue-500/10 animate-pulse border-2 border-blue-500/50 rounded-lg pointer-events-none" />}
            <div className="flex justify-between items-start mb-2">
              <span className="font-medium text-slate-100">{opp.name}</span>
              <span className="text-emerald-400 font-mono text-sm">${opp.value.toLocaleString()}</span>
            </div>
            {opp.agentLog ? (
              <div className="mt-4 pt-3 border-t border-slate-700/50">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1 text-xs">
                    {opp.agentLog.policyCheck === "PASS" ? <ShieldCheck className="w-3 h-3 text-emerald-400"/> : <ShieldAlert className="w-3 h-3 text-red-400"/>}
                    <span className={opp.agentLog.policyCheck === "PASS" ? "text-emerald-400" : "text-red-400"}>{opp.agentLog.policyCheck}</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-blue-400 bg-blue-900/30 px-2 rounded">
                    <Activity className="w-3 h-3" /> Score: {opp.agentLog.recoveryPriorityScore}
                  </div>
                </div>
                <p className="text-xs text-slate-400 truncate bg-slate-900/50 p-2 rounded border border-slate-700">{opp.agentLog.action}</p>
              </div>
            ) : (
               <div className="text-xs text-slate-400 space-y-1">
                 <p>Days Silent: <span className="text-slate-300">{opp.daysSilent}</span></p>
                 <p>Prev Follow-ups: <span className="text-slate-300">{opp.previousFollowUps}/3</span></p>
               </div>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 font-sans flex flex-col">
      {/* Ecosystem Top Nav */}
      <div className="border-b border-slate-800 bg-slate-900 p-4 flex gap-8 px-8 items-center">
        <div className="flex gap-4">
          <button onClick={() => setActiveTab("CRM")} className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${activeTab === "CRM" ? "bg-slate-800 text-white border border-slate-700" : "text-slate-400 hover:text-slate-200"}`}>
            <Database className="w-4 h-4" /> Legacy CRM
          </button>
          <button onClick={() => setActiveTab("AGENT")} className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${activeTab === "AGENT" ? "bg-blue-900/40 text-blue-400 border border-blue-800/50" : "text-slate-400 hover:text-slate-200"}`}>
            <Server className="w-4 h-4" /> GCP Agent Runtime
          </button>
        </div>
        <div className="ml-auto text-xs font-mono text-slate-500 flex gap-4">
          <span>REGION: us-central1</span>
          <span>MODEL: gemini-3.5-flash</span>
        </div>
      </div>

      <div className="p-8 max-w-7xl mx-auto w-full flex-1">
        {activeTab === "CRM" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold flex items-center gap-3"><Briefcase className="w-8 h-8 text-slate-400" /> Salesforce / HubSpot Clone</h1>
                <p className="text-slate-400 mt-2 text-lg">Sales Pipeline Dashboard</p>
              </div>
              <button onClick={simulateCloudFunction} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-lg font-medium transition-all shadow-[0_0_15px_rgba(79,70,229,0.5)]">
                <CloudLightning className="w-5 h-5" /> Trigger Nightly Cloud Function
              </button>
            </div>
            
            <div className="grid grid-cols-3 gap-6">
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
                <h3 className="text-slate-400 text-sm font-medium">Active Pipeline Value</h3>
                <p className="text-3xl font-bold mt-2 text-slate-200">$3,450,000</p>
              </div>
              <div className="bg-slate-900 border border-red-900/50 p-6 rounded-xl">
                <h3 className="text-slate-400 text-sm font-medium flex items-center gap-2"><ShieldAlert className="w-4 h-4 text-red-400"/> At Risk (Ghosted)</h3>
                <p className="text-3xl font-bold mt-2 text-red-400">$235,000</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
                <h3 className="text-slate-400 text-sm font-medium">Conversion Rate</h3>
                <p className="text-3xl font-bold mt-2 text-slate-200">12.4%</p>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-800 text-slate-400 text-sm">
                  <tr><th className="p-4 font-medium">Client</th><th className="p-4 font-medium">Value</th><th className="p-4 font-medium">Status</th><th className="p-4 font-medium">Last Contact</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {initialOpportunities.map(opp => (
                    <tr key={opp.id} className="text-slate-300">
                      <td className="p-4 font-medium">{opp.name}</td>
                      <td className="p-4 font-mono text-emerald-400">${opp.value.toLocaleString()}</td>
                      <td className="p-4"><span className="bg-red-900/30 text-red-400 px-2 py-1 rounded text-xs">{opp.state}</span></td>
                      <td className="p-4 text-sm">{opp.daysSilent} days ago</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {activeTab === "AGENT" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            <div className="flex justify-between items-end border-b border-slate-800 pb-6">
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent flex items-center gap-3">
                  <Target className="w-10 h-10 text-blue-400" /> Ghosted
                </h1>
                <p className="text-slate-400 mt-2 text-lg">Autonomous Opportunity Recovery Pipeline</p>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-6">
              <KanbanColumn title="Ghosted (At Risk)" stateFilter="Ghosted" />
              <KanbanColumn title="Agent Reasoning" stateFilter="Agent Analyzing" />
              <KanbanColumn title="Action Taken" stateFilter="Action Taken" />
              <KanbanColumn title="Waiting / Abandoned" stateFilter={o => o === "Waiting" || o === "Abandoned" ? o : null as any} />
            </div>

            {activeLog && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-slate-900 border border-slate-700 rounded-xl p-6 shadow-2xl mt-8">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold">Live Agent Telemetry</h2>
                  <div className="flex gap-4">
                    <span className={`px-3 py-1 rounded text-sm font-mono ${activeLog.policyCheck === 'PASS' ? 'bg-emerald-900/30 text-emerald-400' : 'bg-red-900/30 text-red-400'}`}>Policy: {activeLog.policyCheck}</span>
                    <span className="bg-blue-900/30 text-blue-400 px-3 py-1 rounded text-sm font-mono">Score: {activeLog.recoveryPriorityScore}/100</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-sm text-slate-500 uppercase tracking-wider font-semibold mb-2">Next-Best-Action Engine</h3>
                    <p className="text-slate-300 leading-relaxed bg-slate-950 p-4 rounded-lg border border-slate-800">{activeLog.reasoning}</p>
                    <div className="mt-4 flex items-center gap-3">
                      <h3 className="text-sm text-slate-500 uppercase tracking-wider font-semibold">Action:</h3>
                      <span className="font-mono bg-slate-800 text-slate-300 px-3 py-1 rounded border border-slate-700">{activeLog.action}</span>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-sm text-slate-500 uppercase tracking-wider font-semibold mb-2">Generated Artifact</h3>
                    <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-sm text-emerald-300 font-mono whitespace-pre-wrap h-full border-l-4 border-l-emerald-500">
                      {activeLog.draftedMessage || "No message drafted based on current policy."}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
