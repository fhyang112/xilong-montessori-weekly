import React, { useState } from 'react';
import { X, Download, Leaf, Check, ArrowRight, Sparkles } from 'lucide-react';
import MontessoriPhoto from './MontessoriPhoto';

export default function PosterModal({ open, weekData, onClose, onSaved }) {
  const [saving, setSaving] = useState(false);
  const [savedDone, setSavedDone] = useState(false);

  if (!open || !weekData) return null;

  const fullText = weekData.observationSegments.map((s) => s.content).join('');

  const handleSave = () => {
    if (saving) return;
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setSavedDone(true);
      onSaved();
      setTimeout(() => setSavedDone(false), 2200);
    }, 550);
  };

  return (
    <div
      className="absolute inset-0 z-40 bg-[#1F221F]/70 backdrop-blur-[3px] flex flex-col animate-fade-in"
      onClick={onClose}
    >
      {/* 顶部控制栏 */}
      <div
        className="px-4 pt-3 pb-2 flex items-center justify-between text-white shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#E5C49F]" />
          <span className="text-[12.5px] font-medium tracking-wide">
            高清成长长图预览（可上下滑动）
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="关闭长图预览"
          className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4 text-white" />
        </button>
      </div>

      {/* 杂志级竖版长图主体预览区 */}
      <div
        className="flex-1 overflow-y-auto no-scrollbar px-4 pb-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#FAF8F5] rounded-[22px] overflow-hidden shadow-2xl border border-[#E7E1D6]">
          {/* 报头：园所 Logo 与期数 */}
          <div className="px-5 pt-5 pb-4 bg-gradient-to-b from-[#F3EFE7] to-[#FAF8F5] border-b border-[#EAE4D9]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-[#5B7A68] text-white flex items-center justify-center">
                  <Leaf className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="text-[12px] font-semibold text-[#2E322E] tracking-[0.08em]">
                    曦龙蒙台梭利之家
                  </p>
                  <p className="text-[9px] text-[#8A8F89] tracking-[0.16em] uppercase">
                    MONTESSORI JOURNAL
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-medium text-[#5B7A68] bg-[#EBF0EC] px-2.5 py-1 rounded-full">
                2026 · {weekData.shortLabel}
              </span>
            </div>

            <div className="mt-4 flex items-end justify-between">
              <div>
                <p className="text-[10.5px] text-[#8E948E]">{weekData.className}</p>
                <h2 className="text-[20px] font-serif font-semibold text-[#2E322E] mt-0.5">
                  {weekData.childName}的成长手记
                </h2>
              </div>
              <p className="text-[10.5px] text-[#8E948E]">{weekData.dateRange}</p>
            </div>
          </div>

          {/* 3 张工作照 Bento 拼图 */}
          <div className="p-4 pb-3">
            <div className="grid grid-cols-12 gap-2">
              <div className="col-span-7 relative rounded-xl overflow-hidden aspect-[4/4.3]">
                <MontessoriPhoto
                  src={weekData.photos[0].src}
                  fallbackKey={weekData.photos[0].fallbackKey}
                  alt={weekData.photos[0].tag}
                  className="w-full h-full"
                />
                <span className="absolute left-2 bottom-2 text-[9.5px] font-medium text-white bg-[#2E322E]/70 backdrop-blur-sm px-2 py-0.5 rounded-full">
                  {weekData.photos[0].tag}
                </span>
              </div>
              <div className="col-span-5 flex flex-col gap-2">
                {weekData.photos.slice(1, 3).map((photo) => (
                  <div
                    key={photo.id}
                    className="relative rounded-xl overflow-hidden flex-1 min-h-[78px]"
                  >
                    <MontessoriPhoto
                      src={photo.src}
                      fallbackKey={photo.fallbackKey}
                      alt={photo.tag}
                      className="w-full h-full"
                    />
                    <span className="absolute left-1.5 bottom-1.5 text-[8.5px] font-medium text-white bg-[#2E322E]/70 backdrop-blur-sm px-1.5 py-0.5 rounded-full max-w-[90%] truncate">
                      {photo.tag}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 周报正文 */}
          <div className="px-5 py-3">
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {weekData.photos.map((p) => (
                <span
                  key={p.id}
                  className="text-[10px] text-[#5B7A68] bg-[#EBF0EC] px-2 py-0.5 rounded-full"
                >
                  # {p.tag}
                </span>
              ))}
            </div>
            <h3 className="text-[16px] font-serif font-semibold text-[#2E322E] leading-snug mb-2.5">
              「{weekData.title}」
            </h3>
            <p className="text-[12.5px] leading-[1.82] text-[#3F453F] text-justify">{fullText}</p>
          </div>

          {/* 跨月纵向对比（若有数据则渲染在海报里） */}
          {weekData.comparison?.hasData && (
            <div className="mx-4 my-2 p-3.5 rounded-2xl bg-white border border-[#EAE4D9]">
              <p className="text-[10.5px] font-semibold text-[#C88A55] tracking-wider mb-2">
                看得见的成长对比
              </p>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-[#FAF8F5] rounded-xl p-2.5">
                  <p className="text-[10px] text-[#8E948E]">{weekData.comparison.earlier.month}</p>
                  <p className="text-[11.5px] font-medium text-[#555B55] mt-0.5 leading-snug">
                    {weekData.comparison.earlier.summary}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#C88A55] shrink-0" />
                <div className="flex-1 bg-[#EBF0EC]/80 rounded-xl p-2.5 border border-[#5B7A68]/15">
                  <p className="text-[10px] text-[#5B7A68] font-medium">
                    {weekData.comparison.current.month}
                  </p>
                  <p className="text-[11.5px] font-semibold text-[#2E322E] mt-0.5 leading-snug">
                    {weekData.comparison.current.summary}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 周末小建议 */}
          <div className="mx-4 mt-2.5 mb-4 p-3.5 rounded-2xl bg-[#F7EFE7]/80 border border-[#C88A55]/20">
            <p className="text-[10.5px] font-semibold text-[#A56D3D] mb-1">周末在家小建议</p>
            <p className="text-[12px] leading-[1.7] text-[#4E463D]">{weekData.weekendTip}</p>
          </div>

          {/* 杂志落款 */}
          <div className="px-5 py-3.5 bg-[#F3EFE7] border-t border-[#E6DFD3] flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-[#2E322E]">
                观察记录 · {weekData.teacherName} 老师
              </p>
              <p className="text-[9.5px] text-[#8A8F89]">
                家庭专属加密档案 · 请放心珍藏分享
              </p>
            </div>
            <div className="w-8 h-8 rounded-lg bg-white border border-[#DFD9CE] flex items-center justify-center text-[#5B7A68]">
              <Leaf className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>

      {/* 底部操作栏 */}
      <div
        className="px-4 py-3 bg-[#1F221F]/90 border-t border-white/10 flex items-center gap-2.5 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2.5 rounded-xl bg-white/12 text-white/90 text-[13px] font-medium hover:bg-white/20 transition-colors"
        >
          返回
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="flex-1 py-2.5 rounded-xl bg-[#5B7A68] hover:bg-[#4F6D5C] text-white text-[13.5px] font-medium flex items-center justify-center gap-2 transition-all active:scale-[0.99] disabled:opacity-70"
        >
          {savedDone ? (
            <>
              <Check className="w-4 h-4" />
              <span>已保存到手机相册</span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              <span>{saving ? '正在导出 2x 高清长图...' : '保存到相册'}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
