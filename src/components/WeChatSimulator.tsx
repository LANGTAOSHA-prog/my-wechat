import React, { useState, useEffect, useRef } from "react";
import { ProjectFiles, ConsoleLog, WXMLNode, MockEndpoint } from "../types";
import { CheckSquare, ClipboardList, Store, ShoppingCart, CloudSun, Info, UserCheck, Play, RotateCcw, AlertCircle, Sparkles } from "lucide-react";

interface WeChatSimulatorProps {
  files: ProjectFiles;
  activePage: string;
  setActivePage: (page: string) => void;
  logs: ConsoleLog[];
  setLogs: React.Dispatch<React.SetStateAction<ConsoleLog[]>>;
  mockEndpoints?: MockEndpoint[];
  onEventTriggered?: (log: ConsoleLog) => void;
}

export default function WeChatSimulator({
  files,
  activePage,
  setActivePage,
  logs,
  setLogs,
  mockEndpoints = [],
  onEventTriggered
}: WeChatSimulatorProps) {

  const [pageData, setPageData] = useState<any>({});
  const [appConfig, setAppConfig] = useState<any>({});
  const [runtimeError, setRuntimeError] = useState<string | null>(null);
  const [storage, setStorage] = useState<Record<string, any>>({});
  const [activeTab, setActiveTab] = useState<number>(0);
  const jsContextRef = useRef<any>({});

  // Parse app.json
  useEffect(() => {
    try {
      if (files["app.json"]) {
        const parsed = JSON.parse(files["app.json"]);
        setAppConfig(parsed);
        // Set first page if activePage is empty or not in lists
        const firstPage = parsed.pages?.[0];
        if (firstPage && !activePage) {
          setActivePage(firstPage);
        }
      }
    } catch (e: any) {
      addLog("error", `解析 app.json 失败: ${e.message}`);
    }
  }, [files["app.json"]]);

  // Synchronize Tab Bar selection with activePage
  useEffect(() => {
    if (appConfig.tabBar?.list) {
      const idx = appConfig.tabBar.list.findIndex((tab: any) => tab.pagePath === activePage);
      if (idx !== -1) {
        setActiveTab(idx);
      }
    }
  }, [activePage, appConfig]);

  // Helper to add simulated logs
  const addLog = (type: 'log' | 'info' | 'error' | 'success' | 'event', message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    const newLog: ConsoleLog = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      message,
      timestamp
    };
    setLogs(prev => [newLog, ...prev].slice(0, 100)); // keep last 100 logs
    if (onEventTriggered) {
      onEventTriggered(newLog);
    }
  };

  // Compile & execute page JS
  useEffect(() => {
    bootPageJS();
  }, [activePage, files]);

  const bootPageJS = () => {
    setRuntimeError(null);
    const jsPath = `${activePage}.js`;
    const jsCode = files[jsPath];

    if (!jsCode) {
      // Create empty/mock page if JS doesn't exist yet
      setPageData({});
      jsContextRef.current = {
        data: {},
        setData: (d: any) => setPageData(prev => ({ ...prev, ...d }))
      };
      return;
    }

    try {
      let registeredPageConfig: any = {};

      const mockPageConstructor = (config: any) => {
        registeredPageConfig = config;
      };

      // Mock wx utility library
      const mockWx = {
        showToast: (options: any) => {
          addLog("success", `[wx.showToast] ${options.title || ""}`);
        },
        showModal: (options: any) => {
          addLog("info", `[wx.showModal] 弹窗提示: ${options.title || "提示"} - ${options.content || ""}`);
          // Auto-confirm in simulation
          if (options.success) {
            options.success({ confirm: true, cancel: false });
          }
        },
        setStorageSync: (key: string, value: any) => {
          setStorage(prev => {
            const next = { ...prev, [key]: value };
            localStorage.setItem(`wx_sim_${key}`, JSON.stringify(value));
            return next;
          });
          addLog("info", `[wx.setStorageSync] 写入缓存: ${key}`);
        },
        getStorageSync: (key: string) => {
          const val = localStorage.getItem(`wx_sim_${key}`);
          try {
            return val ? JSON.parse(val) : undefined;
          } catch {
            return undefined;
          }
        },
        navigateTo: (options: any) => {
          const url = options.url?.replace(/^\//, ""); // remove leading slash
          if (url && files[`${url}.wxml`]) {
            setActivePage(url);
            addLog("info", `[wx.navigateTo] 页面跳转 -> ${url}`);
          } else {
            addLog("error", `[wx.navigateTo] 页面不存在: ${url}`);
          }
        },
        request: (options: any) => {
          if (!options || !options.url) {
            addLog("error", `[wx.request] 调用失败: 未提供 url 参数`);
            if (typeof options?.fail === "function") {
              options.fail({ errMsg: "request:fail parameter error: url required" });
            }
            return;
          }
          const rawUrl = options.url;
          const method = (options.method || "GET").toUpperCase();
          const reqData = options.data;
          addLog("info", `[wx.request] 发起网络请求: ${method} ${rawUrl}`);

          // Try to match mock endpoints
          const matchedMock = mockEndpoints.find(ep => {
            if (!ep.enabled) return false;
            if (ep.method.toUpperCase() !== method) return false;
            
            const epUrl = ep.url.trim().toLowerCase();
            const reqUrl = rawUrl.trim().toLowerCase();
            
            // Exact match
            if (epUrl === reqUrl) return true;
            
            // Match without protocol
            const cleanEpUrl = epUrl.replace(/^https?:\/\//, "");
            const cleanReqUrl = reqUrl.replace(/^https?:\/\//, "");
            if (cleanEpUrl === cleanReqUrl) return true;
            
            return false;
          });

          setTimeout(() => {
            if (matchedMock) {
              let parsedBody: any;
              try {
                parsedBody = JSON.parse(matchedMock.responseBody);
              } catch {
                parsedBody = matchedMock.responseBody;
              }

              const res = {
                data: parsedBody,
                statusCode: matchedMock.statusCode,
                header: { "content-type": "application/json" }
              };

              addLog("success", `[wx.request] 命中 Mock API: ${method} ${rawUrl} -> 状态码: ${matchedMock.statusCode}`);

              if (matchedMock.statusCode >= 200 && matchedMock.statusCode < 300) {
                if (typeof options.success === "function") {
                  options.success(res);
                }
              } else {
                if (typeof options.fail === "function") {
                  options.fail({
                    errMsg: `request:fail status ${matchedMock.statusCode}`,
                    statusCode: matchedMock.statusCode,
                    data: parsedBody
                  });
                }
              }
            } else {
              addLog("event", `[wx.request] 未匹配到 Mock 接口，尝试发起真实 HTTP 网络请求...`);
              
              // Only attempt real fetch if absolute url
              if (rawUrl.startsWith("http://") || rawUrl.startsWith("https://")) {
                fetch(rawUrl, {
                  method,
                  headers: options.header || {},
                  body: method !== 'GET' && method !== 'HEAD' ? (typeof reqData === 'object' ? JSON.stringify(reqData) : reqData) : undefined
                })
                  .then(async response => {
                    const contentType = response.headers.get("content-type") || "";
                    let data: any;
                    if (contentType.includes("application/json")) {
                      data = await response.json();
                    } else {
                      data = await response.text();
                    }
                    
                    const res = {
                      data,
                      statusCode: response.status,
                      header: Object.fromEntries(response.headers.entries())
                    };
                    
                    addLog("success", `[wx.request] 真实请求返回状态码: ${response.status}`);
                    if (response.ok) {
                      if (typeof options.success === "function") options.success(res);
                    } else {
                      if (typeof options.fail === "function") options.fail(res);
                    }
                  })
                  .catch(err => {
                    addLog("error", `[wx.request] 真实请求发生异常: ${err.message}`);
                    if (typeof options.fail === "function") {
                      options.fail({ errMsg: err.message });
                    }
                  });
              } else {
                addLog("error", `[wx.request] 模拟请求失败: 相对路径 "${rawUrl}" 且无匹配 Mock。请在左侧 Mock API 面板中配置该路径！`);
                if (typeof options.fail === "function") {
                  options.fail({ errMsg: `request:fail relative url "${rawUrl}" and no matched mock endpoint` });
                }
              }
            }

            if (typeof options.complete === "function") {
              options.complete();
            }
          }, 400);
        }
      };

      // Safe JS Executor
      const runContext = new Function("Page", "wx", "console", jsCode);
      
      const customConsole = {
        log: (...args: any[]) => {
          addLog("log", args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(" "));
        },
        error: (...args: any[]) => {
          addLog("error", args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(" "));
        },
        info: (...args: any[]) => {
          addLog("info", args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(" "));
        }
      };

      runContext(mockPageConstructor, mockWx, customConsole);

      // Save page state and handlers
      const initialData = registeredPageConfig.data || {};
      setPageData(initialData);

      // Create functional context wrapper so "this" works properly in handlers
      const context: any = {
        data: initialData,
        setData: function(newData: any, callback?: () => void) {
          setPageData(prev => {
            const updated = { ...prev, ...newData };
            context.data = updated; // keep local data in sync
            return updated;
          });
          if (callback) callback();
        }
      };

      // Copy other lifecycle/handlers
      Object.keys(registeredPageConfig).forEach(key => {
        if (typeof registeredPageConfig[key] === "function" && key !== "setData") {
          context[key] = registeredPageConfig[key].bind(context);
        }
      });

      jsContextRef.current = context;

      // Trigger onLoad
      if (typeof context.onLoad === "function") {
        addLog("info", `[Lifecycle] 触发 ${activePage} onLoad`);
        context.onLoad();
      }

      // If logs tab is displayed, simulate reading/syncing logs state
      if (activePage === "pages/logs/logs") {
        if (typeof context.onShow === "function") {
          context.onShow();
        }
      }

    } catch (e: any) {
      console.error(e);
      setRuntimeError(e.message);
      addLog("error", `执行 JS 错误 (${jsPath}): ${e.message}`);
    }
  };

  const handleTriggerEvent = (handlerName: string, eventArgs: any) => {
    const handler = jsContextRef.current[handlerName];
    if (typeof handler === "function") {
      addLog("event", `[Event] 触发事件 ${handlerName} (data: ${JSON.stringify(eventArgs.currentTarget?.dataset || {})})`);
      try {
        handler(eventArgs);
      } catch (e: any) {
        setRuntimeError(e.message);
        addLog("error", `执行事件 ${handlerName} 失败: ${e.message}`);
      }
    } else {
      addLog("error", `[Event Error] 找不到事件处理器: ${handlerName}`);
    }
  };

  // Safe expression evaluation inside {{ }}
  const evaluateExpression = (expr: string, listContext?: { item: any; index: number }): any => {
    try {
      const sandbox = {
        item: listContext?.item,
        index: listContext?.index,
        ...pageData,
        wx: {
          getStorageSync: (key: string) => {
            const val = localStorage.getItem(`wx_sim_${key}`);
            try { return val ? JSON.parse(val) : undefined; } catch { return undefined; }
          }
        }
      };
      const keys = Object.keys(sandbox);
      const values = Object.values(sandbox);
      const evaluator = new Function(...keys, `return (${expr})`);
      return evaluator(...values);
    } catch {
      return undefined;
    }
  };

  // Recursive WXML Node Renderer
  const WXMLRenderer = ({ node, listContext }: { node: WXMLNode; listContext?: { item: any; index: number }; key?: string | number }) => {
    // 1. Check wx:if condition
    const wxIfExpr = node.attributes["wx:if"];
    if (wxIfExpr) {
      const cleanExpr = wxIfExpr.replace(/\{\{|\}\}/g, "").trim();
      const conditionValue = evaluateExpression(cleanExpr, listContext);
      if (!conditionValue) {
        // Return null if condition is false
        return null;
      }
    }

    // 2. Check wx:for loop
    const wxForExpr = node.attributes["wx:for"];
    if (wxForExpr) {
      const cleanExpr = wxForExpr.replace(/\{\{|\}\}/g, "").trim();
      const list = evaluateExpression(cleanExpr, listContext);

      if (Array.isArray(list)) {
        const clonedNode = { ...node, attributes: { ...node.attributes } };
        delete clonedNode.attributes["wx:for"]; // prevent infinite loop

        return (
          <>
            {list.map((item, idx) => (
              <WXMLRenderer
                key={`${idx}-${item?.id || idx}`}
                node={clonedNode}
                listContext={{ item, index: idx }}
              />
            ))}
          </>
        );
      }
      return null;
    }

    // Translate texts
    const interpolateText = (txt: string): string => {
      return txt.replace(/\{\{([^}]+)\}\}/g, (match, expr) => {
        const val = evaluateExpression(expr.trim(), listContext);
        return val !== undefined ? String(val) : "";
      });
    };

    // Build standard element classes and attributes
    const className = interpolateText(node.attributes["class"] || "");
    const placeholder = interpolateText(node.attributes["placeholder"] || "");
    const src = interpolateText(node.attributes["src"] || "");
    const valueAttr = node.attributes["value"] ? interpolateText(node.attributes["value"]) : undefined;

    // Handle styles
    const styleAttr = node.attributes["style"] ? interpolateText(node.attributes["style"]) : undefined;

    // Direct event bindings
    const bindtap = node.attributes["bindtap"];
    const bindinput = node.attributes["bindinput"];

    // Dataset builder
    const buildEvent = (e: React.MouseEvent | React.ChangeEvent<any>) => {
      const dataset: Record<string, any> = {};
      Object.entries(node.attributes).forEach(([key, val]) => {
        if (key.startsWith("data-")) {
          const dataKey = key.slice(5);
          dataset[dataKey] = evaluateExpression(val.replace(/\{\{|\}\}/g, "").trim(), listContext) ?? val;
        }
      });

      return {
        currentTarget: { dataset },
        target: { dataset },
        detail: { value: (e.target as any).value }
      };
    };

    const handleClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (bindtap) {
        handleTriggerEvent(bindtap, buildEvent(e));
      }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (bindinput) {
        handleTriggerEvent(bindinput, buildEvent(e));
      }
    };

    if (node.type === "text_node") {
      return <span className="inline">{interpolateText(node.textContent || "")}</span>;
    }

    // Map WeChat tags to web elements
    switch (node.tagName) {
      case "view":
        return (
          <div 
            className={`wxml-view ${className}`} 
            style={styleAttr ? parseInlineStyle(styleAttr) : undefined}
            onClick={handleClick}
          >
            {node.children.map((child, idx) => (
              <WXMLRenderer key={idx} node={child} listContext={listContext} />
            ))}
          </div>
        );

      case "text":
        return (
          <span 
            className={`wxml-text ${className}`} 
            style={styleAttr ? parseInlineStyle(styleAttr) : undefined}
            onClick={handleClick}
          >
            {node.children.map((child, idx) => (
              <WXMLRenderer key={idx} node={child} listContext={listContext} />
            ))}
            {node.children.length === 0 ? interpolateText(node.textContent || "") : ""}
          </span>
        );

      case "button":
        return (
          <button
            className={`wxml-button ${className} cursor-pointer active:opacity-85`}
            style={styleAttr ? parseInlineStyle(styleAttr) : undefined}
            onClick={handleClick}
          >
            {node.children.map((child, idx) => (
              <WXMLRenderer key={idx} node={child} listContext={listContext} />
            ))}
            {node.children.length === 0 ? interpolateText(node.textContent || "") : ""}
          </button>
        );

      case "input":
        return (
          <input
            type="text"
            className={`wxml-input ${className}`}
            style={styleAttr ? parseInlineStyle(styleAttr) : undefined}
            placeholder={placeholder}
            value={valueAttr !== undefined ? valueAttr : ""}
            onChange={handleInputChange}
          />
        );

      case "image":
        // Fallback for image tags in sandbox environment
        return (
          <div 
            className={`wxml-image relative overflow-hidden flex items-center justify-center bg-zinc-200 text-zinc-500 rounded border border-dashed border-zinc-300 ${className}`}
            style={{ 
              minHeight: "100px",
              ...parseInlineStyle(styleAttr || "") 
            }}
            onClick={handleClick}
          >
            {src ? (
              <span className="text-[10px] truncate max-w-full px-2">{src}</span>
            ) : (
              <span className="text-[12px] text-zinc-400">🏞️ [图片展位]</span>
            )}
          </div>
        );

      case "block":
        return (
          <>
            {node.children.map((child, idx) => (
              <WXMLRenderer key={idx} node={child} listContext={listContext} />
            ))}
          </>
        );

      default:
        // Render fallback container for unknown tags
        return (
          <div className={`${node.tagName} ${className}`} onClick={handleClick}>
            {node.children.map((child, idx) => (
              <WXMLRenderer key={idx} node={child} listContext={listContext} />
            ))}
          </div>
        );
    }
  };

  // Parse inline style string to React object
  const parseInlineStyle = (styleStr: string): React.CSSProperties => {
    const styleObj: Record<string, string> = {};
    styleStr.split(";").forEach(pair => {
      const parts = pair.split(":");
      if (parts.length === 2) {
        const key = parts[0].trim().replace(/-([a-z])/g, (m, c) => c.toUpperCase());
        const val = parts[1].trim();
        styleObj[key] = val;
      }
    });
    return styleObj as React.CSSProperties;
  };

  // Convert raw WXML string to DOM Tree
  const parseWXML = (wxml: string): WXMLNode[] => {
    try {
      const cleanWxml = wxml.replace(/<!--[\s\S]*?-->/g, ""); // strip comments
      const parser = new DOMParser();
      const doc = parser.parseFromString(`<root>${cleanWxml}</root>`, "text/xml");

      const errorNode = doc.querySelector("parsererror");
      if (errorNode) {
        throw new Error(errorNode.textContent || "XML 结构解析错误");
      }

      const rootNode = doc.documentElement;
      const nodes: WXMLNode[] = [];

      const convertNode = (domNode: ChildNode): WXMLNode | null => {
        if (domNode.nodeType === Node.TEXT_NODE) {
          const text = domNode.textContent;
          if (text === null || (!text.trim() && text.includes("\n"))) return null;
          return {
            type: "text_node",
            tagName: "",
            attributes: {},
            children: [],
            textContent: text
          };
        }
        if (domNode.nodeType === Node.ELEMENT_NODE) {
          const el = domNode as Element;
          const attributes: Record<string, string> = {};
          for (let i = 0; i < el.attributes.length; i++) {
            const attr = el.attributes[i];
            attributes[attr.name] = attr.value;
          }
          const children: WXMLNode[] = [];
          for (let i = 0; i < el.childNodes.length; i++) {
            const child = convertNode(el.childNodes[i]);
            if (child) children.push(child);
          }
          return {
            type: "element",
            tagName: el.tagName.toLowerCase(),
            attributes,
            children
          };
        }
        return null;
      };

      for (let i = 0; i < rootNode.childNodes.length; i++) {
        const node = convertNode(rootNode.childNodes[i]);
        if (node) nodes.push(node);
      }

      return nodes;
    } catch (e: any) {
      console.error(e);
      return [{
        type: "element",
        tagName: "view",
        attributes: { class: "p-4 text-red-500 font-mono text-xs flex flex-col items-center justify-center h-48 bg-red-50 rounded" },
        children: [
          { type: "text_node", tagName: "", attributes: {}, children: [], textContent: "⚠️ WXML 语法解析错误，请查看文件格式是否完整，或者点击重置重试。" }
        ]
      }];
    }
  };

  const wxmlCode = files[`${activePage}.wxml`] || "<view class='p-8 text-center text-zinc-400'>新建的空白 WXML 页面</view>";
  const parsedNodes = parseWXML(wxmlCode);

  // Compile scoped WXSS
  const wxssCode = files[`${activePage}.wxss`] || "";
  const globalWxssCode = files["app.wxss"] || "";

  // Convert rpx to dynamic scale
  const translateWXSS = (wxss: string) => {
    if (!wxss) return "";
    // 750rpx = 100% of phone width. Let's make it 1rpx = 0.453px based on phone width 340px
    return wxss.replace(/([0-9.]+)rpx/g, "calc(var(--phone-width, 340px) * $1 / 750)");
  };

  // Nav Color styles from app.json
  const navBg = appConfig.window?.navigationBarBackgroundColor || "#1AAD19";
  const navText = appConfig.window?.navigationBarTextStyle === "black" ? "text-black" : "text-white";
  const navTitle = appConfig.window?.navigationBarTitleText || "微信小程序";

  const renderTabIcon = (iconName: string, active: boolean) => {
    const color = active ? (appConfig.tabBar?.selectedColor || "#1AAD19") : (appConfig.tabBar?.color || "#7A7E83");
    switch (iconName) {
      case "CheckSquare":
        return <CheckSquare size={18} style={{ color }} />;
      case "ClipboardList":
        return <ClipboardList size={18} style={{ color }} />;
      case "Store":
        return <Store size={18} style={{ color }} />;
      case "ShoppingCart":
        return <ShoppingCart size={18} style={{ color }} />;
      case "CloudSun":
        return <CloudSun size={18} style={{ color }} />;
      case "Info":
        return <Info size={18} style={{ color }} />;
      case "UserCheck":
        return <UserCheck size={18} style={{ color }} />;
      default:
        return <CheckSquare size={18} style={{ color }} />;
    }
  };

  return (
    <div className="flex flex-col items-center w-full">
      {/* Scope-compiled custom WXSS inside phone simulator container only! */}
      <style>{`
        #simulated-phone-container {
          --phone-width: 320px;
        }
        #simulated-phone-content {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          color: #333;
          line-height: 1.4;
          overflow-x: hidden;
        }
        /* Translate WXSS styles specifically scoped inside this div to prevent leaks */
        #simulated-phone-content .wxml-view {
          display: block;
        }
        #simulated-phone-content .wxml-text {
          display: inline;
        }
        #simulated-phone-content .wxml-button {
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          border: none;
          background-color: #f8f8f8;
          border-radius: 8px;
          margin: 10px auto;
          width: 90%;
        }
        #simulated-phone-content .wxml-input {
          display: block;
          width: 100%;
          outline: none;
          box-sizing: border-box;
        }
        
        /* Inject Mini Program CSS */
        ${translateWXSS(globalWxssCode)}
        ${translateWXSS(wxssCode)}
      `}</style>

      {/* Simulator Actions Header */}
      <div className="w-full max-w-sm flex items-center justify-between mb-3 bg-zinc-900 text-zinc-400 text-xs px-3 py-1.5 rounded-lg border border-zinc-800">
        <span className="flex items-center gap-1.5 font-medium text-zinc-300">
          <Sparkles size={12} className="text-emerald-500 animate-pulse" />
          微信手机模拟器 (WeChat Phone)
        </span>
        <div className="flex items-center gap-2">
          <button 
            onClick={bootPageJS} 
            className="flex items-center gap-1 hover:text-white transition duration-150 cursor-pointer text-[10px]"
            title="重启运行环境"
          >
            <RotateCcw size={10} />
            重启
          </button>
        </div>
      </div>

      {/* Realistic WeChat Mobile frame */}
      <div 
        id="simulated-phone-container"
        className="relative w-[320px] h-[610px] bg-black rounded-[40px] shadow-2xl border-[10px] border-zinc-800 overflow-hidden flex flex-col"
        style={{ contentVisibility: "auto" }}
      >
        {/* Device camera notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-5 bg-zinc-800 rounded-b-2xl z-50 flex items-center justify-center gap-1">
          <div className="w-2.5 h-2.5 bg-zinc-950 rounded-full"></div>
          <div className="w-12 h-1 bg-zinc-900 rounded-full"></div>
        </div>

        {/* WeChat Status Bar */}
        <div className="h-6 bg-zinc-950 text-white text-[10px] px-5 flex items-center justify-between pt-1 shrink-0 font-medium select-none">
          <span>09:41</span>
          <div className="flex items-center gap-1">
            <span>📶</span>
            <span>🔋</span>
          </div>
        </div>

        {/* WeChat App Header Bar */}
        <div 
          className="h-11 px-3 flex items-center justify-between shrink-0 select-none relative z-10 shadow-sm"
          style={{ backgroundColor: navBg }}
        >
          {/* Back button if not homepage */}
          <div className="w-12 text-xs flex items-center">
            {appConfig.pages && appConfig.pages[0] !== activePage ? (
              <button 
                onClick={() => {
                  const home = appConfig.pages[0];
                  if (home) {
                    setActivePage(home);
                    addLog("info", `[Simulator] 返回首页 -> ${home}`);
                  }
                }}
                className={`flex items-center cursor-pointer font-medium ${navText}`}
              >
                ◀ 返回
              </button>
            ) : null}
          </div>

          {/* Page Title */}
          <span className={`text-[14px] font-bold truncate max-w-[130px] ${navText}`}>
            {navTitle}
          </span>

          {/* Standard WeChat Top-Right Capsule Button */}
          <div className="bg-black/20 backdrop-blur-md rounded-full px-2 py-1 flex items-center gap-2 border border-white/10 shrink-0">
            <div className="w-2 h-2 bg-white rounded-full opacity-80 cursor-pointer" title="功能菜单" onClick={() => addLog("info", "点击了微信右上角小程序配置菜单")}></div>
            <div className="w-[1px] h-3.5 bg-white/20"></div>
            <div className="w-3.5 h-3.5 rounded-full border border-white flex items-center justify-center cursor-pointer" title="关闭小程序" onClick={() => addLog("info", "用户关闭了当前小程序")}>
              <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
            </div>
          </div>
        </div>

        {/* Simulated Phone Main Content Area */}
        <div 
          id="simulated-phone-content" 
          className="flex-1 overflow-y-auto bg-white relative pb-16"
        >
          {runtimeError ? (
            <div className="p-4 m-3 bg-red-50 border border-red-200 rounded-xl text-red-700 flex flex-col gap-2">
              <div className="flex items-center gap-1.5 font-bold text-xs">
                <AlertCircle size={14} />
                运行期脚本错误
              </div>
              <p className="text-[10px] font-mono leading-relaxed bg-white/50 p-2 rounded border border-red-100 max-h-48 overflow-y-auto">
                {runtimeError}
              </p>
              <button 
                onClick={bootPageJS} 
                className="mt-1 bg-red-600 hover:bg-red-700 text-white text-[10px] font-medium py-1 px-3 rounded-md self-end transition duration-150 cursor-pointer"
              >
                重新运行 (Reload)
              </button>
            </div>
          ) : (
            parsedNodes.map((node, idx) => (
              <WXMLRenderer key={idx} node={node} />
            ))
          )}
        </div>

        {/* WeChat Simulated Tab Bar */}
        {appConfig.tabBar?.list && appConfig.tabBar.list.length > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-14 bg-white border-t border-zinc-200 flex justify-around items-center select-none z-40 shadow-lg">
            {appConfig.tabBar.list.map((tab: any, idx: number) => {
              const active = activeTab === idx;
              const color = active ? (appConfig.tabBar.selectedColor || "#1AAD19") : (appConfig.tabBar.color || "#7A7E83");
              return (
                <div
                  key={tab.pagePath}
                  onClick={() => {
                    setActiveTab(idx);
                    setActivePage(tab.pagePath);
                    addLog("info", `[Tab] 切换至栏目: ${tab.text} (${tab.pagePath})`);
                  }}
                  className="flex flex-col items-center justify-center flex-1 h-full cursor-pointer transition duration-150 active:bg-zinc-50"
                >
                  <div className="mb-0.5">
                    {renderTabIcon(tab.icon, active)}
                  </div>
                  <span 
                    className="text-[10px] font-medium transition duration-150"
                    style={{ color }}
                  >
                    {tab.text}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
