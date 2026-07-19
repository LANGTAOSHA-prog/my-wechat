import React, { useState } from "react";
import { ConsoleLog } from "../types";
import { Terminal, Trash2, ShieldAlert, CheckCircle, Info, Flame, Search } from "lucide-react";

interface DebugConsoleProps {
  logs: ConsoleLog[];
  setLogs: React.Dispatch<React.SetStateAction<ConsoleLog[]>>;
}

type LogFilter = "all" | "log" | "info" | "error" | "success" | "event";

export default function DebugConsole({ logs, setLogs }: DebugConsoleProps) {
  const [filter, setFilter] = useState<LogFilter>("all");

  const filteredLogs = logs.filter(log => {
    if (filter === "all") return true;
    return log.type === filter;
  });

  const getLogIcon = (type: string) => {
    switch (type) {
      case "error":
        return <ShieldAlert size={12} className="text-red-500 shrink-0" />;
      case "success":
        return <CheckCircle size={12} className="text-emerald-500 shrink-0" />;
      case "info":
        return <Info size={12} className="text-sky-500 shrink-0" />;
      case "event":
        return <Flame size={12} className="text-amber-500 shrink-0 animate-pulse" />;
      default:
        return <span className="text-zinc-600 font-bold shrink-0 font-mono text-[10px]">•</span>;
    }
  };

  const getLogBg = (type: string) => {
    switch (type) {
      case "error":
        return "bg-red-950/10 hover:bg-red-950/20 text-red-300 border-red-950/30";
      case "success":
        return "bg-emerald-950/10 hover:bg-emerald-950/20 text-emerald-300 border-emerald-950/30";
      case "info":
        return "bg-sky-950/10 hover:bg-sky-950/20 text-sky-300 border-sky-950/30";
      case "event":
        return "bg-amber-950/10 hover:bg-amber-950/20 text-amber-300 border-amber-950/30";
      default:
        return "bg-zinc-900/10 hover:bg-zinc-900/20 text-zinc-300 border-zinc-850";
    }
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden shadow-xl" style={{ contentVisibility: "auto" }}>
      {/* Console Header Filters */}
      <div className="bg-zinc-900 border-b border-zinc-800 px-3 py-2 flex items-center justify-between shrink-0 select-none">
        <span className="flex items-center gap-1.5 text-xs font-bold text-white">
          <Terminal size={14} className="text-zinc-400" />
          微信调试控制台 (WeChat Console)
        </span>
        
        <div className="flex items-center gap-2">
          {/* Filters Row */}
          <div className="flex items-center gap-1 bg-zinc-950 p-0.5 rounded-lg border border-zinc-800">
            {(["all", "log", "info", "event", "success", "error"] as LogFilter[]).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-1.5 py-0.5 text-[9px] rounded font-medium cursor-pointer transition uppercase ${
                  filter === f
                    ? "bg-zinc-800 text-white font-bold"
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                {f === "all" ? "全部" : f}
              </button>
            ))}
          </div>

          <button
            onClick={() => setLogs([])}
            className="p-1 text-zinc-500 hover:text-red-400 rounded transition cursor-pointer"
            title="清空控制台"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {/* Logs Message Body */}
      <div className="flex-1 overflow-y-auto p-2 font-mono text-[10px] space-y-1.5 bg-zinc-950">
        {filteredLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-zinc-600 gap-1.5 select-none h-full">
            <Terminal size={18} className="text-zinc-800" />
            <span>暂无运行日志输出</span>
          </div>
        ) : (
          filteredLogs.map(log => (
            <div
              key={log.id}
              className={`px-2.5 py-1.5 rounded border flex items-start gap-2 transition duration-150 leading-relaxed ${getLogBg(log.type)}`}
            >
              <span className="text-[9px] text-zinc-600 select-none mt-0.5 shrink-0">
                [{log.timestamp}]
              </span>
              {getLogIcon(log.type)}
              <span className="flex-1 break-all select-text font-mono text-zinc-300">
                {log.message}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
