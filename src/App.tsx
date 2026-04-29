/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { AppView, AlarmRecord } from "./types";
import FileUploader from "./components/FileUploader";
import Dashboard from "./components/Dashboard";
import DataTable from "./components/DataTable";
import ExecutiveReport from "./components/ExecutiveReport";
import { 
  LayoutDashboard, 
  Table as TableIcon, 
  FileText, 
  RefreshCcw, 
  Settings,
  ChevronRight
} from "lucide-react";
import { cn } from "./lib/utils";
import { motion, AnimatePresence } from "motion/react";

const STORAGE_KEY = "network_analyzer_tracking";

export default function App() {
  const [data, setData] = useState<AlarmRecord[]>([]);
  const [currentView, setCurrentView] = useState<AppView>(AppView.UPLOAD);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Load tracking data from localStorage
  useEffect(() => {
    if (data.length > 0) {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          const trackingMap = JSON.parse(stored);
          setData(prev => prev.map(item => ({
            ...item,
            ...(trackingMap[item.id] || {})
          })));
        } catch (e) {
          console.error("Failed to load tracking data", e);
        }
      }
    }
  }, [data.length === 0]); // Only on initial load

  const handleDataLoaded = (loadedData: AlarmRecord[]) => {
    // Try to merge with local storage before setting state
    const stored = localStorage.getItem(STORAGE_KEY);
    let trackingMap: Record<string, any> = {};
    if (stored) {
      try { trackingMap = JSON.parse(stored); } catch (e) {}
    }

    const merged = loadedData.map(item => ({
      ...item,
      ...(trackingMap[item.id] || {})
    }));

    setData(merged);
    setCurrentView(AppView.DASHBOARD);
  };

  const updateRecord = (id: string, updates: Partial<AlarmRecord>) => {
    setData(prev => {
      const next = prev.map(item => item.id === id ? { ...item, ...updates } : item);
      
      // Persist tracking info
      const trackingMap: Record<string, any> = {};
      next.forEach(item => {
        if (item.trackingNotes || item.trackingStatus || (item.attachments && item.attachments.length > 0)) {
          trackingMap[item.id] = {
            trackingNotes: item.trackingNotes,
            trackingStatus: item.trackingStatus,
            attachments: item.attachments
          };
        }
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trackingMap));
      
      return next;
    });
  };

  const navItems = [
    { id: AppView.DASHBOARD, label: "Overview", icon: LayoutDashboard },
    { id: AppView.DATA_GRID, label: "Alarm Grid", icon: TableIcon },
    { id: AppView.REPORT, label: "Executive Report", icon: FileText },
  ];

  if (currentView === AppView.UPLOAD) {
    return (
      <main className="min-h-screen">
        <FileUploader onDataLoaded={handleDataLoaded} />
      </main>
    );
  }

  return (
    <div className="flex min-h-screen text-[#E0E0E0] selection:bg-amber-500 selection:text-black">
      {/* Sidebar Navigation */}
      <aside 
        className={cn(
          "bg-[#121212] border-r border-white/10 transition-all duration-300 flex flex-col h-screen sticky top-0 no-print",
          isSidebarOpen ? "w-64" : "w-16"
        )}
      >
        <div className="h-16 flex items-center px-4 border-b border-white/10">
          <div className="w-8 h-8 bg-amber-500 rounded-sm flex items-center justify-center font-bold text-black italic shrink-0">E</div>
          <div className={cn("ml-3 font-medium tracking-tight uppercase whitespace-nowrap overflow-hidden transition-all duration-300", isSidebarOpen ? "opacity-100 w-auto" : "opacity-0 w-0")}>
            EXECUTIVE <span className="text-amber-500">OPS</span>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded transition-all font-medium uppercase text-[10px] tracking-widest",
                currentView === item.id 
                  ? "bg-amber-500 text-black amber-glow" 
                  : "hover:bg-white/5 text-white/60 hover:text-white"
              )}
            >
              <item.icon size={18} />
              <span className={cn("transition-opacity", !isSidebarOpen && "opacity-0 invisible w-0")}>
                {item.label}
              </span>
            </button>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-1">
          <button 
            onClick={() => {
              if (confirm("Clear session data?")) {
                setData([]);
                setCurrentView(AppView.UPLOAD);
              }
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded text-red-500 hover:bg-red-500/10 font-bold uppercase text-[10px] tracking-widest transition-all"
          >
            <RefreshCcw size={18} />
            <span className={cn(!isSidebarOpen && "hidden")}>Reset Session</span>
          </button>
          
          <div className={cn("pt-4 px-3", !isSidebarOpen && "hidden")}>
             <p className="text-[9px] font-mono opacity-20 uppercase">Admin Access</p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden h-screen flex flex-col bg-[#0A0A0A]">
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto h-full">
            {/* Top Info Bar */}
            <header className="flex justify-between items-center mb-8 no-print border-b border-white/5 pb-4">
              <div>
                <h2 className="text-xl font-medium tracking-tight uppercase">
                  {navItems.find(n => n.id === currentView)?.label}
                </h2>
                <p className="text-[10px] font-mono opacity-40 uppercase tracking-[0.2em] mt-1">
                  System Status: Synchronized
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right hidden md:block">
                  <p className="text-[9px] font-mono uppercase opacity-30 leading-none mb-1">Last Update</p>
                  <p className="text-[10px] font-bold opacity-60 leading-none">2023-11-20 14:32</p>
                </div>
                <div className="w-8 h-8 rounded bg-white/5 border border-white/10 flex items-center justify-center">
                  <Settings size={16} className="opacity-40" />
                </div>
              </div>
            </header>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              {currentView === AppView.DASHBOARD && <Dashboard data={data} />}
              {currentView === AppView.DATA_GRID && <DataTable data={data} onUpdateRecord={updateRecord} />}
              {currentView === AppView.REPORT && <ExecutiveReport data={data} />}
            </motion.div>
          </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}
