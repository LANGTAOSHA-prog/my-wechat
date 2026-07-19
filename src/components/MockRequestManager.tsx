import React, { useState } from "react";
import { MockEndpoint } from "../types";
import { Globe, Plus, Trash2, Edit2, Play, Check, Copy, HelpCircle, Power, CheckCircle, AlertCircle, Info, RefreshCw } from "lucide-react";

interface MockRequestManagerProps {
  mockEndpoints: MockEndpoint[];
  setMockEndpoints: React.Dispatch<React.SetStateAction<MockEndpoint[]>>;
}

export default function MockRequestManager({
  mockEndpoints,
  setMockEndpoints
}: MockRequestManagerProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form Fields
  const [url, setUrl] = useState("");
  const [method, setMethod] = useState<'GET' | 'POST' | 'PUT' | 'DELETE'>("GET");
  const [statusCode, setStatusCode] = useState(200);
  const [responseBody, setResponseBody] = useState("");
  const [description, setDescription] = useState("");

  // Testing Fields
  const [testEndpointId, setTestEndpointId] = useState<string>("");
  const [testResult, setTestResult] = useState<any | null>(null);
  const [testLoading, setTestLoading] = useState(false);

  // Copy helper
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyCode = (ep: MockEndpoint) => {
    const codeSnippet = `wx.request({
  url: '${ep.url}',
  method: '${ep.method}',
  success: function(res) {
    console.log("请求成功，状态码:", res.statusCode);
    console.log("返回数据:", res.data);
  },
  fail: function(err) {
    console.error("请求失败:", err);
  }
});`;
    navigator.clipboard.writeText(codeSnippet);
    setCopiedId(ep.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleToggleEnabled = (id: string) => {
    setMockEndpoints(prev =>
      prev.map(ep => (ep.id === id ? { ...ep, enabled: !ep.enabled } : ep))
    );
  };

  const handleDelete = (id: string) => {
    if (confirm("确定要删除此 Mock 接口吗？")) {
      setMockEndpoints(prev => prev.filter(ep => ep.id !== id));
      if (testEndpointId === id) {
        setTestResult(null);
        setTestEndpointId("");
      }
    }
  };

  const handleEdit = (ep: MockEndpoint) => {
    setEditingId(ep.id);
    setUrl(ep.url);
    setMethod(ep.method);
    setStatusCode(ep.statusCode);
    setResponseBody(ep.responseBody);
    setDescription(ep.description || "");
    setShowAddForm(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    // Validate response body JSON
    if (responseBody.trim()) {
      try {
        JSON.parse(responseBody);
      } catch (e) {
        alert("JSON 格式不正确，请检查！");
        return;
      }
    }

    if (editingId) {
      // Edit
      setMockEndpoints(prev =>
        prev.map(ep =>
          ep.id === editingId
            ? {
                ...ep,
                url: url.trim(),
                method,
                statusCode,
                responseBody: responseBody || "{}",
                description: description.trim()
              }
            : ep
        )
      );
      setEditingId(null);
    } else {
      // Add
      const newEp: MockEndpoint = {
        id: Math.random().toString(36).substr(2, 9),
        url: url.trim(),
        method,
        statusCode,
        responseBody: responseBody || "{}",
        description: description.trim(),
        enabled: true
      };
      setMockEndpoints(prev => [...prev, newEp]);
    }

    // Reset Form
    setUrl("");
    setMethod("GET");
    setStatusCode(200);
    setResponseBody("");
    setDescription("");
    setShowAddForm(false);
  };

  const executeTest = () => {
    const ep = mockEndpoints.find(item => item.id === testEndpointId);
    if (!ep) return;

    setTestLoading(true);
    setTestResult(null);

    setTimeout(() => {
      if (!ep.enabled) {
        setTestResult({
          status: "disabled",
          message: "该 Mock 接口目前已被禁用。在模拟器中发起此请求将回源真实网络。"
        });
        setTestLoading(false);
        return;
      }

      let parsed: any;
      let isJson = true;
      try {
        parsed = JSON.parse(ep.responseBody);
      } catch {
        parsed = ep.responseBody;
        isJson = false;
      }

      setTestResult({
        status: ep.statusCode,
        isJson,
        data: parsed,
        headers: {
          "content-type": "application/json",
          "server": "WeChat-Mock-Simulator-Engine/1.0",
          "cache-control": "no-cache"
        }
      });
      setTestLoading(false);
    }, 400);
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden shadow-xl" style={{ contentVisibility: "auto" }}>
      {/* Header */}
      <div className="p-4 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between shrink-0 select-none">
        <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
          <Globe size={15} className="text-sky-400" />
          网络接口 Mock 模拟器 (Mock API)
        </h3>
        <button
          onClick={() => {
            setEditingId(null);
            setUrl("");
            setMethod("GET");
            setStatusCode(200);
            setResponseBody("");
            setDescription("");
            setShowAddForm(true);
          }}
          className="flex items-center gap-1 px-2.5 py-1 bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-bold rounded-lg transition cursor-pointer shadow-md"
        >
          <Plus size={12} />
          <span>添加 Mock</span>
        </button>
      </div>

      {/* Main Form Overlay Modal */}
      {showAddForm && (
        <div className="absolute inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center z-[100] p-4 overflow-y-auto">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 max-w-md w-full shadow-2xl flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <Globe size={16} className="text-sky-400" />
              {editingId ? "编辑 Mock 网络请求" : "新建 Mock 网络请求"}
            </h3>
            
            <form onSubmit={handleSave} className="flex flex-col gap-3.5">
              <div className="grid grid-cols-3 gap-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] text-zinc-400">请求方法</label>
                  <select
                    value={method}
                    onChange={(e: any) => setMethod(e.target.value)}
                    className="bg-zinc-950 text-white text-xs border border-zinc-800 rounded-lg p-2 outline-none"
                  >
                    <option value="GET">GET</option>
                    <option value="POST">POST</option>
                    <option value="PUT">PUT</option>
                    <option value="DELETE">DELETE</option>
                  </select>
                </div>
                <div className="col-span-2 flex flex-col gap-1.5">
                  <label className="text-[11px] text-zinc-400">请求路径 (或完整URL)</label>
                  <input
                    type="text"
                    required
                    placeholder="https://api.shop.com/goods"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="bg-zinc-950 text-white text-xs border border-zinc-800 rounded-lg p-2 outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] text-zinc-400">HTTP 状态码</label>
                  <input
                    type="number"
                    required
                    value={statusCode}
                    onChange={(e) => setStatusCode(parseInt(e.target.value) || 200)}
                    className="bg-zinc-950 text-white text-xs border border-zinc-800 rounded-lg p-2 outline-none"
                  />
                </div>
                <div className="col-span-2 flex flex-col gap-1.5">
                  <label className="text-[11px] text-zinc-400">接口描述</label>
                  <input
                    type="text"
                    placeholder="例如: 获取潮牌小店精选商品列表数据"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="bg-zinc-950 text-white text-xs border border-zinc-800 rounded-lg p-2 outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] text-zinc-400">响应体 (JSON 字符串)</label>
                  <span className="text-[9px] text-zinc-600">必须是合法的 JSON 对象或数组</span>
                </div>
                <textarea
                  placeholder={`{\n  "status": "ok",\n  "data": []\n}`}
                  value={responseBody}
                  onChange={(e) => setResponseBody(e.target.value)}
                  className="bg-zinc-950 text-zinc-300 font-mono text-[11px] border border-zinc-800 rounded-lg p-3 outline-none focus:border-sky-500 h-36 resize-none tab-size-2"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2 border-t border-zinc-850">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs rounded-lg cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold rounded-lg cursor-pointer"
                >
                  保存 Mock 接口
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Body Area */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        
        {/* Endpoints List */}
        <div className="space-y-2.5">
          <span className="text-[10px] text-zinc-500 font-bold block uppercase tracking-wider">
            配置的 Mock 接口 ({mockEndpoints.length})
          </span>

          {mockEndpoints.length === 0 ? (
            <div className="p-6 bg-zinc-900/40 rounded-xl border border-zinc-850 flex flex-col items-center text-center gap-2">
              <Globe size={18} className="text-zinc-700" />
              <p className="text-xs text-zinc-400">当前没有配置任何 Mock 接口</p>
              <button
                onClick={() => setShowAddForm(true)}
                className="text-[10px] text-sky-400 font-medium hover:underline cursor-pointer"
              >
                点此添加第一个 Mock 接口
              </button>
            </div>
          ) : (
            mockEndpoints.map(ep => (
              <div
                key={ep.id}
                className={`p-3 bg-zinc-900 border border-zinc-850 rounded-xl flex flex-col gap-2 transition duration-200 hover:border-zinc-750 ${
                  ep.enabled ? "" : "opacity-60"
                }`}
              >
                <div className="flex items-start justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase font-mono ${
                        ep.method === "GET"
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          : ep.method === "POST"
                          ? "bg-sky-500/10 text-sky-400 border border-sky-500/20"
                          : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                      }`}
                    >
                      {ep.method}
                    </span>
                    <span className="text-xs font-bold font-mono text-zinc-100 break-all select-all">
                      {ep.url}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    {/* Enable Toggle Switch */}
                    <button
                      onClick={() => handleToggleEnabled(ep.id)}
                      className={`p-1 rounded transition cursor-pointer ${
                        ep.enabled ? "text-emerald-400 hover:bg-zinc-800" : "text-zinc-600 hover:bg-zinc-800"
                      }`}
                      title={ep.enabled ? "禁用接口 Mock" : "启用接口 Mock"}
                    >
                      <Power size={12} />
                    </button>
                    
                    {/* Copy Code snippet */}
                    <button
                      onClick={() => handleCopyCode(ep)}
                      className="p-1 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded transition cursor-pointer"
                      title="复制 wx.request 模板代码"
                    >
                      {copiedId === ep.id ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                    </button>

                    {/* Edit */}
                    <button
                      onClick={() => handleEdit(ep)}
                      className="p-1 text-zinc-400 hover:text-sky-400 hover:bg-zinc-800 rounded transition cursor-pointer"
                      title="编辑 Mock"
                    >
                      <Edit2 size={12} />
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => handleDelete(ep.id)}
                      className="p-1 text-zinc-500 hover:text-red-400 hover:bg-zinc-800 rounded transition cursor-pointer"
                      title="删除 Mock"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-zinc-850/60 pt-2 text-[10px] text-zinc-400">
                  <span className="truncate flex-1" title={ep.description}>
                    {ep.description || "暂无描述"}
                  </span>
                  <span className="font-mono text-[9px] bg-zinc-800/80 text-zinc-300 px-1.5 py-0.5 rounded shrink-0">
                    STATUS: {ep.statusCode}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Quick Interface Tester */}
        {mockEndpoints.length > 0 && (
          <div className="p-3 bg-zinc-900 border border-zinc-850 rounded-xl flex flex-col gap-3">
            <span className="text-[10px] text-zinc-500 font-bold block uppercase tracking-wider">
              ⚡ 实时接口模拟测试器
            </span>
            
            <div className="flex gap-2">
              <select
                value={testEndpointId}
                onChange={(e) => {
                  setTestEndpointId(e.target.value);
                  setTestResult(null);
                }}
                className="flex-1 bg-zinc-950 text-white text-xs border border-zinc-800 rounded-lg p-2 outline-none"
              >
                <option value="">-- 选择要测试的 Mock 接口 --</option>
                {mockEndpoints.map(item => (
                  <option key={item.id} value={item.id}>
                    [{item.method}] {item.url}
                  </option>
                ))}
              </select>

              <button
                onClick={executeTest}
                disabled={testLoading || !testEndpointId}
                className="bg-sky-600 hover:bg-sky-500 disabled:bg-zinc-850 disabled:text-zinc-600 text-white px-3 py-2 text-xs font-bold rounded-lg flex items-center gap-1.5 transition cursor-pointer"
              >
                {testLoading ? (
                  <RefreshCw size={12} className="animate-spin" />
                ) : (
                  <Play size={12} />
                )}
                <span>测试</span>
              </button>
            </div>

            {/* Test response panel */}
            {testResult && (
              <div className="bg-zinc-950 border border-zinc-850 rounded-lg overflow-hidden flex flex-col">
                <div className="px-3 py-1.5 bg-zinc-900 border-b border-zinc-850 flex items-center justify-between text-[10px] font-mono">
                  <span className="text-zinc-400">RESPONSE</span>
                  {testResult.status === "disabled" ? (
                    <span className="text-amber-500">DISABLED</span>
                  ) : (
                    <span className={testResult.status >= 200 && testResult.status < 300 ? "text-emerald-500" : "text-red-500"}>
                      HTTP {testResult.status}
                    </span>
                  )}
                </div>

                <div className="p-3 max-h-48 overflow-y-auto text-[10px] font-mono whitespace-pre-wrap leading-normal">
                  {testResult.status === "disabled" ? (
                    <div className="text-amber-400/85 leading-relaxed">
                      {testResult.message}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="text-zinc-600 border-b border-zinc-900 pb-1.5">
                        {Object.entries(testResult.headers).map(([k, v]: any) => (
                          <div key={k}>{k}: {v}</div>
                        ))}
                      </div>
                      <div className="text-zinc-300">
                        {testResult.isJson ? (
                          JSON.stringify(testResult.data, null, 2)
                        ) : (
                          testResult.data
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Documentation Tip Panel */}
        <div className="p-3 bg-zinc-900/40 rounded-xl border border-zinc-850/60 flex items-start gap-2">
          <Info size={14} className="text-sky-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-zinc-300 block">如何使用 Mock 接口？</span>
            <p className="text-[9px] text-zinc-500 leading-relaxed">
              在小程序的任一 <code>.js</code> 文件中，使用标准的 <code>wx.request</code> 调用 Mock 地址。WXML 虚拟机将会自动拦截该请求，并返回你配置的响应体，无需真正的后端云服务！
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
