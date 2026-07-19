import React from "react";
import { ProjectFiles } from "../types";
import { Copy, Plus, Sparkles, Layout, Type, HelpCircle, HardDrive, Square, Tag, Columns } from "lucide-react";

interface ComponentDrawerProps {
  files: ProjectFiles;
  setFiles: React.Dispatch<React.SetStateAction<ProjectFiles>>;
  activeFile: string;
}

interface ComponentItem {
  name: string;
  category: string;
  icon: React.ReactNode;
  description: string;
  code: string;
}

export default function ComponentDrawer({
  files,
  setFiles,
  activeFile
}: ComponentDrawerProps) {
  const isWxml = activeFile.endsWith(".wxml");

  const components: ComponentItem[] = [
    {
      name: "主标题排版组",
      category: "排版与文本",
      icon: <Type size={16} className="text-sky-500" />,
      description: "标准的带副标题的主体排版布局组合。",
      code: `<view class="header">
  <text class="title">今日主标题</text>
  <text class="subtitle">这是一段描述副标题文本，支持数据绑定 {{subtitle}}</text>
</view>`
    },
    {
      name: "分类导航栏 (Tabs)",
      category: "导航布局",
      icon: <Columns size={16} className="text-teal-500" />,
      description: "标准的四列横向分类导航选择菜单。",
      code: `<view class="category-grid">
  <view class="cat-item {{activeCat === 'all' ? 'active' : ''}}" bindtap="changeCat" data-cat="all">全部</view>
  <view class="cat-item {{activeCat === 'shoes' ? 'active' : ''}}" bindtap="changeCat" data-cat="shoes">类别一</view>
  <view class="cat-item {{activeCat === 'clothes' ? 'active' : ''}}" bindtap="changeCat" data-cat="clothes">类别二</view>
  <view class="cat-item {{activeCat === 'bags' ? 'active' : ''}}" bindtap="changeCat" data-cat="bags">类别三</view>
</view>`
    },
    {
      name: "AI 智能渐变面板",
      category: "容器组件",
      icon: <Sparkles size={16} className="text-indigo-500" />,
      description: "常用于广告、AI助手分析等酷炫色彩渐变卡片。",
      code: `<view class="banner-box" style="background: linear-gradient(135deg, #1890ff, #38bdf8);">
  <view class="banner-title">🤖 AI 智能生活出行建议</view>
  <view class="banner-desc">建议穿着轻便短袖，携带好雨伞，紫外线指数中等。</view>
</view>`
    },
    {
      name: "信息展示列表组",
      category: "列表与循环",
      icon: <Layout size={16} className="text-amber-500" />,
      description: "支持 wx:for 数据项循环遍历渲染的标准展示容器。",
      code: `<view class="list-section">
  <view class="section-title">我的列表数据 ({{items.length}})</view>
  <block wx:if="{{items.length === 0}}">
    <view class="empty-tip">暂无数据内容</view>
  </block>
  <block wx:for="{{items}}" wx:key="id">
    <view class="todo-item">
      <view class="todo-text-group">
        <view class="checkbox"></view>
        <text class="todo-text">{{item.text}}</text>
      </view>
      <button class="delete-btn" bindtap="deleteItem" data-id="{{item.id}}">删除</button>
    </view>
  </block>
</view>`
    },
    {
      name: "输入框与按钮组",
      category: "表单互动",
      icon: <Square size={16} className="text-emerald-500" />,
      description: "左右排版的标准表单输入反馈组合。",
      code: `<view class="input-section">
  <input class="todo-input" placeholder="请输入任意内容..." value="{{inputValue}}" bindinput="onInputChange" />
  <button class="add-btn" bindtap="onSubmit">提交</button>
</view>`
    },
    {
      name: "微信高饱和度交互按钮",
      category: "基础组件",
      icon: <Tag size={16} className="text-rose-500" />,
      description: "微信规范标准圆角绿色/红色/蓝色互动按钮。",
      code: `<button class="add-btn" style="background-color: #07C160; color: #ffffff;" bindtap="handleTap">
  微信授权并点击
</button>`
    }
  ];

  const handleInsertComponent = (code: string) => {
    if (!isWxml) return;
    setFiles(prev => {
      const currentContent = prev[activeFile] || "";
      return {
        ...prev,
        [activeFile]: currentContent + "\n\n" + code
      };
    });
  };

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    alert("组件代码已成功复制至剪贴板！");
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden shadow-xl" style={{ contentVisibility: "auto" }}>
      <div className="p-4 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between">
        <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
          <Layout size={15} className="text-emerald-500" />
          可视化组件库 (WXML Blocks)
        </h3>
      </div>

      {!isWxml && (
        <div className="p-4 m-3 bg-zinc-900/60 rounded-lg border border-zinc-850 flex items-start gap-2.5">
          <HelpCircle size={15} className="text-amber-500 shrink-0 mt-0.5" />
          <p className="text-[11px] text-zinc-400 leading-relaxed">
            组件库目前仅支持 <b>WXML 布局文件</b>。请在上方编辑器中切换打开任意名以 <code>.wxml</code> 结尾的文件（如 <code>pages/index/index.wxml</code>），即可开启免代码可视化快捷插入！
          </p>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {components.map((comp, idx) => (
          <div
            key={idx}
            className={`p-3 bg-zinc-900 border border-zinc-850 rounded-xl flex flex-col gap-2 transition duration-200 ${
              isWxml ? "hover:border-emerald-500/50" : "opacity-75"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-bold text-white">
                {comp.icon}
                {comp.name}
              </span>
              <span className="text-[9px] bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded-md uppercase">
                {comp.category}
              </span>
            </div>
            <p className="text-[10px] text-zinc-400 leading-relaxed">
              {comp.description}
            </p>
            <div className="flex items-center justify-end gap-2 mt-1">
              <button
                onClick={() => copyToClipboard(comp.code)}
                className="p-1 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded transition cursor-pointer"
                title="复制组件代码"
              >
                <Copy size={12} />
              </button>
              {isWxml && (
                <button
                  onClick={() => handleInsertComponent(comp.code)}
                  className="flex items-center gap-1 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold rounded-md transition cursor-pointer"
                  title="插入到文件底部"
                >
                  <Plus size={11} />
                  <span>添加至 WXML</span>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
