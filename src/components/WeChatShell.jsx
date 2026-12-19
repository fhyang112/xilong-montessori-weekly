import React from 'react';
import { Wifi, Signal, BatteryFull, Leaf, Sparkles, UserRound, ClipboardCheck } from 'lucide-react';

export default function WeChatShell({
  role,
  onRoleChange,
  pureMode = false,
  navTitle,
  navSubtitle,
  children,
  toast,
  pendingBadgeCount = 0
}) {
  return (
    <div className="min-h-[100dvh] md:min-h-screen w-full bg-[#FAF8F5] md:bg-[#ECE8E0] md:py-4 md:px-4 flex flex-col items-center justify-start relative overflow-x-hidden">
      {/* 桌面端背景微妙纹理氛围 */}
      <div
        className="pointer-events-none hidden md:block fixed inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 15%, rgba(91,122,104,0.09) 0%, transparent 42%), radial-gradient(circle at 82% 80%, rgba(200,138,85,0.10) 0%, transparent 45%)'
        }}
      />

      {/* 桌面端手机框外部上方：产品标语 + 角色切换器 */}
      {!pureMode && (
        <div className="hidden md:flex relative z-10 w-full max-w-[540px] mb-3.5 flex-col items-center gap-2">
          <div className="flex items-center gap-2 text-[#5B7A68]">
            <Leaf className="w-4 h-4" strokeWidth={2} />
            <span className="text-xs font-medium tracking-[0.14em] uppercase">
              曦龙蒙台梭利之家 · AI 成长周报小程序原型
            </span>
          </div>

          {/* 角色一键切换器 */}
          <div className="w-full bg-white/85 backdrop-blur-md p-1.5 rounded-2xl border border-[#DFDBD2] shadow-card flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onRoleChange('parent')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-[12.5px] font-medium whitespace-nowrap transition-all duration-200 focus:outline-none ${
                role === 'parent'
                  ? 'bg-[#5B7A68] text-white shadow-sm'
                  : 'text-[#626962] hover:bg-[#FAF8F5] hover:text-[#2E322E]'
              }`}
            >
              <UserRound className="w-4 h-4 shrink-0" strokeWidth={1.9} />
              <span>家长端（看周报 &amp; 存长图）</span>
            </button>

            <button
              type="button"
              onClick={() => onRoleChange('teacher')}
              className={`relative flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-[12.5px] font-medium whitespace-nowrap transition-all duration-200 focus:outline-none ${
                role === 'teacher'
                  ? 'bg-[#5B7A68] text-white shadow-sm'
                  : 'text-[#626962] hover:bg-[#FAF8F5] hover:text-[#2E322E]'
              }`}
            >
              <ClipboardCheck className="w-4 h-4 shrink-0" strokeWidth={1.9} />
              <span>老师端（2分钟录入 &amp; 周五审核）</span>
              {pendingBadgeCount > 0 && (
                <span className="ml-0.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-semibold bg-[#F59E0B] text-white shrink-0">
                  {pendingBadgeCount}
                </span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* 手机端：全屏沉浸 100dvh；桌面端：375px x 812px 微信小程序手机视口容器 */}
      <div className="relative z-10 w-full h-[100dvh] md:w-[375px] md:h-[812px] bg-[#FAF8F5] md:rounded-[42px] md:border-[8px] md:border-[#2C2F2C] md:shadow-phone overflow-hidden flex flex-col shrink-0">
        {/* 手机端专属紧凑角色切换条（微信内打开时支持一键体验家长/老师双视角；pureMode=true 时隐藏） */}
        {!pureMode && (
          <div className="md:hidden shrink-0 bg-[#F3EFE8] border-b border-[#E6E0D5] px-3 py-1.5 flex items-center justify-between gap-2 select-none">
            <span className="text-[11px] font-medium text-[#5B7A68] truncate">
              体验视角
            </span>
            <div className="bg-white p-0.5 rounded-xl border border-[#E2DDD3] flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => onRoleChange('parent')}
                className={`px-2.5 py-1 rounded-lg text-[11.5px] font-medium transition-all focus:outline-none ${
                  role === 'parent'
                    ? 'bg-[#5B7A68] text-white shadow-sm'
                    : 'text-[#626962]'
                }`}
              >
                家长端
              </button>
              <button
                type="button"
                onClick={() => onRoleChange('teacher')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11.5px] font-medium transition-all focus:outline-none ${
                  role === 'teacher'
                    ? 'bg-[#5B7A68] text-white shadow-sm'
                    : 'text-[#626962]'
                }`}
              >
                <span>老师端</span>
                {pendingBadgeCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[15px] h-[15px] px-1 rounded-full text-[9.5px] font-semibold bg-[#F59E0B] text-white">
                    {pendingBadgeCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        )}

        {/* 顶部状态栏（仅桌面端展示） + 微信小程序导航栏（严格预留胶囊安全区） */}
        <header className="shrink-0 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#EAE5DC]/70 z-20 select-none">
          {/* 桌面端模拟 iOS 系统状态栏 (38px) */}
          <div className="hidden md:flex h-[38px] px-6 pt-2 items-center justify-between text-[#2E322E]">
            <span className="text-[13px] font-semibold tracking-tight">16:00</span>
            <div className="w-[82px] h-[22px] rounded-full bg-[#1F211F] opacity-90" />
            <div className="flex items-center gap-1.5 text-[#2E322E]">
              <Signal className="w-3.5 h-3.5" strokeWidth={2.2} />
              <Wifi className="w-3.5 h-3.5" strokeWidth={2.2} />
              <BatteryFull className="w-4 h-4" strokeWidth={2.2} />
            </div>
          </div>

          {/* 小程序导航栏 (44px) - 右侧为微信胶囊预留安全区，严禁重叠 */}
          <div className="h-[44px] px-3.5 flex items-center justify-between relative">
            {/* 左侧园所小徽标 */}
            <div className="flex items-center gap-1.5 min-w-0 pr-2 max-w-[248px]">
              <div className="w-6 h-6 rounded-full bg-[#EBF0EC] border border-[#5B7A68]/20 flex items-center justify-center shrink-0">
                <Leaf className="w-3.5 h-3.5 text-[#5B7A68]" strokeWidth={2} />
              </div>
              <div className="min-w-0 leading-tight">
                <h1 className="text-[14px] font-semibold text-[#2E322E] truncate">
                  {navTitle}
                </h1>
                {navSubtitle && (
                  <p className="text-[10px] text-[#7B827B] truncate">{navSubtitle}</p>
                )}
              </div>
            </div>

            {/* 微信小程序右上角标准胶囊占位（宽 87px 高 30px，严禁被重叠） */}
            <div
              aria-label="微信小程序右上角胶囊"
              className="w-[87px] h-[30px] rounded-full bg-white/80 border border-[#D9D4CA] flex items-center justify-between px-3 shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
            >
              <div className="flex items-center gap-[3px]">
                <span className="w-[3.5px] h-[3.5px] rounded-full bg-[#2E322E]" />
                <span className="w-[4.5px] h-[4.5px] rounded-full bg-[#2E322E]" />
                <span className="w-[3.5px] h-[3.5px] rounded-full bg-[#2E322E]" />
              </div>
              <span className="w-[1px] h-[14px] bg-[#DCD7CE]" />
              <div className="w-[15px] h-[15px] rounded-full border-[1.6px] border-[#2E322E] flex items-center justify-center">
                <span className="w-[5px] h-[5px] rounded-full bg-[#2E322E]" />
              </div>
            </div>
          </div>
        </header>

        {/* 主内容视口区 */}
        <main className="flex-1 relative overflow-hidden flex flex-col">
          {children}
        </main>

        {/* 底部 Home Indicator 安全条（桌面端显示拟真条；手机端适配 safe-area） */}
        <div
          className="shrink-0 bg-[#FAF8F5] flex items-center justify-center pointer-events-none md:h-[18px]"
          style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        >
          <div className="hidden md:block w-[116px] h-[4px] rounded-full bg-[#2E322E]/18" />
        </div>

        {/* 手机内全局 Toast 轻提示 */}
        {toast && (
          <div className="pointer-events-none absolute top-[96px] md:top-[96px] left-4 right-4 z-50 flex justify-center animate-fade-in">
            <div className="bg-[#2E322E]/92 backdrop-blur-md text-white text-[12px] leading-snug px-4 py-2.5 rounded-2xl shadow-lg flex items-center gap-2 max-w-[320px]">
              <Sparkles className="w-3.5 h-3.5 text-[#D8B48B] shrink-0" />
              <span>{toast}</span>
            </div>
          </div>
        )}
      </div>

      {/* 桌面端底部极简演示提示 */}
      {!pureMode && (
        <p className="hidden md:block relative z-10 mt-3 text-[11px] text-[#7D7A72] text-center max-w-[380px] leading-relaxed">
          交互提示：家长端可切换周次、点击正文下划线教具查看百科、回复老师及生成长图；老师端支持模拟语音/传图、处理重名与漏提标黄并一键模拟群发。
        </p>
      )}
    </div>
  );
}
