/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Activity, 
  Play, 
  Square, 
  Music, 
  Layers, 
  Settings, 
  Terminal, 
  Cpu, 
  Zap,
  ChevronRight,
  Download,
  ExternalLink
} from 'lucide-react';

// --- Design Tokens (from Design System Document) ---
const COLORS = {
  surface: '#050212',
  surfaceContainer: '#0d0b21',
  primary: '#4df9ff',
  secondary: '#ff00e5',
  tertiary: '#7000ff',
  text: '#d1d1e0',
};

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [logs, setLogs] = useState<string[]>(['[System] Initializing Algorithmic Pulse...', '[MCP] Server listening on SSE /sse']);
  const [isPlaying, setIsPlaying] = useState(false);
  const [bridgeStatus, setBridgeStatus] = useState<'Online' | 'Offline' | 'Checking'>('Checking');

  const addLog = (msg: string) => {
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`].slice(-10));
  };

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const res = await fetch('/api/health');
        if (res.ok) {
          setBridgeStatus('Online');
        } else {
          setBridgeStatus('Offline');
        }
      } catch (e) {
        setBridgeStatus('Offline');
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#050212] text-[#d1d1e0] font-sans selection:bg-[#4df9ff]/30">
      {/* Background Atmosphere */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#7000ff]/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#ff00e5]/5 blur-[150px] rounded-full" />
        <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-[#4df9ff]/5 blur-[100px] rounded-full" />
        <div className="absolute inset-0 opacity-[0.02] pointer-events-none" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/stardust.png")' }} />
      </div>

      {/* Navigation Rail */}
      <nav className="fixed left-0 top-0 bottom-0 w-20 bg-[#0d0b21]/80 backdrop-blur-xl border-r border-white/5 flex flex-col items-center py-8 z-50">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#4df9ff] to-[#ff00e5] flex items-center justify-center mb-12 shadow-[0_0_20px_rgba(77,249,255,0.3)]">
          <Activity className="text-[#050212] w-6 h-6" />
        </div>
        
        <div className="flex flex-col gap-8">
          <NavIcon icon={<Layers />} active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} label="Nodes" />
          <NavIcon icon={<Terminal />} active={activeTab === 'console'} onClick={() => setActiveTab('console')} label="Logs" />
          <NavIcon icon={<Settings />} active={activeTab === 'config'} onClick={() => setActiveTab('config')} label="Setup" />
        </div>

        <div className="mt-auto">
          <div className="w-2 h-2 rounded-full bg-[#4df9ff] animate-pulse shadow-[0_0_10px_#4df9ff]" />
        </div>
      </nav>

      {/* Main Content */}
      <main className="pl-20 pt-8 pr-8 pb-8 min-h-screen relative z-10">
        <header className="max-w-7xl mx-auto mb-12 flex justify-between items-end">
          <div>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-6xl font-display font-medium tracking-tighter bg-gradient-to-r from-[#4df9ff] via-[#ff00e5] to-[#7000ff] bg-clip-text text-transparent mb-2"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              ABLETON MCP BRIDGE
            </motion.h1>
            <p className="text-[#d1d1e0]/60 font-mono text-sm tracking-widest uppercase">The Algorithmic Pulse v1.0.0</p>
          </div>
          
          <div className="flex gap-4">
            <button className="px-6 py-2 rounded-full border border-white/10 hover:bg-white/5 transition-all flex items-center gap-2 text-sm font-medium">
              <Download className="w-4 h-4" /> Export Script
            </button>
            <button 
              onClick={() => setIsPlaying(!isPlaying)}
              className={`px-8 py-2 rounded-full font-bold text-[#050212] transition-all flex items-center gap-2 shadow-lg ${isPlaying ? 'bg-[#ff00e5] shadow-[#ff00e5]/20' : 'bg-[#4df9ff] shadow-[#4df9ff]/20'}`}
            >
              {isPlaying ? <Square className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
              {isPlaying ? 'STOP ENGINE' : 'START ENGINE'}
            </button>
          </div>
        </header>

        <div className="max-w-7xl mx-auto grid grid-cols-12 gap-6">
          {/* Status Card */}
          <ModuleCard title="System Status" className="col-span-4" icon={<Cpu className="text-[#4df9ff]" />}>
            <div className="space-y-4">
              <StatusItem label="MCP Server" value={bridgeStatus} color={bridgeStatus === 'Online' ? '#4df9ff' : bridgeStatus === 'Checking' ? '#7000ff' : '#ff00e5'} />
              <StatusItem label="TCP Bridge" value="Awaiting Localhost" color="#ff00e5" />
              <StatusItem label="LOM Thread" value="Synchronized" color="#4df9ff" />
              <div className="pt-4 border-t border-white/5">
                <div className="flex justify-between text-xs mb-2">
                  <span className="opacity-50">BUFFER LOAD</span>
                  <span className="text-[#4df9ff]">12%</span>
                </div>
                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-[#4df9ff]" 
                    initial={{ width: 0 }}
                    animate={{ width: '12%' }}
                  />
                </div>
              </div>
            </div>
          </ModuleCard>

          {/* Tools Card */}
          <ModuleCard title="Active Tools" className="col-span-8" icon={<Zap className="text-[#ff00e5]" />}>
            <div className="grid grid-cols-2 gap-4">
              <ToolItem name="set_tempo" desc="Global BPM control" />
              <ToolItem name="fire_clip" desc="Session view trigger" />
              <ToolItem name="create_midi_clip" desc="Algorithmic generation" />
              <ToolItem name="set_parameter_value" desc="Device LOM manipulation" />
              <ToolItem name="get_device_parameters" desc="Dynamic discovery" />
              <ToolItem name="set_track_volume" desc="Mixer fader control" />
            </div>
          </ModuleCard>

          {/* Console Card */}
          <ModuleCard title="Live Console" className="col-span-12" icon={<Terminal className="text-[#7000ff]" />}>
            <div className="bg-[#050212] rounded-xl p-4 font-mono text-xs h-48 overflow-y-auto border border-white/5 custom-scrollbar">
              {logs.map((log, i) => (
                <div key={i} className="mb-1">
                  <span className="text-[#7000ff] mr-2">❯</span>
                  <span className={log.includes('Error') ? 'text-red-400' : 'text-[#d1d1e0]/80'}>{log}</span>
                </div>
              ))}
              <div className="animate-pulse inline-block w-2 h-4 bg-[#4df9ff]/50 ml-1" />
            </div>
          </ModuleCard>

          {/* Setup Guide */}
          <div className="col-span-12 mt-8">
            <h2 className="text-2xl font-display mb-6 flex items-center gap-3">
              <Settings className="text-[#4df9ff]" /> Deployment Instructions
            </h2>
            <div className="grid grid-cols-3 gap-6">
              <StepCard 
                number="01" 
                title="Install Bridge" 
                desc="Copy the Python files to your Ableton User Library under Remote Scripts." 
              />
              <StepCard 
                number="02" 
                title="Enable Control Surface" 
                desc="In Live Preferences, select 'AbletonMCPBridge' from the Control Surface list." 
              />
              <StepCard 
                number="03" 
                title="Connect Claude" 
                desc="Point your MCP client to the SSE endpoint or run the server locally via stdio." 
              />
            </div>
          </div>
        </div>
      </main>

      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono&display=swap');
        
        .font-display { font-family: 'Space Grotesk', sans-serif; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
        
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.1); border-radius: 10px; }
      `}} />
    </div>
  );
}

function NavIcon({ icon, active, onClick, label }: { icon: React.ReactNode, active: boolean, onClick: () => void, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`group relative flex flex-col items-center gap-1 transition-all ${active ? 'text-[#4df9ff]' : 'text-[#d1d1e0]/40 hover:text-[#d1d1e0]'}`}
    >
      <div className={`p-3 rounded-xl transition-all ${active ? 'bg-[#4df9ff]/10 shadow-[0_0_15px_rgba(77,249,255,0.1)]' : 'group-hover:bg-white/5'}`}>
        {React.cloneElement(icon as React.ReactElement, { size: 20 })}
      </div>
      <span className="text-[10px] font-mono uppercase tracking-tighter opacity-0 group-hover:opacity-100 transition-opacity">{label}</span>
      {active && <motion.div layoutId="nav-active" className="absolute -right-10 w-1 h-8 bg-[#4df9ff] rounded-l-full shadow-[0_0_10px_#4df9ff]" />}
    </button>
  );
}

function ModuleCard({ title, children, className = "", icon }: { title: string, children: React.ReactNode, className?: string, icon?: React.ReactNode }) {
  return (
    <div className={`bg-[#0d0b21]/40 backdrop-blur-md border border-white/5 rounded-3xl p-6 relative overflow-hidden group ${className}`}>
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#4df9ff]/5 to-transparent blur-3xl pointer-events-none" />
      <div className="flex items-center gap-3 mb-6">
        {icon}
        <h3 className="font-display font-semibold text-lg tracking-tight">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function StatusItem({ label, value, color }: { label: string, value: string, color: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-xs font-mono opacity-50 uppercase tracking-wider">{label}</span>
      <div className="flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}` }} />
        <span className="text-sm font-medium" style={{ color }}>{value}</span>
      </div>
    </div>
  );
}

function ToolItem({ name, desc }: { name: string, desc: string }) {
  return (
    <div className="p-4 rounded-2xl bg-[#050212]/50 border border-white/5 hover:border-[#4df9ff]/30 transition-all group cursor-pointer">
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm font-mono text-[#4df9ff]">{name}</span>
        <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-all text-[#4df9ff]" />
      </div>
      <p className="text-[10px] opacity-40 uppercase tracking-widest">{desc}</p>
    </div>
  );
}

function StepCard({ number, title, desc }: { number: string, title: string, desc: string }) {
  return (
    <div className="p-6 rounded-3xl bg-[#0d0b21]/60 border border-white/5 relative group hover:bg-[#0d0b21] transition-all">
      <span className="absolute top-4 right-6 text-4xl font-display font-bold opacity-5 group-hover:opacity-10 transition-all">{number}</span>
      <h4 className="font-display font-semibold mb-2 text-[#4df9ff]">{title}</h4>
      <p className="text-sm opacity-60 leading-relaxed">{desc}</p>
    </div>
  );
}
