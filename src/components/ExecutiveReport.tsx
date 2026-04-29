/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo } from "react";
import { AlarmRecord } from "../types";
import { format } from "date-fns";
import { Printer, ShieldAlert, BarChart3, AlertTriangle } from "lucide-react";
import { cn } from "../lib/utils";

interface ExecutiveReportProps {
  data: AlarmRecord[];
}

export default function ExecutiveReport({ data }: ExecutiveReportProps) {
  const analysis = useMemo(() => {
    // 1. Identify Mass Failures (Sites with > 3 alarms in this batch)
    const siteAlarms: Record<string, number> = {};
    data.forEach(item => {
      const site = item["Site Name"];
      if (site) siteAlarms[site] = (siteAlarms[site] || 0) + 1;
    });

    const massFailures = Object.entries(siteAlarms)
      .filter(([_, count]) => count >= 3)
      .sort((a, b) => b[1] - a[1]);

    // 2. High Priority Tickets (Those with notes or marked Critical)
    const flaggedTickets = data.filter(item => 
      item.trackingStatus === "Critical" || (item.trackingNotes && item.trackingNotes.length > 0)
    ).sort((a, b) => (b.trackingStatus === "Critical" ? 1 : -1));

    // 3. Vendor breakdown for executive summary
    const vendorMap: Record<string, number> = {};
    data.forEach(item => {
      const vendor = item["Vendor"];
      if (vendor) vendorMap[vendor] = (vendorMap[vendor] || 0) + 1;
    });

    return { massFailures, flaggedTickets, vendorMap };
  }, [data]);

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-20 fade-in duration-700">
      <div className="flex justify-between items-end border-b border-white/10 pb-8 no-print">
        <div>
          <h1 className="text-6xl font-light tracking-tighter text-white leading-none mb-4">
            Network Audit<br />Statement
          </h1>
          <p className="font-mono text-[10px] text-amber-500/60 uppercase tracking-[0.3em]">
            Efficiency & Service Availability Domain
          </p>
        </div>
        <button 
          onClick={() => window.print()}
          className="bg-amber-500 text-black px-8 py-3 rounded flex items-center gap-3 font-bold uppercase text-[10px] tracking-widest shadow-2xl hover:bg-amber-400 transition-colors"
        >
          <Printer size={16} /> Export Document
        </button>
      </div>

      {/* Header for Print */}
      <div className="hidden print-only text-black">
        <h1 className="text-4xl font-bold uppercase mb-2">Network Executive Audit</h1>
        <p className="text-sm font-mono opacity-60 border-b border-black pb-4">
          Generated: {format(new Date(), 'PPP p')} | Total Records: {data.length}
        </p>
      </div>

      {/* Overview Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-2 border-l border-white/5 pl-6">
          <div className="flex items-center gap-2 text-white/20 uppercase font-mono text-[9px] tracking-widest">
            <BarChart3 size={12} /> Total Records
          </div>
          <p className="text-4xl font-light text-white">{data.length}</p>
          <p className="text-[10px] text-white/40 leading-relaxed uppercase tracking-tighter">System alarms analyzed in this batch.</p>
        </div>
        <div className="space-y-2 border-l border-white/5 pl-6">
          <div className="flex items-center gap-2 text-white/20 uppercase font-mono text-[9px] tracking-widest">
            <ShieldAlert size={12} /> Fault Density
          </div>
          <p className="text-4xl font-light text-white">{analysis.massFailures.length}</p>
          <p className="text-[10px] text-white/40 leading-relaxed uppercase tracking-tighter">Nodes exceeding critical failure thresholds.</p>
        </div>
        <div className="space-y-2 border-l border-amber-500/20 pl-6">
          <div className="flex items-center gap-2 text-amber-500/40 uppercase font-mono text-[9px] tracking-widest">
            <AlertTriangle size={12} /> Priority Signals
          </div>
          <p className="text-4xl font-light text-amber-500">{analysis.flaggedTickets.length}</p>
          <p className="text-[10px] text-white/40 leading-relaxed uppercase tracking-tighter">Records isolated for executive review.</p>
        </div>
      </div>

      {/* Infrastructure Hotspots */}
      <section className="bg-[#121212] border border-white/5 p-8 rounded">
        <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/20 mb-8 flex items-center gap-4">
          <span className="w-6 h-[1px] bg-white/10"></span>
          Critical Node Distribution
        </h2>
        <div className="grid grid-cols-1 gap-4">
          {analysis.massFailures.map(([name, count]) => (
            <div key={name} className="flex justify-between items-center p-5 bg-white/[0.02] border border-white/5 rounded hover:border-white/10 transition-colors">
              <div>
                <p className="text-sm text-white/80 font-medium">{name}</p>
                <p className="text-[9px] font-mono text-white/20 uppercase tracking-[0.2em] mt-1">Status: Investigation Suggested</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-light text-amber-500">{count}</p>
                <p className="text-[8px] font-mono text-white/20 uppercase tracking-widest">Events</p>
              </div>
            </div>
          ))}
          {analysis.massFailures.length === 0 && (
            <p className="text-center text-white/20 font-mono text-[10px] py-12 border border-dashed border-white/10 rounded uppercase tracking-widest">Nominal State Achieved</p>
          )}
        </div>
      </section>

      {/* Management Tracking & Notes */}
      <section className="bg-[#161616] border border-white/10 p-8 rounded">
        <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/20 mb-8 flex items-center gap-4">
          <span className="w-6 h-[1px] bg-white/10"></span>
          Operational Intelligence
        </h2>
        <div className="space-y-10">
          {analysis.flaggedTickets.map((ticket) => (
            <div key={ticket.id} className="relative pl-8 border-l border-amber-500/20 group">
               <div className="absolute top-0 left-[-4px] w-2 h-2 rounded-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]"></div>
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg text-white group-hover:text-amber-500 transition-colors">{ticket["Alarm Name"]} @ {ticket["Site Name"]}</h3>
                <span className={cn(
                  "px-2 py-0.5 rounded text-[9px] font-bold uppercase border",
                  ticket.trackingStatus === "Critical" ? "bg-red-500/10 text-red-500 border-red-500/20" : "bg-white/5 text-white/40 border-white/10"
                )}>
                  {ticket.trackingStatus || "Review"}
                </span>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-[9px] font-mono text-white/30 uppercase tracking-wider mb-6">
                <div>
                  <label className="block mb-1 text-[8px] text-white/10">Reference</label>
                  <span className="text-white/60">{ticket["Ticket ID"] || "EXT-000"}</span>
                </div>
                <div>
                  <label className="block mb-1 text-[8px] text-white/10">System</label>
                  <span className="text-white/60">{ticket["EMS Name"]}</span>
                </div>
                <div>
                  <label className="block mb-1 text-[8px] text-white/10">Duration</label>
                  <span className="text-amber-500/60 font-bold">{ticket["Duration(hh:mm:ss)"]}</span>
                </div>
                <div>
                  <label className="block mb-1 text-[8px] text-white/10">Vendor</label>
                  <span className="text-white/60">{ticket["Vendor"]}</span>
                </div>
              </div>
              <div className="bg-[#1A1A1A] p-5 rounded border border-white/5">
                <p className="text-[10px] text-white/80 italic leading-relaxed opacity-70">
                  {ticket.trackingNotes || "System generated trace only. No manual observations recorded."}
                </p>
              </div>
            </div>
          ))}
          {analysis.flaggedTickets.length === 0 && (
            <div className="text-center py-12 border border-dashed border-white/10 rounded">
               <p className="text-[10px] font-mono text-white/20 uppercase tracking-widest italic">No flagged priority signals in current queue.</p>
            </div>
          )}
        </div>
      </section>

      {/* Closure */}
      <section className="text-center space-y-4 pt-12">
        <div className="w-12 h-[1px] bg-amber-500 mx-auto opacity-40"></div>
        <p className="text-[9px] font-mono uppercase text-white/20 tracking-[0.5em] font-bold">End of Domain Brief</p>
        <p className="text-[10px] font-mono text-white/10 px-24 leading-loose">
          This document represents a high-integrity snapshot of network conditions. Data integrity is maintained through isolated domain processing. 
          Confidential: Internal Decision Support Only.
        </p>
      </section>
    </div>
  );
}
