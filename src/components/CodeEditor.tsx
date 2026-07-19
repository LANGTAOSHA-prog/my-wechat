import React, { useState, useEffect, useRef } from "react";
import { ProjectFiles } from "../types";
import { FileCode, Save, Search, Trash2, Plus, Info, Check, AlertCircle } from "lucide-react";

interface CodeEditorProps {
  files: ProjectFiles;
  setFiles: React.Dispatch<React.SetStateAction<ProjectFiles>>;
  activeFile: string;
  setActiveFile: (file: string) => void;
  activePage: string;
  setActivePage: (page: string) => void;
}

export default function CodeEditor({
  files,
  setFiles,
  activeFile,
  setActiveFile,
  activePage,
  setActivePage
}: CodeEditorProps) {
  const [content, setContent] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [replaceQuery, setReplaceQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [newFileName, setNewFileName] = useState("");
  const [showNewFileModal, setShowNewFileModal] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (files[activeFile] !== undefined) {
      setContent(files[activeFile]);
    }
  }, [activeFile, files]);

  // Handle auto state update back to files on editing
  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const nextVal = e.target.value;
    setContent(nextVal);
    setFiles(prev => ({
      ...prev,
      [activeFile]: nextVal
    }));
    setSaveStatus("saved");
    setTimeout(() => setSaveStatus("idle"), 1200);
  };

  // Safe file adding
  const handleAddFile = () => {
    if (!newFileName.trim()) return;
    
    let path = newFileName.trim();
    // Auto add suffix if missing and is page component
    if (!path.includes(".") && !path.startsWith("app")) {
      path = `${path}.wxml`;
    }

    if (files[path] !== undefined) {
      alert("此文件路径已存在！");
      return;
    }

    setFiles(prev => ({
      ...prev,
      [path]: ""
    }));
    setActiveFile(path);
    setNewFileName("");
    setShowNewFileModal(false);
  };

  // Safe file deletion
  const handleDeleteFile = (path: string) => {
    if (path === "app.json" || path === "app.js" || path === "app.wxss") {
      alert("基础核心配置不可删除！");
      return;
    }
    if (confirm(`确认要永久删除文件 "${path}" 吗？`)) {
      setFiles(prev => {
        const next = { ...prev };
        delete next[path];
        return next;
      });
      // Switch active tab
      const remain = Object.keys(files).filter(k => k !== path);
      if (remain.length > 0) {
        setActiveFile(remain[0]);
      }
    }
  };

  // Search/Replace functionality
  const executeReplace = () => {
    if (!searchQuery) return;
    const re = new RegExp(searchQuery.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'), 'g');
    const replaced = content.replace(re, replaceQuery);
    setContent(replaced);
    setFiles(prev => ({
      ...prev,
      [activeFile]: replaced
    }));
    setSaveStatus("saved");
    setTimeout(() => setSaveStatus("idle"), 1200);
  };

  // Render line numbers in Left Gutter
  const lines = content.split("\n");

  const getFileIconColor = (filename: string) => {
    if (filename.endsWith(".wxml")) return "text-emerald-500";
    if (filename.endsWith(".wxss")) return "text-sky-500";
    if (filename.endsWith(".js")) return "text-yellow-500";
    if (filename.endsWith(".json")) return "text-purple-500";
    return "text-zinc-400";
  };

  const currentFileExt = activeFile.split(".").pop() || "";

  return (
    <div className="flex flex-col h-full bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden shadow-xl" style={{ contentVisibility: "auto" }}>
      {/* Tab Bars List */}
      <div className="flex items-center justify-between bg-zinc-900 border-b border-zinc-800 px-3 shrink-0 overflow-x-auto select-none scrollbar-none">
        <div className="flex items-center gap-1.5 overflow-x-auto py-1">
          {Object.keys(files).sort().map(path => {
            const isActive = activeFile === path;
            const parts = path.split("/");
            const shortName = parts.length > 1 ? `${parts[parts.length - 2]}/${parts[parts.length - 1]}` : path;
            return (
              <div
                key={path}
                onClick={() => setActiveFile(path)}
                className={`group flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs cursor-pointer transition duration-150 ${
                  isActive 
                    ? "bg-zinc-800 text-white font-medium border-b-2 border-emerald-500" 
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-850"
                }`}
              >
                <FileCode size={13} className={getFileIconColor(path)} />
                <span>{shortName}</span>
                {path !== "app.json" && path !== "app.js" && path !== "app.wxss" && (
                  <Trash2
                    size={11}
                    className="opacity-0 group-hover:opacity-100 hover:text-red-500 transition duration-150 ml-1 cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteFile(path);
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Add File / Tools */}
        <div className="flex items-center gap-2 py-1">
          <button
            onClick={() => setShowSearch(!showSearch)}
            className={`p-1.5 rounded-md hover:bg-zinc-800 transition cursor-pointer ${showSearch ? "bg-zinc-800 text-white" : "text-zinc-400 hover:text-white"}`}
            title="搜索/替换"
          >
            <Search size={14} />
          </button>
          <button
            onClick={() => setShowNewFileModal(true)}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold rounded-md transition cursor-pointer shadow-md"
            title="添加新文件"
          >
            <Plus size={13} />
            <span>新建文件</span>
          </button>
        </div>
      </div>

      {/* Search Widget Bar */}
      {showSearch && (
        <div className="bg-zinc-900/90 backdrop-blur-sm border-b border-zinc-800 p-2.5 flex flex-wrap items-center gap-2 shrink-0">
          <div className="relative flex-1 min-w-[120px]">
            <input
              type="text"
              placeholder="要查找的内容..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-950 text-white text-xs border border-zinc-800 rounded px-2 py-1 outline-none"
            />
          </div>
          <div className="relative flex-1 min-w-[120px]">
            <input
              type="text"
              placeholder="要替换的内容..."
              value={replaceQuery}
              onChange={(e) => setReplaceQuery(e.target.value)}
              className="w-full bg-zinc-950 text-white text-xs border border-zinc-800 rounded px-2 py-1 outline-none"
            />
          </div>
          <button
            onClick={executeReplace}
            className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-2.5 py-1 rounded cursor-pointer transition"
          >
            替换
          </button>
        </div>
      )}

      {/* File Creation Modal */}
      {showNewFileModal && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-[100] p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 max-w-sm w-full shadow-2xl flex flex-col gap-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <Plus size={16} className="text-emerald-500" />
              新建微信小程序文件
            </h3>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-zinc-400">文件路径 (例如: pages/index/test.wxml)</label>
              <input
                type="text"
                placeholder="pages/index/test.wxml"
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                className="bg-zinc-950 text-white text-xs border border-zinc-800 rounded-lg p-2.5 outline-none focus:border-emerald-500"
                autoFocus
              />
            </div>
            <div className="p-3 bg-zinc-950 rounded-lg border border-zinc-850 flex items-start gap-2">
              <Info size={14} className="text-amber-500 shrink-0 mt-0.5" />
              <p className="text-[10px] text-zinc-400 leading-relaxed">
                若是创建页面组件，可分别新建对应的同名 <code>.wxml</code>, <code>.wxss</code>, <code>.js</code> 与 <code>.json</code>。别忘了在 <code>app.json</code> 中注册页面哦。
              </p>
            </div>
            <div className="flex justify-end gap-2.5">
              <button
                onClick={() => setShowNewFileModal(false)}
                className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs rounded-lg cursor-pointer"
              >
                取消
              </button>
              <button
                onClick={handleAddFile}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg cursor-pointer"
              >
                创建
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Active File Descriptor */}
      <div className="px-4 py-2 bg-zinc-900 text-[10px] text-zinc-500 flex items-center justify-between shrink-0 font-mono">
        <span>当前文件: {activeFile}</span>
        <div className="flex items-center gap-2">
          {saveStatus === "saved" && (
            <span className="text-emerald-500 flex items-center gap-0.5">
              <Check size={10} />
              自动同步完成
            </span>
          )}
          <span>类型: {currentFileExt.toUpperCase()}</span>
        </div>
      </div>

      {/* Code Editor Body Area */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Line Numbers Column */}
        <div className="w-10 bg-zinc-900/40 border-r border-zinc-850/60 select-none text-right pr-2 py-4 font-mono text-[11px] text-zinc-600 leading-6 overflow-hidden">
          {lines.map((_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>

        {/* Text Area Input */}
        <textarea
          ref={textareaRef}
          value={content}
          onChange={handleContentChange}
          spellCheck={false}
          className="flex-1 bg-transparent text-zinc-100 font-mono text-[12px] leading-6 p-4 resize-none outline-none overflow-y-auto whitespace-pre tab-size-2"
          style={{ tabSize: 2 }}
          placeholder="在这输入微信小程序源代码..."
        />
      </div>
    </div>
  );
}
