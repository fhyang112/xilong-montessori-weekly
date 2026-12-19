import React from 'react';
import { X, BookOpen, Compass, ShieldCheck, Home } from 'lucide-react';

export default function EncyclopediaModal({ item, onClose }) {
  if (!item) return null;

  return (
    <div
      className="absolute inset-0 z-40 bg-[#2E322E]/45 backdrop-blur-[2px] flex items-end justify-center animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-h-[82%] bg-[#FAF8F5] rounded-t-[26px] border-t border-[#E6E1D7] shadow-2xl flex flex-col overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 顶部拖拽指示条与标题 */}
        <div className="px-5 pt-3 pb-3.5 bg-white border-b border-[#EFEBE3]">
          <div className="w-9 h-1 rounded-full bg-[#DCD6CB] mx-auto mb-3" />
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#5B7A68] bg-[#EBF0EC] px-2.5 py-0.5 rounded-full mb-1.5">
                <BookOpen className="w-3 h-3" />
                <span>蒙氏教具百科</span>
              </div>
              <h3 className="text-[18px] font-semibold text-[#2E322E] font-serif tracking-wide">
                {item.name}
              </h3>
              <p className="text-[11px] text-[#8E948E] mt-0.5">{item.englishName}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭教具百科"
              className="w-8 h-8 rounded-full bg-[#FAF8F5] border border-[#E6E1D7] flex items-center justify-center text-[#626962] hover:bg-[#EFECE5] transition-colors focus:outline-none"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 正文滚动内容 */}
        <div className="flex-1 overflow-y-auto no-scrollbar px-5 py-4 space-y-3.5">
          {/* 所属领域 & 敏感期 */}
          <div className="bg-white rounded-2xl p-3.5 border border-[#EDE8DF] space-y-2.5">
            <div className="flex items-start gap-2.5">
              <div className="w-7 h-7 rounded-xl bg-[#EBF0EC] flex items-center justify-center shrink-0 mt-0.5">
                <Compass className="w-3.5 h-3.5 text-[#5B7A68]" />
              </div>
              <div>
                <p className="text-[11px] text-[#8E948E]">所属蒙氏领域</p>
                <p className="text-[13px] font-medium text-[#2E322E] mt-0.5">{item.area}</p>
              </div>
            </div>
            <div className="h-[1px] bg-[#F2EEE7]" />
            <div className="flex items-start gap-2.5">
              <div className="w-7 h-7 rounded-xl bg-[#F7EFE7] flex items-center justify-center shrink-0 mt-0.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#C88A55]" />
              </div>
              <div>
                <p className="text-[11px] text-[#8E948E]">对应发育敏感期</p>
                <p className="text-[13px] font-medium text-[#2E322E] mt-0.5">
                  {item.sensitivePeriod}
                </p>
              </div>
            </div>
          </div>

          {/* 家长听得懂的发育价值 */}
          <div className="bg-white rounded-2xl p-4 border border-[#EDE8DF]">
            <p className="text-[12px] font-semibold text-[#5B7A68] mb-1.5 tracking-wide">
              为什么在教室练这个？
            </p>
            <p className="text-[13.5px] leading-[1.75] text-[#3A3F3A]">{item.parentValue}</p>
          </div>

          {/* 错误控制机制 */}
          <div className="bg-white rounded-2xl p-4 border border-[#EDE8DF]">
            <p className="text-[12px] font-semibold text-[#C88A55] mb-1.5 tracking-wide">
              教具自带的「自我纠错」设计
            </p>
            <p className="text-[13px] leading-[1.72] text-[#4C524C]">{item.errorControl}</p>
          </div>

          {/* 在家怎么延展 */}
          <div className="bg-[#EBF0EC]/65 rounded-2xl p-3.5 border border-[#5B7A68]/15 flex items-start gap-2.5">
            <Home className="w-4 h-4 text-[#5B7A68] shrink-0 mt-0.5" />
            <div>
              <p className="text-[12px] font-semibold text-[#466151] mb-1">在家延伸小提示</p>
              <p className="text-[12.5px] leading-[1.68] text-[#45564C]">{item.homeTip}</p>
            </div>
          </div>
        </div>

        {/* 底部按钮 */}
        <div className="px-5 py-3 bg-white border-t border-[#EFEBE3]">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-[#5B7A68] text-white text-[13.5px] font-medium hover:bg-[#4E6B5A] active:scale-[0.99] transition-all focus:outline-none"
          >
            知道了，返回周报
          </button>
        </div>
      </div>
    </div>
  );
}
