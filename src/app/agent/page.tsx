"use client";
import { useState, useEffect, useRef } from "react";
import { Play, BrainCircuit, ShieldAlert, ShieldCheck, Power, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AgentView() {
  const [ops, setOps] = useState<any[]>([]);
  const opsRef = useRef<any[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [isAutoPilot, setIsAutoPilot] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [telemetry, setTelemetry] = useState<string[]>(["[SYSTEM] Agent Fleet Standing By..."]);

  const logMsg = (msg: string) => setTelemetry(prev => [...prev.slice(-3), msg]);

  useEffect(() => {
    const fetchOps = async () => {
      const res = await fetch('/api/opportunities');
      const data = await res.json();
      if (data.success && JSON.stringify(opsRef.current) !== JSON.stringify(data.opportunities)) {
        setOps(data.opportunities);
        opsRef.current = data.opportunities;
      }
    };
    fetchOps();
    const interval = setInterval(fetchOps, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (isAutoPilot && !isRunning) {
      const ghosted = ops.filter(o => o.state === 'Ghosted');
      if (ghosted.length > 0) {
        logMsg("[AUTO-PILOT] Motion detected in Ghosted pipeline. Engaging fleet.");
        runAgent();
      }
    }
  }, [ops, isAutoPilot, isRunning]);

  const runAgent = async () => {
    setIsRunning(true);
    const ghosted = opsRef.current.filter(o => o.state === 'Ghosted');
    for (const opp of ghosted) {
      setActiveId(opp.id);
      logMsg(`[EVALUATING] Sending ${opp.name} context to Gemini 3.5 Flash...`);
      await fetch("/api/evaluate", { method: "POST", body: JSON.stringify({ opportunity: opp }), headers: { "Content-Type": "application/json" } });
      logMsg(`[SUCCESS] Policy rules evaluated for ${opp.name}.`);
      await new Promise(r => setTimeout(r, 2000));
    }
    setActiveId(null);
    logMsg(isAutoPilot ? "[AUTO-PILOT] Queue clear. Scanning for new leads..." : "[JOB COMPLETE] Returning to sleep mode.");
    setIsRunning(false);
  };

  const approveAction = async (id: string) => {
    logMsg(`[HUMAN IN THE LOOP] Send authorized for ID: ${id}`);
    await fetch('/api/opportunities/approve', { method: 'POST', body: JSON.stringify({ id }) });
  };

  const Column = ({ title, stateFilter, accentColor }: { title: string, stateFilter: string | string[], accentColor: string }) => (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col gap-4 min-h-[500px] shadow-lg shadow-black/20">
      <h3 className={`font-bold text-sm tracking-wider uppercase border-b border-slate-800 pb-3 ${accentColor}`}>{title}</h3>
      <AnimatePresence>
        {ops.filter(o => Array.isArray(stateFilter) ? stateFilter.includes(o.state) : o.state === stateFilter).map(opp => (
          <motion.div layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} key={opp.id} 
            className={`bg-slate-800 p-5 rounded-xl border relative transition-all duration-300 ${activeId === opp.id ? 'border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.3)]' : 'border-slate-700'}`}>
            
            {activeId === opp.id && <div className="absolute inset-0 bg-blue-500/10 rounded-xl animate-pulse pointer-events-none" />}
            <div className="flex justify-between items-center mb-2">
              <span className="font-bold text-slate-100">{opp.name}</span>
              <span className="text-emerald-400 font-mono text-xs bg-emerald-950/50 px-2 py-1 rounded border border-emerald-900/50">${opp.value.toLocaleString()}</span>
            </div>
            
            {opp.agentLog ? (
              <div className="mt-4 pt-4 border-t border-slate-700">
                <div className="flex justify-between items-center mb-3">
                  <span className={`text-[10px] font-bold px-2 py-1 rounded flex items-center gap-1 ${opp.agentLog.policyCheck === "PASS" ? "bg-emerald-950/80 text-emerald-400 border border-emerald-800/50" : "bg-red-950/80 text-red-400 border border-red-800/50"}`}>
                    {opp.agentLog.policyCheck === "PASS" ? <ShieldCheck className="w-3 h-3"/> : <ShieldAlert className="w-3 h-3"/>} POLICY {opp.agentLog.policyCheck}
                  </span>
                  <span className="text-[10px] font-bold text-blue-300 bg-blue-950/80 border border-blue-900/50 px-2 py-1 rounded">SCORE: {opp.agentLog.recoveryPriorityScore}/100</span>
                </div>
                <p className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg border border-slate-700 font-mono leading-relaxed line-clamp-3">{opp.agentLog.draftedMessage || opp.agentLog.reasoning}</p>
                <div className="mt-3 flex items-center gap-2 text-[10px] text-slate-400 uppercase font-bold tracking-widest">
                  <CheckCircle2 className="w-3 h-3" /> {opp.agentLog.action}
                </div>
                {/* THE HUMAN IN THE LOOP BUTTON */}
                {opp.state === 'Requires Approval' && (
                  <button onClick={() => approveAction(opp.id)} className="w-full mt-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 rounded-lg flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-600/30">
                    <ShieldCheck className="w-4 h-4" /> AUTHORIZE SEND
                  </button>
                )}
              </div>
            ) : (
               <div className="mt-3 text-xs text-slate-400 bg-slate-900/50 p-3 rounded-lg border border-slate-800/50 font-mono space-y-2">
                 <div className="flex justify-between"><span>Days Silent:</span> <span className="text-slate-200">{opp.daysSilent}</span></div>
               </div>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 font-sans p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        <div className="flex justify-between items-stretch gap-8">
          <div>
            <h1 className="text-4xl font-black flex items-center gap-3 tracking-tight"><BrainCircuit className="text-blue-500 w-10 h-10" /> Ghosted Runtime</h1>
            <p className="text-slate-400 mt-2 font-medium">Autonomous Opportunity Recovery Pipeline</p>
          </div>
          
          <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-end relative overflow-hidden font-mono text-sm shadow-inner">
            <div className="absolute top-0 left-0 right-0 h-6 bg-gradient-to-b from-slate-900 to-transparent z-10"></div>
            {telemetry.map((msg, idx) => (<motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} key={idx} className={`py-1 ${idx === telemetry.length - 1 ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>{msg}</motion.div>))}
          </div>

          <div className="flex flex-col gap-2 justify-center">
            <button onClick={() => { setIsAutoPilot(!isAutoPilot); logMsg(!isAutoPilot ? "[SYSTEM] AUTO-PILOT ENGAGED." : "[SYSTEM] AUTO-PILOT DISABLED."); }} 
              className={`px-8 py-3 rounded-xl flex items-center justify-center gap-3 font-bold transition-all shadow-lg ${isAutoPilot ? 'bg-red-600 hover:bg-red-500 text-white shadow-red-600/40' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'}`}>
              <Power className="w-4 h-4" /> {isAutoPilot ? "DISABLE AUTO-PILOT" : "ENGAGE AUTO-PILOT"}
            </button>
            <button onClick={runAgent} disabled={isRunning || isAutoPilot} className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-8 py-3 rounded-xl flex items-center justify-center gap-3 font-bold transition-all">
              <Play className="w-4 h-4" /> MANUAL RUN
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-4 gap-6 pt-4 border-t border-slate-800">
          <Column title="1. AI Queue" stateFilter="Ghosted" accentColor="text-blue-400" />
          <Column title="2. Human Approval" stateFilter="Requires Approval" accentColor="text-indigo-400" />
          <Column title="3. Deployed" stateFilter={["Action Taken", "Recovered"]} accentColor="text-emerald-400" />
          <Column title="4. Hold / Abandoned" stateFilter={["Waiting", "Abandoned"]} accentColor="text-slate-500" />
        </div>
      </div>
    </div>
  );
}
