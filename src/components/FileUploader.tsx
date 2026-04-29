/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import * as ExcelJS from "exceljs";
import { Upload, FileText, AlertCircle } from "lucide-react";
import { motion } from "motion/react";
import { AlarmRecord } from "../types";

interface FileUploaderProps {
  onDataLoaded: (data: AlarmRecord[]) => void;
}

export default function FileUploader({ onDataLoaded }: FileUploaderProps) {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const data = e.target?.result;
      if (!data || !(data instanceof ArrayBuffer)) return;

      try {
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(data);
        
        const worksheet = workbook.getWorksheet(1);
        if (!worksheet) return;

        const jsonData: any[] = [];
        const headerRow = worksheet.getRow(1);
        const headers: string[] = [];
        
        headerRow.eachCell((cell, colNumber) => {
          headers[colNumber] = cell.value?.toString() || "";
        });

        worksheet.eachRow((row, rowNumber) => {
          if (rowNumber === 1) return; // Skip headers
          
          const rowData: any = {};
          // Use for loop to ensure we check every header column, not just non-empty cells
          for (let colNumber = 1; colNumber < headers.length; colNumber++) {
            const header = headers[colNumber];
            if (!header) continue;

            const cell = row.getCell(colNumber);
            let value = cell.value;

            // Handle ExcelJS value types (Formula, RichText, etc.)
            if (value && typeof value === 'object') {
              if ('result' in value) {
                value = (value as any).result;
              } else if ('richText' in value) {
                value = (value as any).richText.map((rt: any) => rt.text).join("");
              } else if ('text' in value) {
                value = (value as any).text;
              }
            }
            
            rowData[header] = value;
          }
          jsonData.push(rowData);
        });

        const records: AlarmRecord[] = jsonData.map((item, index) => ({
          ...item,
          id: item["Ticket ID"] || item["Alarm ID"] || `rec-${index}-${Date.now()}`
        }));

        onDataLoaded(records);
      } catch (error) {
        console.error("ExcelJS read error:", error);
        // Fallback or alert user
      }
    };
    reader.readAsArrayBuffer(file);
  }, [onDataLoaded]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
      "application/vnd.ms-excel": [".xls"]
    },
    multiple: false
  } as any);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#0A0A0A]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-xl px-8"
      >
        <div className="text-center mb-12">
          <div className="w-12 h-12 bg-amber-500 rounded-sm flex items-center justify-center font-bold text-black italic mx-auto mb-4 text-xl">E</div>
          <h1 className="text-3xl font-medium tracking-tight text-white mb-2 uppercase">
            EXECUTIVE <span className="text-amber-500">ALARM</span> OPS
          </h1>
          <p className="text-white/40 font-mono text-[10px] uppercase tracking-[0.2em]">
            Intelligent Alarm Analysis & Reporting
          </p>
        </div>

        <div
          {...getRootProps()}
          className={`
            border border-dashed rounded-lg p-12 transition-all cursor-pointer
            flex flex-col items-center justify-center gap-6
            ${isDragActive ? "border-amber-500 bg-amber-500/5 shadow-[0_0_15px_rgba(245,158,11,0.1)]" : "border-white/10 hover:border-white/20 bg-[#121212]"}
          `}
        >
          <input {...getInputProps()} />
          <div className="w-12 h-12 rounded bg-amber-500 text-black flex items-center justify-center shadow-[0_0_20px_rgba(245,158,11,0.35)]">
            <Upload size={24} />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-white">
              {isDragActive ? "Drop data stream here" : "Import Network XLSX Records"}
            </p>
            <p className="text-[10px] text-white/30 mt-2 font-mono uppercase tracking-widest">
              Standard 37-column dataset
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4">
          <div className="p-4 bg-[#161616] border border-white/5 rounded-lg flex items-start gap-3">
            <FileText className="shrink-0 text-amber-500/50" size={16} />
            <div>
              <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Analytics Engine</p>
              <p className="text-[9px] text-white/30 leading-snug mt-1">
                Optimized for multi-vendor transport network alarms.
              </p>
            </div>
          </div>
          <div className="p-4 bg-[#161616] border border-white/5 rounded-lg flex items-start gap-3">
            <AlertCircle className="shrink-0 text-amber-500/50" size={16} />
            <div>
              <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Privacy First</p>
              <p className="text-[9px] text-white/30 leading-snug mt-1">
                Zero server-side persistence. All processing is local.
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
