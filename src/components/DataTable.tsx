/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from "react";
import { AlarmRecord, FilterState } from "../types";
import { Search, Filter, ChevronRight, ChevronDown, Download, StickyNote, Paperclip, MoreVertical, FileText } from "lucide-react";
import { cn } from "../lib/utils";
import { motion, AnimatePresence } from "motion/react";

interface DataTableProps {
  data: AlarmRecord[];
  onUpdateRecord: (id: string, updates: Partial<AlarmRecord>) => void;
}

const COLUMNS = [
  "Alarm Name", "Site Name", "Site ID", "Vendor", "Domain", "Alarm Source", 
  "Duration(hh:mm:ss)", "First Occurred On", "Cleared On", "Ticket ID", 
  "Status", // Custom status
];

export default function DataTable({ data, onUpdateRecord }: DataTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState<FilterState>({});
  const [showFilters, setShowFilters] = useState(false);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);

  // Dynamic filter options extraction
  const filterOptions = useMemo(() => {
    const options: Record<string, string[]> = {};
    const keys = ["Vendor", "Domain", "Alarm Name", "Site Status", "Clearance Status"];
    
    keys.forEach(key => {
      const uniqueValues = Array.from(new Set(data.map(item => item[key as keyof AlarmRecord] as string))).filter(Boolean);
      options[key] = uniqueValues.sort();
    });
    return options;
  }, [data]);

  const filteredData = useMemo(() => {
    return data.filter(item => {
      // Global search
      const matchesSearch = Object.values(item).some(val => 
        String(val).toLowerCase().includes(searchTerm.toLowerCase())
      );

      // Keyed filters
      const matchesFilters = Object.entries(filters).every(([key, value]) => {
        if (!value) return true;
        return item[key as keyof AlarmRecord] === value;
      });

      return matchesSearch && matchesFilters;
    });
  }, [data, searchTerm, filters]);

  const selectedRecord = useMemo(() => 
    data.find(r => r.id === selectedTicketId),
    [data, selectedTicketId]
  );

  return (
    <div className="flex gap-6 h-[calc(100vh-140px)] overflow-hidden">
      {/* Table Side */}
      <div className={cn(
        "bg-[#121212] border border-white/5 rounded flex flex-col transition-all duration-500 overflow-hidden",
        selectedRecord ? "w-2/3" : "w-full"
      )}>
        {/* Toolbar */}
        <div className="h-14 border-b border-white/5 flex items-center justify-between px-4 bg-[#1A1A1A] gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={14} />
            <input 
              type="text" 
              placeholder="Filter data stream..."
              className="w-full pl-9 pr-4 py-1.5 bg-[#252525] border border-white/10 rounded text-xs text-white/80 focus:border-amber-500/50 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded text-[10px] uppercase font-bold tracking-widest transition-all border",
                showFilters 
                  ? "bg-amber-500 text-black border-transparent" 
                  : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10"
              )}
            >
              <Filter size={12} /> Parameters
            </button>
            <button className="flex items-center gap-2 px-3 py-1.5 rounded text-[10px] uppercase font-bold tracking-widest bg-white/5 border border-white/10 text-white/60 hover:bg-white/10">
              <Download size={12} /> Sync
            </button>
          </div>
        </div>

        {/* Column Filters Bar */}
        <AnimatePresence>
          {showFilters && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-[#1A1A1A] border-b border-white/5 px-4 overflow-hidden"
            >
              <div className="py-4 grid grid-cols-2 lg:grid-cols-4 gap-4">
                {(Object.entries(filterOptions) as [string, string[]][]).map(([key, options]) => (
                  <div key={key}>
                    <label className="text-[9px] font-mono uppercase text-white/30 block mb-1 tracking-widest">{key}</label>
                    <select 
                      className="w-full bg-[#252525] border border-white/10 p-1.5 rounded text-[10px] text-white/80 outline-none focus:border-amber-500/50"
                      value={filters[key] || ""}
                      onChange={(e) => setFilters(f => ({ ...f, [key]: e.target.value }))}
                    >
                      <option value="">All {key}s</option>
                      {options.map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Grid */}
        <div className="flex-1 overflow-auto no-scrollbar">
          <table className="w-full border-collapse text-left text-[11px]">
            <thead className="sticky top-0 bg-[#1A1A1A] z-10 shadow-sm border-b border-white/10">
              <tr className="text-white/40 uppercase tracking-tighter">
                <th className="p-3 w-8">#</th>
                {COLUMNS.map(col => (
                  <th key={col} className="p-3 font-medium truncate max-w-[150px]">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-white/80">
              {filteredData.map((row, idx) => (
                <tr 
                  key={row.id} 
                  onClick={() => setSelectedTicketId(row.id === selectedTicketId ? null : row.id)}
                  className={cn(
                    "border-b border-white/5 transition-all cursor-pointer group",
                    selectedTicketId === row.id 
                      ? "bg-amber-500/5 border-amber-500/20" 
                      : "hover:bg-white/[0.02]"
                  )}
                >
                  <td className="p-3 opacity-30 font-mono text-[10px]">{idx + 1}</td>
                  <td className="p-3 font-medium truncate max-w-[200px]">{row["Alarm Name"]}</td>
                  <td className="p-3 opacity-60 truncate max-w-[150px]">{row["Site Name"]}</td>
                  <td className="p-3 opacity-40 font-mono text-[10px]">{row["Site ID"]}</td>
                  <td className="p-3 opacity-60">{row["Vendor"]}</td>
                  <td className="p-3 opacity-40">{row["Domain"]}</td>
                  <td className="p-3 opacity-60 truncate max-w-[150px]">{row["Alarm Source"]}</td>
                  <td className="p-3 font-mono text-amber-500">{row["Duration(hh:mm:ss)"]}</td>
                  <td className="p-3 opacity-50 truncate max-w-[100px]">{row["First Occurred On"]}</td>
                  <td className="p-3 opacity-50 truncate max-w-[100px]">{row["Cleared On"] || "-"}</td>
                  <td className="p-3 font-mono text-amber-500/80">{row["Ticket ID"]}</td>
                  <td className="p-3">
                    <span className={cn(
                      "px-2 py-0.5 rounded text-[9px] font-bold uppercase border",
                      row.trackingStatus === "Critical" ? "bg-red-500/10 text-red-400 border-red-500/20" :
                      row.trackingStatus === "Closed" ? "bg-green-500/10 text-green-400 border-green-500/20" :
                      row.trackingStatus === "In Progress" ? "bg-blue-500/10 text-blue-400 border-blue-500/20" :
                      "bg-white/5 text-white/40 border-white/10"
                    )}>
                      {row.trackingStatus || "New"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Panel */}
      <AnimatePresence>
        {selectedRecord && (
          <motion.div 
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 100, opacity: 0 }}
            className="w-1/3 bg-[#161616] border border-white/10 rounded flex flex-col shadow-2xl overflow-y-auto p-6"
          >
            <div className="flex justify-between items-start mb-8">
              <div>
                <h2 className="text-lg font-medium tracking-tight text-white">{selectedRecord["Alarm Name"]}</h2>
                <p className="font-mono text-[10px] text-amber-500 uppercase tracking-widest mt-1">
                  ID: {selectedRecord["Ticket ID"] || selectedRecord.id}
                </p>
              </div>
              <button 
                onClick={() => setSelectedTicketId(null)} 
                className="p-1.5 hover:bg-white/5 rounded transition-colors text-white/40 hover:text-white"
              >
                <ChevronRight size={20} />
              </button>
            </div>

            <div className="space-y-8">
              <section>
                <p className="text-[10px] text-white/20 uppercase tracking-[0.2em] font-bold mb-4">Operational Status</p>
                <div className="flex flex-wrap gap-1.5">
                  {["Open", "In Progress", "Critical", "Closed"].map((status) => (
                    <button
                      key={status}
                      onClick={() => onUpdateRecord(selectedRecord.id, { trackingStatus: status as any })}
                      className={cn(
                        "px-3 py-1 rounded text-[10px] font-bold uppercase transition-all border",
                        selectedRecord.trackingStatus === status 
                          ? "bg-amber-500 text-black border-transparent" 
                          : "bg-white/5 border-white/5 text-white/40 hover:border-white/20 hover:text-white/60"
                      )}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </section>

              <section>
                <div className="flex items-center justify-between mb-4">
                   <p className="text-[10px] text-white/20 uppercase tracking-[0.2em] font-bold">Observations</p>
                   <StickyNote size={12} className="text-white/20" />
                </div>
                <textarea 
                  className="w-full h-32 bg-[#1A1A1A] border border-white/5 focus:border-amber-500/30 rounded p-4 text-xs text-white/80 transition-all outline-none resize-none"
                  placeholder="Root cause analysis, site visits, or diagnostic findings..."
                  value={selectedRecord.trackingNotes || ""}
                  onChange={(e) => onUpdateRecord(selectedRecord.id, { trackingNotes: e.target.value })}
                />
              </section>

              <section>
                <div className="flex items-center justify-between mb-4">
                   <p className="text-[10px] text-white/20 uppercase tracking-[0.2em] font-bold">Signal Artifacts</p>
                   <Paperclip size={12} className="text-white/20" />
                </div>
                <div className="space-y-2">
                  <div className="border border-dashed border-white/10 rounded p-4 text-center hover:border-amber-500/30 transition-colors">
                    <p className="text-[10px] text-white/30 uppercase tracking-widest mb-3">Drop HTML/JPEG here</p>
                    <label className="cursor-pointer bg-white/5 hover:bg-white/10 text-white/80 px-4 py-1.5 rounded text-[10px] font-bold uppercase border border-white/10">
                      Browse Files
                      <input 
                        type="file" 
                        className="hidden" 
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                             const reader = new FileReader();
                             reader.onload = (ev) => {
                               const current = selectedRecord.attachments || [];
                               onUpdateRecord(selectedRecord.id, { attachments: [...current, ev.target?.result as string] });
                             };
                             reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>
                  
                  {selectedRecord.attachments?.map((att, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2.5 bg-white/5 rounded border border-white/5 group">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <FileText size={14} className="text-amber-500/50 shrink-0" />
                        <span className="text-[10px] font-mono text-white/60 truncate">artifact_{idx+1}.bundle</span>
                      </div>
                      <div className="flex gap-2">
                        <a href={att} download={`artifact_${idx}`} className="p-1 hover:bg-white/10 rounded transition-colors">
                          <Download size={14} className="text-white/40" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="bg-amber-500/5 border border-amber-500/10 p-5 rounded space-y-4">
                <p className="text-[10px] text-amber-500/50 uppercase tracking-[0.2em] font-bold">Signal Logic Trace</p>
                <div className="space-y-2.5">
                  {[
                    { label: "Occurrence", val: selectedRecord["First Occurred On"] },
                    { label: "Resolved At", val: selectedRecord["Cleared On"] || "PENDING" },
                    { label: "Site Context", val: selectedRecord["Site Name"] },
                    { label: "EMS Handle", val: selectedRecord["EMS Name"] },
                  ].map(stat => (
                    <div key={stat.label} className="flex justify-between items-baseline">
                      <span className="text-[10px] text-white/30 uppercase">{stat.label}</span>
                      <span className="text-[11px] font-mono text-white/80">{stat.val}</span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
