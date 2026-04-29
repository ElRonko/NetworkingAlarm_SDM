/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo } from "react";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, LineChart, Line 
} from "recharts";
import { AlarmRecord } from "../types";
import { motion } from "motion/react";
import { ShieldAlert, CheckCircle2, Clock, MapPin, Zap } from "lucide-react";
import { cn } from "../lib/utils";

interface DashboardProps {
  data: AlarmRecord[];
}

const COLORS = ['#141414', '#555555', '#888888', '#AAAAAA', '#CCCCCC'];

export default function Dashboard({ data }: DashboardProps) {
  const stats = useMemo(() => {
    const vendorMap: Record<string, number> = {};
    const siteMap: Record<string, number> = {};
    const alarmNameMap: Record<string, number> = {};
    
    data.forEach(item => {
      const vendor = item["Vendor"] || "Unknown";
      const site = item["Site Name"] || "Unknown";
      const alarm = item["Alarm Name"] || "Unknown";

      vendorMap[vendor] = (vendorMap[vendor] || 0) + 1;
      siteMap[site] = (siteMap[site] || 0) + 1;
      alarmNameMap[alarm] = (alarmNameMap[alarm] || 0) + 1;
    });

    const topVendors = Object.entries(vendorMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    const topSites = Object.entries(siteMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    const massFailureSites = topSites.filter(s => s.value >= 3);

    const topAlarms = Object.entries(alarmNameMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    return { topVendors, topSites, topAlarms, massFailureSites };
  }, [data]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: "Total Alarms", value: data.length, icon: ShieldAlert, color: "text-amber-500" },
          { label: "Active Tickets", value: data.filter(d => !d["Cleared On"]).length, icon: Clock, color: "text-amber-300" },
          { label: "Sites Affected", value: new Set(data.map(d => d["Site ID"])).size, icon: MapPin, color: "text-white/40" },
          { label: "Mass Failures", value: stats.massFailureSites.length, icon: Zap, color: "text-red-500" },
        ].map((kpi, i) => (
          <motion.div 
            key={kpi.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-[#161616] border border-white/5 p-5 rounded-lg"
          >
            <div className="flex items-center justify-between mb-4">
              <kpi.icon className={kpi.color} size={18} />
              <span className="text-[9px] font-mono tracking-widest uppercase text-white/20">System Summary</span>
            </div>
            <div>
              <p className="text-2xl font-light text-white">{kpi.value.toLocaleString()}</p>
              <p className="text-[10px] font-medium uppercase text-white/40 tracking-wider mt-1">{kpi.label}</p>
            </div>
            <div className="w-full h-1 bg-white/5 mt-4 rounded-full overflow-hidden">
               <div className={cn("h-full", kpi.color.replace('text-', 'bg-'))} style={{ width: '45%' }}></div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Alarms Bar Chart */}
        <div className="bg-[#161616] border border-white/5 p-6 rounded-lg">
          <h3 className="text-[10px] text-white/40 uppercase tracking-[0.2em] mb-6 font-semibold">Alarm Frequency Distribution</h3>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.topAlarms} layout="vertical" margin={{ left: 40, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(255,255,255,0.03)" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  width={120} 
                  fontSize={9} 
                  fontFamily="JetBrains Mono" 
                  tick={{ fill: 'rgba(255,255,255,0.4)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                  contentStyle={{ 
                    backgroundColor: '#1A1A1A',
                    borderRadius: '4px', 
                    border: '1px solid rgba(255,255,255,0.1)',
                    fontSize: '11px',
                    fontFamily: 'Inter',
                    color: '#E0E0E0'
                  }}
                />
                <Bar dataKey="value" fill="#F59E0B" radius={[0, 2, 2, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Vendor Distribution */}
        <div className="bg-[#161616] border border-white/5 p-6 rounded-lg">
          <h3 className="text-[10px] text-white/40 uppercase tracking-[0.2em] mb-6 font-semibold">Vendor Ecosystem</h3>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.topVendors}
                  cx="45%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  stroke="none"
                  dataKey="value"
                >
                  {stats.topVendors.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={['#F59E0B', '#B45309', '#78350F', '#451A03', '#1C1917'][index % 5]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend 
                   layout="vertical" 
                   verticalAlign="middle" 
                   align="right"
                   wrapperStyle={{ fontSize: '9px', fontFamily: 'JetBrains Mono', color: 'rgba(255,255,255,0.4)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Critical Impact Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#161616] border border-white/5 p-6 rounded-lg">
          <h3 className="text-[10px] text-white/40 uppercase tracking-[0.2em] mb-6 font-semibold">Affected Node Density</h3>
          <div className="h-[200px]">
             <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.topSites}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="name" fontSize={9} fontFamily="JetBrains Mono" tick={{ fill: 'rgba(255,255,255,0.3)' }} axisLine={false} />
                <YAxis fontSize={9} fontFamily="JetBrains Mono" tick={{ fill: 'rgba(255,255,255,0.3)' }} axisLine={false} />
                <Tooltip />
                <Bar dataKey="value" fill="rgba(255,255,255,0.1)" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#161616] border border-white/5 p-6 rounded-lg">
          <h3 className="text-[10px] text-white/40 uppercase tracking-[0.2em] mb-6 font-semibold">Common Fault Clusters</h3>
          <div className="space-y-2">
            {stats.massFailureSites.map(site => (
              <div key={site.name} className="flex items-center justify-between p-3 bg-white/5 rounded border-l-2 border-amber-500">
                <div className="flex items-center gap-3">
                  <Zap size={14} className="text-amber-500" />
                  <div>
                    <p className="text-xs text-white/80">{site.name}</p>
                    <p className="text-[9px] font-mono text-white/30 uppercase tracking-tighter">Cluster Detect Limit Reached</p>
                  </div>
                </div>
                <div className="text-[11px] font-mono text-amber-500 font-bold">
                  {site.value}
                </div>
              </div>
            ))}
            {stats.massFailureSites.length === 0 && (
              <div className="text-center py-12 border border-dashed border-white/10 rounded">
                <p className="text-[10px] font-mono text-white/20 uppercase tracking-widest italic">Stable Operations</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
