import React, { useState, useEffect } from "react";
import { ProjectFiles, ConsoleLog, MockEndpoint } from "./types";
import { templates } from "./templates";
import WeChatSimulator from "./components/WeChatSimulator";
import CodeEditor from "./components/CodeEditor";
import ComponentDrawer from "./components/ComponentDrawer";
import AICopilot from "./components/AICopilot";
import DebugConsole from "./components/DebugConsole";
import MockRequestManager from "./components/MockRequestManager";
import { Sparkles, Download, RefreshCw, Layers, Terminal, MessageSquare, Play, HelpCircle, Globe } from "lucide-react";
import JSZip from "jszip";

export default function App() {
  const [activeTemplate, setActiveTemplate] = useState(templates[0]);
  const [files, setFiles] = useState<ProjectFiles>(templates[0].files);
  const [activeFile, setActiveFile] = useState("pages/index/index.wxml");
  const [activePage, setActivePage] = useState("pages/index/index");
  const [logs, setLogs] = useState<ConsoleLog[]>([]);
  const [activeLeftTab, setActiveLeftTab] = useState<"ai" | "components" | "mock">("ai");

  const [mockEndpoints, setMockEndpoints] = useState<MockEndpoint[]>(() => {
    const cached = localStorage.getItem("wx_mock_endpoints");
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {
        // ignore and fallback
      }
    }
    return [
      {
        id: "weather-now",
        url: "https://api.weather.com/now",
        method: "GET",
        statusCode: 200,
        responseBody: JSON.stringify({
          weather: "多云转晴",
          temperature: 26,
          humidity: "55%",
          wind: "微风 3级",
          city: "北京",
          ai_advice: "今天天气十分舒适，建议穿着轻便的卫衣或透气棉麻衬衫，紫外线适中。"
        }, null, 2),
        description: "AI 天气穿衣推荐接口数据",
        enabled: true
      },
      {
        id: "shop-goods",
        url: "https://api.shop.com/goods",
        method: "GET",
        statusCode: 200,
        responseBody: JSON.stringify([
          { id: "1", name: "极简纯色舒适T恤", price: 129, sales: 840, image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=150" },
          { id: "2", name: "复古宽松束脚工装裤", price: 299, sales: 432, image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=150" },
          { id: "3", name: "原宿风尼龙防水运动双肩包", price: 189, sales: 912, image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=150" }
        ], null, 2),
        description: "商城推荐商品列表接口",
        enabled: true
      },
      {
        id: "todo-stats",
        url: "https://api.todo.com/tasks",
        method: "GET",
        statusCode: 200,
        responseBody: JSON.stringify([
          { id: 101, text: "极简网络同步任务", completed: false },
          { id: 102, text: "通过 Mock 接口模拟数据请求", completed: true }
        ], null, 2),
        description: "待办清单云端列表拉取接口",
        enabled: true
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem("wx_mock_endpoints", JSON.stringify(mockEndpoints));
  }, [mockEndpoints]);



  // Initialize and load default template logs
  useEffect(() => {
    resetLogsForTemplate(templates[0].name);
  }, []);

  const resetLogsForTemplate = (templateName: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs([
      {
        id: "init",
        type: "success",
        message: `🚀 已成功载入小程序模板 [${templateName}] 源码！WXML渲染引擎与JS沙盒环境已准备就绪。`,
        timestamp
      }
    ]);
  };

  const handleSelectTemplate = (templateId: string) => {
    const found = templates.find(t => t.id === templateId);
    if (found) {
      setActiveTemplate(found);
      setFiles(found.files);
      
      // Auto active first page defined in app.json if available
      try {
        const appJson = JSON.parse(found.files["app.json"]);
        const firstPage = appJson.pages?.[0] || "pages/index/index";
        setActivePage(firstPage);
        setActiveFile(`${firstPage}.wxml`);
      } catch {
        setActivePage("pages/index/index");
        setActiveFile("pages/index/index.wxml");
      }
      
      resetLogsForTemplate(found.name);
    }
  };

  const handleResetWorkspace = () => {
    if (confirm(`确定要重置当前工作区吗？这将会清空你在这款模板上所作出的所有修改。`)) {
      setFiles(activeTemplate.files);
      setActiveFile("pages/index/index.wxml");
      setActivePage("pages/index/index");
      resetLogsForTemplate(activeTemplate.name);
    }
  };

  // Full WeChat Project ZIP Exporter
  const handleExportProject = async () => {
    try {
      const zip = new JSZip();
      
      // Add files
      Object.entries(files).forEach(([path, content]) => {
        zip.file(path, content as string);
      });

      // Add a project config file for WeChat DevTools import compatibility!
      const projectConfig = {
        "description": "项目配置文件",
        "packOptions": {
          "ignore": []
        },
        "setting": {
          "urlCheck": false,
          "es6": true,
          "postcss": true,
          "minified": true
        },
        "compileType": "miniprogram",
        "libVersion": "3.3.4",
        "appid": "touristappid",
        "projectname": activeTemplate.id,
        "condition": {}
      };
      zip.file("project.config.json", JSON.stringify(projectConfig, null, 2));

      const blob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement("a");
      link.href = url;
      link.download = `wechat-miniprogram-${activeTemplate.id}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      const timestamp = new Date().toLocaleTimeString();
      setLogs(prev => [
        {
          id: Math.random().toString(36).substr(2, 9),
          type: "success",
          message: `🎁 项目已成功打包导出！文件包包含了完整的 WXML/WXSS/JS 以及 project.config.json。请导入微信开发者工具。`,
          timestamp
        },
        ...prev
      ]);
    } catch (e: any) {
      alert(`打包失败: ${e.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans select-none">
      {/* Top Main Developer Navbar Header */}
      <header className="bg-zinc-900 border-b border-zinc-800 px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center font-black text-white text-base shadow-lg animate-pulse shadow-emerald-900/30">
            微
          </div>
          <div className="flex flex-col">
            <h1 className="text-sm font-bold tracking-tight text-white flex items-center gap-1.5">
              微信小程序 AI 可视化集成开发工具
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20 font-mono font-bold">
                IDE
              </span>
            </h1>
            <p className="text-[10px] text-zinc-400">
              支持实时 WXML 渲染、模拟 JS 沙盒数据、AI 交互重构，一键导出微信包
            </p>
          </div>
        </div>

        {/* Template Quick Selection */}
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-bold text-zinc-400 flex items-center gap-1">
            <Layers size={13} />
            切换小程序场景:
          </span>
          <div className="flex items-center gap-1.5 bg-zinc-950 p-1 rounded-xl border border-zinc-800">
            {templates.map(t => {
              const active = activeTemplate.id === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => handleSelectTemplate(t.id)}
                  className={`px-3 py-1.5 text-xs rounded-lg font-medium transition duration-150 cursor-pointer ${
                    active
                      ? "bg-emerald-600 text-white font-bold shadow-md"
                      : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
                  }`}
                  title={t.description}
                >
                  {t.name.split(" ")[0]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Actions Button */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={handleResetWorkspace}
            className="flex items-center gap-1.5 px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold rounded-xl border border-zinc-700 transition duration-150 cursor-pointer"
            title="恢复当前模板为初始代码"
          >
            <RefreshCw size={13} />
            <span>重置代码</span>
          </button>
          
          <button
            onClick={handleExportProject}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition duration-150 cursor-pointer shadow-lg shadow-emerald-950/20"
            title="一键打包生成ZIP，在真机或微信开发者工具中预览"
          >
            <Download size={13} />
            <span>导出工程 ZIP</span>
          </button>
        </div>
      </header>

      {/* Main Studio Desktop Workspace */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 p-5 min-h-0 overflow-y-auto">
        
        {/* Left Column: Visual Helpers & AI Chat Copilot (col-span-3) */}
        <section className="lg:col-span-3 flex flex-col h-full min-h-[450px]">
          {/* Tab Selection */}
          <div className="flex items-center gap-1 p-1 bg-zinc-900 border border-zinc-800 rounded-xl mb-3 shrink-0">
            <button
              onClick={() => setActiveLeftTab("ai")}
              className={`flex-1 flex items-center justify-center gap-1 py-2 text-xs font-medium rounded-lg transition duration-150 cursor-pointer ${
                activeLeftTab === "ai"
                  ? "bg-zinc-800 text-white font-bold"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <MessageSquare size={13} />
              AI 助手
            </button>
            <button
              onClick={() => setActiveLeftTab("components")}
              className={`flex-1 flex items-center justify-center gap-1 py-2 text-xs font-medium rounded-lg transition duration-150 cursor-pointer ${
                activeLeftTab === "components"
                  ? "bg-zinc-800 text-white font-bold"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Layers size={13} />
              组件库
            </button>
            <button
              onClick={() => setActiveLeftTab("mock")}
              className={`flex-1 flex items-center justify-center gap-1 py-2 text-xs font-medium rounded-lg transition duration-150 cursor-pointer ${
                activeLeftTab === "mock"
                  ? "bg-zinc-800 text-white font-bold"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Globe size={13} />
              Mock 接口
            </button>
          </div>

          {/* Sub Panels */}
          <div className="flex-1 min-h-0">
            {activeLeftTab === "ai" ? (
              <AICopilot
                files={files}
                setFiles={setFiles}
                activeFile={activeFile}
                setActiveFile={setActiveFile}
                setActivePage={setActivePage}
              />
            ) : activeLeftTab === "components" ? (
              <ComponentDrawer
                files={files}
                setFiles={setFiles}
                activeFile={activeFile}
              />
            ) : (
              <MockRequestManager
                mockEndpoints={mockEndpoints}
                setMockEndpoints={setMockEndpoints}
              />
            )}
          </div>
        </section>

        {/* Middle Column: Active Code Editor Workspace (col-span-5) */}
        <section className="lg:col-span-5 flex flex-col h-full min-h-[450px]">
          <CodeEditor
            files={files}
            setFiles={setFiles}
            activeFile={activeFile}
            setActiveFile={setActiveFile}
            activePage={activePage}
            setActivePage={setActivePage}
          />
        </section>

        {/* Right Column: Phone Simulator & Live Debugger Console (col-span-4) */}
        <section className="lg:col-span-4 flex flex-col gap-4 h-full min-h-[450px]">
          {/* Top Phone Simulator */}
          <div className="flex-1 flex items-center justify-center min-h-0">
            <WeChatSimulator
              files={files}
              activePage={activePage}
              setActivePage={setActivePage}
              logs={logs}
              setLogs={setLogs}
              mockEndpoints={mockEndpoints}
              onEventTriggered={(log) => {
                // Auto active appropriate tab based on navigation outputs
                if (log.message.includes("pages/logs/logs")) {
                  setActiveFile("pages/logs/logs.wxml");
                } else if (log.message.includes("pages/index/index")) {
                  setActiveFile("pages/index/index.wxml");
                }
              }}
            />
          </div>

          {/* Bottom Debugger Console */}
          <div className="h-56 shrink-0">
            <DebugConsole logs={logs} setLogs={setLogs} />
          </div>
        </section>

      </main>
    </div>
  );
}
