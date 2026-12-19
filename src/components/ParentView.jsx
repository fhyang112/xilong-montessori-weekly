import React, { useState } from 'react';
import {
  Lock,
  BookOpen,
  Heart,
  Send,
  Image as ImageIcon,
  TrendingUp,
  Sun,
  X,
  CheckCircle2,
  Sparkles,
  Clock
} from 'lucide-react';
import MontessoriPhoto from './MontessoriPhoto';
import { MONTESSORI_ENCYCLOPEDIA } from '../data/mockData';

export default function ParentView({
  weeksData,
  activeWeekId,
  onSwitchWeek,
  onOpenEncyclopedia,
  onOpenPoster,
  onShowToast
}) {
  const weekData = weeksData[activeWeekId];

  // 每个周次独立记录点赞和家长回复
  const [likedByWeek, setLikedByWeek] = useState({ week51: false, week47: true });
  const [repliesByWeek, setRepliesByWeek] = useState({
    week51: [],
    week47: [
      {
        id: 'init-r47',
        author: '陈乐乐家长',
        time: '11月20日 18:12',
        content: '谢谢林老师记录，这周回家发现他真的开始自己把鞋子按大小摆齐了。'
      }
    ]
  });
  const [replyInput, setReplyInput] = useState('');
  const [lightboxPhoto, setLightboxPhoto] = useState(null);

  const isLiked = !!likedByWeek[activeWeekId];
  const replies = repliesByWeek[activeWeekId] || [];

  const handleToggleLike = () => {
    const next = !isLiked;
    setLikedByWeek((prev) => ({ ...prev, [activeWeekId]: next }));
    if (next) {
      onShowToast('已向林安安老师送出一朵小红花，老师会收到暖心提醒');
    }
  };

  const submitReply = (text) => {
    const clean = text.trim();
    if (!clean) return;
    setRepliesByWeek((prev) => ({
      ...prev,
      [activeWeekId]: [
        ...(prev[activeWeekId] || []),
        {
          id: `r-${Date.now()}`,
          author: '陈乐乐家长',
          time: '刚刚',
          content: clean
        }
      ]
    }));
    setReplyInput('');
    onShowToast('暖心回执已发送给主班老师');
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    submitReply(replyInput);
  };

  return (
    <div className="flex-1 flex flex-col relative overflow-hidden bg-[#FAF8F5]">
      {/* 可滚动正文区 */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-3 pb-28 space-y-4">
        {/* 1. 顶部隐私与周次栏 */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-[19px] font-serif font-semibold text-[#2E322E] tracking-tight shrink-0">
                  {weekData.childName}
                </h2>
                <span className="text-[11px] text-[#626962] bg-white border border-[#E7E2D9] px-2 py-0.5 rounded-full whitespace-nowrap">
                  {weekData.className}
                </span>
              </div>
              <p className="text-[11.5px] text-[#8A908A] mt-0.5 whitespace-nowrap">
                {weekData.shortLabel} · {weekData.dateRange.replace(/^\d{4}\./, '')}
              </p>
            </div>

            {/* 隐私微标 */}
            <button
              type="button"
              onClick={() =>
                onShowToast('已开启单人加密相册：仅陈乐乐绑定家庭成员可见，禁止外部转发抓取')
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EBF0EC] border border-[#5B7A68]/20 text-[#4A6856] text-[10.5px] font-medium hover:bg-[#E1EAE3] transition-colors shrink-0 focus:outline-none"
            >
              <Lock className="w-3 h-3" strokeWidth={2.2} />
              <span>仅本人可见 · 加密相册</span>
            </button>
          </div>

          {/* 周次切换器 */}
          <div className="bg-white p-1 rounded-2xl border border-[#EAE5DC] shadow-card grid grid-cols-2 gap-1">
            {['week51', 'week47'].map((wId) => {
              const item = weeksData[wId];
              const active = activeWeekId === wId;
              return (
                <button
                  key={wId}
                  type="button"
                  onClick={() => onSwitchWeek(wId)}
                  className={`py-2 px-3 rounded-xl text-[12.5px] font-medium transition-all focus:outline-none ${
                    active
                      ? 'bg-[#5B7A68] text-white shadow-sm'
                      : 'text-[#6D746D] hover:bg-[#FAF8F5]'
                  }`}
                >
                  {item.weekLabel}
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. 高光工作照区（3张杂志感 Bento 网格） */}
        <section className="space-y-2">
          <div className="flex items-center justify-between px-0.5">
            <span className="text-[11.5px] font-medium text-[#7A817A] tracking-wide">
              本周教室高光瞬间
            </span>
            <span className="text-[10.5px] text-[#9A9F9A]">点击照片可查看记录注脚</span>
          </div>

          <div className="grid grid-cols-12 gap-2.5">
            {/* 左主图 */}
            <button
              type="button"
              onClick={() => setLightboxPhoto(weekData.photos[0])}
              className="col-span-7 group relative rounded-2xl overflow-hidden aspect-[4/4.65] border border-[#EAE4DA] shadow-card text-left focus:outline-none"
            >
              <MontessoriPhoto
                src={weekData.photos[0].src}
                fallbackKey={weekData.photos[0].fallbackKey}
                alt={weekData.photos[0].tag}
                className="w-full h-full"
                imgClassName="group-hover:scale-[1.03]"
              />
              <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#1E221E]/65 via-[#1E221E]/20 to-transparent" />
              <span className="absolute left-2.5 bottom-2.5 inline-flex items-center text-[10.5px] font-medium text-white bg-[#2E322E]/72 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/15">
                {weekData.photos[0].tag}
              </span>
            </button>

            {/* 右侧上下双图 */}
            <div className="col-span-5 flex flex-col gap-2.5">
              {weekData.photos.slice(1, 3).map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxPhoto(photo)}
                  className="group relative rounded-2xl overflow-hidden flex-1 min-h-[100px] border border-[#EAE4DA] shadow-card text-left focus:outline-none"
                >
                  <MontessoriPhoto
                    src={photo.src}
                    fallbackKey={photo.fallbackKey}
                    alt={photo.tag}
                    className="w-full h-full"
                    imgClassName="group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#1E221E]/65 via-[#1E221E]/15 to-transparent" />
                  <span className="absolute left-2 bottom-2 text-[9.5px] font-medium text-white bg-[#2E322E]/72 backdrop-blur-md px-2 py-0.5 rounded-full border border-white/15 max-w-[90%] truncate">
                    {photo.tag}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 3. 去 AI 味核心周报卡片 */}
        <section className="bg-white rounded-2xl p-5 border border-[#EDE8DF] shadow-soft space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#5B7A68] tracking-[0.06em]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#5B7A68]" />
              本周工作观察
            </span>
            <span className="text-[10.5px] text-[#9A9F9A]">主班观察手记</span>
          </div>

          <h3 className="text-[17.5px] font-serif font-semibold text-[#2E322E] leading-[1.45] tracking-tight">
            「{weekData.title}」
          </h3>

          <div className="text-[14px] leading-[1.88] text-[#3B403B] space-y-3">
            <p>
              {weekData.observationSegments.map((seg, idx) => {
                if (seg.type === 'tool') {
                  const hasEntry = Boolean(MONTESSORI_ENCYCLOPEDIA[seg.key]);
                  return (
                    <button
                      key={`${seg.key}-${idx}`}
                      type="button"
                      onClick={() => hasEntry && onOpenEncyclopedia(MONTESSORI_ENCYCLOPEDIA[seg.key])}
                      className="inline-flex items-center gap-0.5 mx-0.5 font-medium text-[#466151] border-b-[1.5px] border-dashed border-[#C88A55] bg-[#F7EFE7]/75 hover:bg-[#F3E5D5] px-1 rounded-[4px] transition-colors align-baseline focus:outline-none"
                    >
                      <span>{seg.content}</span>
                      <BookOpen className="w-3 h-3 text-[#C88A55] inline shrink-0" />
                    </button>
                  );
                }
                return <React.Fragment key={idx}>{seg.content}</React.Fragment>;
              })}
            </p>
          </div>

          {/* 教具百科轻提示 */}
          <div className="pt-2.5 border-t border-[#F3EFE8] flex items-center justify-between text-[11px] text-[#8E948E]">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#C88A55]" />
              点击正文高亮教具名，查看发育价值与敏感期
            </span>
          </div>
        </section>

        {/* 4. 看得见的成长对比（跨月纵向对比模块；第47周自然隐藏体现安全降级） */}
        {weekData.comparison?.hasData ? (
          <section className="bg-white rounded-2xl p-4.5 p-5 border border-[#EDE8DF] shadow-card space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-[#C88A55]" />
                <h4 className="text-[14px] font-semibold text-[#2E322E]">看得见的成长对比</h4>
              </div>
              <span className="text-[10.5px] font-medium text-[#5B7A68] bg-[#EBF0EC] px-2 py-0.5 rounded-full">
                跨月纵向记录
              </span>
            </div>

            <div className="relative pl-5 space-y-3.5">
              {/* 左侧竖向时间轴线 */}
              <div className="absolute left-[7px] top-2.5 bottom-2.5 w-[2px] bg-gradient-to-b from-[#D7D2C8] via-[#C88A55]/50 to-[#5B7A68]" />

              {/* 早期节点：10月中旬 */}
              <div className="relative bg-[#FAF8F5] rounded-xl p-3.5 border border-[#EFEAE0]">
                <span className="absolute -left-[18px] top-4 w-2.5 h-2.5 rounded-full bg-[#C9C3B8] ring-4 ring-white" />
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11.5px] font-semibold text-[#7A817A]">
                    {weekData.comparison.earlier.month}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#8A8F8A]">
                    <Clock className="w-3 h-3" />
                    专注 {weekData.comparison.earlier.focusMinutes} 分钟
                  </span>
                </div>
                <p className="text-[13px] font-medium text-[#4D534D]">
                  {weekData.comparison.earlier.summary}
                </p>
                {/* 进度条 */}
                <div className="mt-2 h-1.5 w-full rounded-full bg-[#E8E3D9] overflow-hidden">
                  <div className="h-full rounded-full bg-[#BEB7AA]" style={{ width: '27%' }} />
                </div>
                <p className="text-[11.5px] text-[#848A84] mt-1.5 leading-relaxed">
                  {weekData.comparison.earlier.detail}
                </p>
              </div>

              {/* 当前节点：12月中旬 */}
              <div className="relative bg-[#EBF0EC]/65 rounded-xl p-3.5 border border-[#5B7A68]/20">
                <span className="absolute -left-[18px] top-4 w-2.5 h-2.5 rounded-full bg-[#5B7A68] ring-4 ring-white" />
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11.5px] font-semibold text-[#466151]">
                    {weekData.comparison.current.month}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#466151] bg-white px-2 py-0.5 rounded-full">
                    <Clock className="w-3 h-3 text-[#5B7A68]" />
                    专注 {weekData.comparison.current.focusMinutes} 分钟
                  </span>
                </div>
                <p className="text-[13.5px] font-semibold text-[#2E322E]">
                  {weekData.comparison.current.summary}
                </p>
                {/* 进度条 */}
                <div className="mt-2 h-1.5 w-full rounded-full bg-[#DCE6DF] overflow-hidden">
                  <div className="h-full rounded-full bg-[#5B7A68]" style={{ width: '100%' }} />
                </div>
                <p className="text-[11.5px] text-[#4E6156] mt-1.5 leading-relaxed">
                  {weekData.comparison.current.detail}
                </p>
              </div>
            </div>
          </section>
        ) : (
          <div className="px-3.5 py-2.5 rounded-2xl bg-[#F4F0E8]/75 border border-dashed border-[#DED7C9] text-[11.5px] text-[#868A84] leading-relaxed">
            {weekData.comparison?.fallbackNote}
          </div>
        )}

        {/* 5. 周末在家小建议卡片 */}
        <section className="bg-gradient-to-br from-[#FBF6F0] to-[#F7EFE7] rounded-2xl p-4.5 p-5 border border-[#E7D5C1]/80 shadow-card">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-xl bg-white/90 border border-[#E7D5C1] flex items-center justify-center text-[#C88A55]">
              <Sun className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-[13.5px] font-semibold text-[#5A422C]">周末在家小建议</h4>
              <p className="text-[10px] text-[#9E7C5D]">把教室里的好状态，顺手带回餐桌与客厅</p>
            </div>
          </div>
          <p className="text-[13.5px] leading-[1.78] text-[#4F4032]">{weekData.weekendTip}</p>
        </section>

        {/* 6. 家园暖心回执栏 */}
        <section className="bg-white rounded-2xl p-5 border border-[#EDE8DF] shadow-card space-y-4">
          {/* 老师署名 + 点赞 */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[#EBF0EC] border border-[#5B7A68]/20 flex items-center justify-center text-[#466151] font-serif font-semibold text-[15px] shrink-0">
                {weekData.teacherInitials}
              </div>
              <div className="min-w-0">
                <p className="text-[13.5px] font-semibold text-[#2E322E] truncate">
                  {weekData.teacherName} 老师
                </p>
                <p className="text-[11px] text-[#8A908A] truncate">{weekData.teacherTitle}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleToggleLike}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium border transition-all active:scale-95 focus:outline-none ${
                isLiked
                  ? 'bg-[#FBF1EA] border-[#C88A55]/40 text-[#A56D3D]'
                  : 'bg-[#FAF8F5] border-[#E5E0D7] text-[#626962] hover:border-[#C88A55]/40'
              }`}
            >
              <Heart
                className={`w-3.5 h-3.5 transition-transform ${
                  isLiked ? 'fill-[#C88A55] text-[#C88A55] scale-110' : 'text-[#7C827C]'
                }`}
              />
              <span>{isLiked ? '已给老师点赞' : '给老师点个赞'}</span>
            </button>
          </div>

          {/* 快捷暖心回复 */}
          <div className="space-y-2">
            <p className="text-[11px] text-[#8E948E]">点击快选，或写一句给主班老师：</p>
            <div className="flex flex-wrap gap-1.5">
              {weekData.quickReplies.map((qr) => (
                <button
                  key={qr}
                  type="button"
                  onClick={() => submitReply(qr)}
                  className="text-left text-[11.5px] text-[#4E5A53] bg-[#FAF8F5] hover:bg-[#EBF0EC] hover:text-[#3D5748] border border-[#EAE5DC] px-2.5 py-1.5 rounded-xl transition-colors leading-snug focus:outline-none"
                >
                  “{qr}”
                </button>
              ))}
            </div>
          </div>

          {/* 自定义输入框 */}
          <form onSubmit={handleFormSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={replyInput}
              onChange={(e) => setReplyInput(e.target.value)}
              placeholder="写一句回执给林老师..."
              className="flex-1 bg-[#FAF8F5] border border-[#E5E0D7] focus:border-[#5B7A68] focus:bg-white rounded-xl px-3.5 py-2 text-[12.5px] text-[#2E322E] placeholder:text-[#A3A8A3] outline-none transition-colors"
            />
            <button
              type="submit"
              disabled={!replyInput.trim()}
              className="w-9 h-9 rounded-xl bg-[#5B7A68] text-white flex items-center justify-center disabled:opacity-40 hover:bg-[#4C6858] active:scale-95 transition-all shrink-0 focus:outline-none"
              aria-label="发送回执"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          {/* 家长已发送回执实时展示 */}
          {replies.length > 0 && (
            <div className="pt-3 border-t border-[#F2EEE7] space-y-2">
              <div className="flex items-center gap-1 text-[11px] font-medium text-[#5B7A68]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>家长暖心回执（{replies.length}）</span>
              </div>
              {replies.map((r) => (
                <div
                  key={r.id}
                  className="bg-[#FAF8F5] rounded-xl px-3.5 py-2.5 border border-[#EFEBE3] animate-fade-in"
                >
                  <div className="flex items-center justify-between text-[10.5px] text-[#8E948E] mb-1">
                    <span className="font-medium text-[#5B7A68]">{r.author}</span>
                    <span>{r.time}</span>
                  </div>
                  <p className="text-[12.5px] text-[#3A3F3A] leading-relaxed">{r.content}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* 7. 底部悬浮操作栏：一键生成高清晒娃长图 */}
      <div className="absolute inset-x-0 bottom-0 px-4 py-3 bg-gradient-to-t from-[#FAF8F5] via-[#FAF8F5]/95 to-transparent pt-5">
        <button
          type="button"
          onClick={onOpenPoster}
          className="w-full py-3 px-4 rounded-2xl bg-[#5B7A68] hover:bg-[#4D6A59] active:scale-[0.99] text-white shadow-[0_10px_24px_-8px_rgba(91,122,104,0.55)] flex items-center justify-center gap-2 text-[13.5px] font-medium transition-all focus:outline-none"
        >
          <ImageIcon className="w-4 h-4" />
          <span>一键生成高清晒娃长图</span>
          <Sparkles className="w-3.5 h-3.5 text-[#E8C8A2]" />
        </button>
      </div>

      {/* 单张照片大图查看轻浮层 */}
      {lightboxPhoto && (
        <div
          className="absolute inset-0 z-40 bg-[#1B1E1B]/82 backdrop-blur-sm flex flex-col items-center justify-center p-5 animate-fade-in"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="w-full bg-[#FAF8F5] rounded-2xl overflow-hidden shadow-2xl border border-white/15"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[4/3]">
              <MontessoriPhoto
                src={lightboxPhoto.src}
                fallbackKey={lightboxPhoto.fallbackKey}
                alt={lightboxPhoto.tag}
                className="w-full h-full"
              />
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label="关闭大图"
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/45 text-white flex items-center justify-center hover:bg-black/65 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-1.5">
              <span className="inline-block text-[11px] font-medium text-[#5B7A68] bg-[#EBF0EC] px-2.5 py-0.5 rounded-full">
                {lightboxPhoto.tag}
              </span>
              <p className="text-[13px] text-[#3C413C] leading-relaxed">{lightboxPhoto.caption}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
