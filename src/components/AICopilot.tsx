import React, { useState } from "react";
import { ProjectFiles } from "../types";
import { Send, Sparkles, Loader2, RefreshCw, AlertCircle, HelpCircle, FileCheck, HelpCircle as Help } from "lucide-react";

interface AICopilotProps {
  files: ProjectFiles;
  setFiles: React.Dispatch<React.SetStateAction<ProjectFiles>>;
  activeFile: string;
  setActiveFile: (file: string) => void;
  setActivePage: (page: string) => void;
}

interface Message {
  role: "user" | "assistant";
  text: string;
}

export default function AICopilot({
  files,
  setFiles,
  activeFile,
  setActiveFile,
  setActivePage
}: AICopilotProps) {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      text: "你好！我是你的微信小程序 AI 助手。你可以直接用中文告诉我你想修改什么、添加什么功能，或者点击下方快捷键让我为你编写：\n\n- '在待办列表中添加高亮截止时间'\n- '新开一个抽奖小活动页并挂载到 tab 导航'\n- '帮我把商城的色调统一改成高级藏青色'"
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const suggestedPrompts = [
    { title: "🎨 商城改版为天空蓝", text: "把商城主页的全局色调都改造成清爽的天空蓝主题，并更新按钮背景色和阴影" },
    { title: "⏰ 待办添加重要星标", text: "在待办事项列表的每个 item 旁增加一个‘重要’星标，点击可以点亮高亮，并按照重要性自动置顶" },
    { title: "🎁 新增积分抽奖页面", text: "在项目中创建一个 pages/lottery/lottery 页面作为积分大转盘抽奖，并配置在 app.json 中注册" },
    { title: "🔍 增加商品标签分类", text: "在商城主页增加 4 个独立的商品筛选标签页，并用 JS 完善点击切换商品的显示逻辑" }
  ];

  const handleSendPrompt = async (inputPrompt: string) => {
    if (!inputPrompt.trim() || loading) return;

    setError(null);
    setLoading(true);

    // Save user message
    setMessages(prev => [...prev, { role: "user", text: inputPrompt }]);
    setPrompt("");

    try {
      const response = await fetch("/api/gemini/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: inputPrompt,
          currentFiles: files,
          activeFile,
          action: "chat_copilot"
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "请求失败");
      }

      const result = await response.json();

      if (result.error) {
        throw new Error(result.error);
      }

      // Merge generated files back to files state
      if (result.files && Array.isArray(result.files)) {
        setFiles(prev => {
          const next = { ...prev };
          result.files.forEach((file: { path: string; content: string }) => {
            next[file.path] = file.content;
          });
          return next;
        });

        // If a file matches our activeFile or is a newly created .wxml, switch to it
        const firstFile = result.files[0]?.path;
        if (firstFile) {
          setActiveFile(firstFile);
          // If firstFile belongs to a page, auto transition to it
          const matchPage = firstFile.match(/^(pages\/[^/]+\/[^/]+)\.(wxml|js|wxss|json)$/);
          if (matchPage) {
            setActivePage(matchPage[1]);
          }
        }
      }

      setMessages(prev => [...prev, { role: "assistant", text: result.explanation || "修改完成了！可以在手机模拟器中查看最新效果。" }]);

    } catch (e: any) {
      console.error(e);
      setError(e.message);
      setMessages(prev => [...prev, { role: "assistant", text: `❌ 重构出错啦: ${e.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden shadow-xl" style={{ contentVisibility: "auto" }}>
      {/* Header */}
      <div className="p-4 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between shrink-0">
        <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
          <Sparkles size={15} className="text-emerald-400 animate-pulse" />
          AI 小程序研发协同 (AI Copilot)
        </h3>
      </div>

      {/* Chat History Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex flex-col gap-1 max-w-[85%] ${
              msg.role === "user" ? "ml-auto items-end" : "mr-auto items-start"
            }`}
          >
            <span className="text-[9px] text-zinc-500 font-medium uppercase font-mono">
              {msg.role === "user" ? "You" : "WeChat AI"}
            </span>
            <div
              className={`p-3 rounded-xl text-xs leading-relaxed whitespace-pre-wrap ${
                msg.role === "user"
                  ? "bg-emerald-600 text-white rounded-tr-none shadow-md"
                  : "bg-zinc-900 text-zinc-200 border border-zinc-850 rounded-tl-none"
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-start gap-2 max-w-[85%] mr-auto flex-col">
            <span className="text-[9px] text-zinc-500 font-medium uppercase font-mono">WeChat AI</span>
            <div className="p-3.5 bg-zinc-900 border border-zinc-850 rounded-xl rounded-tl-none flex items-center gap-2 text-xs text-zinc-300 shadow-md">
              <Loader2 size={14} className="text-emerald-500 animate-spin" />
              <span>AI 正在思考并重构小程序代码，更新中...</span>
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 bg-red-950/40 border border-red-900/50 rounded-xl flex items-start gap-2.5">
            <AlertCircle size={14} className="text-red-400 shrink-0 mt-0.5" />
            <div className="flex flex-col gap-1">
              <span className="text-xs font-bold text-red-200">AI 编译出错</span>
              <p className="text-[10px] text-red-300 leading-relaxed">
                {error}
              </p>
              <p className="text-[9px] text-zinc-500 leading-relaxed mt-1">
                提示：若为 API Key 未配置，请前往右上角 <b>Settings &gt; Secrets</b> 中粘贴有效的 GEMINI_API_KEY。
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Suggested Prompts Grid */}
      {messages.length === 1 && !loading && (
        <div className="p-3 bg-zinc-900/30 border-t border-zinc-900 shrink-0">
          <span className="text-[10px] text-zinc-500 font-bold block mb-2 uppercase tracking-wide">
            💡 推荐创意实验：
          </span>
          <div className="grid grid-cols-2 gap-2">
            {suggestedPrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSendPrompt(p.text)}
                className="p-2 bg-zinc-900 hover:bg-zinc-850 border border-zinc-850 hover:border-zinc-750 text-left rounded-lg text-[10px] transition duration-150 cursor-pointer"
              >
                <span className="font-bold text-zinc-200 block mb-0.5">{p.title}</span>
                <span className="text-zinc-500 line-clamp-1">{p.text}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Form Bar */}
      <div className="p-3 bg-zinc-900 border-t border-zinc-800 shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendPrompt(prompt);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            placeholder="告诉我你想开发的新功能或修改方案..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={loading}
            className="flex-1 bg-zinc-950 text-white text-xs border border-zinc-800 rounded-lg px-3 py-2.5 outline-none focus:border-emerald-500 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-800 text-white p-2.5 rounded-lg flex items-center justify-center transition duration-150 cursor-pointer disabled:cursor-not-allowed shadow-md shrink-0"
          >
            {loading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
          </button>
        </form>
      </div>
    </div>
  );
}
