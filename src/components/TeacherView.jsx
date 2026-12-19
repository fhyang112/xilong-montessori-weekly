import React, { useState } from 'react';
import {
  Mic,
  Images,
  Sparkles,
  AlertTriangle,
  Check,
  CheckCircle2,
  Edit3,
  Send,
  Tag,
  EyeOff,
  Loader2,
  ClipboardList,
  Plus,
  X,
  UserCheck,
  ShieldCheck
} from 'lucide-react';
import MontessoriPhoto from './MontessoriPhoto';
import {
  CLASS_STUDENTS,
  SIMULATED_VOICE_SAMPLES,
  SIMULATED_BATCH_PHOTOS,
  SUPPLEMENT_XIAOYU_DRAFT
} from '../data/mockData';

export default function TeacherView({
  activeTab,
  onTabChange,
  voiceNotes,
  onAddVoiceNote,
  uploadedPhotos,
  onSetUploadedPhotos,
  onSyncAssignedPhotos,
  duplicateAlert,
  onResolveDuplicate,
  missingAlert,
  onResolveMissing,
  drafts,
  onToggleApprove,
  onToggleDraftPhoto,
  onUpdateDraftText,
  publishedInfo,
  onPublishAll,
  onShowToast
}) {
  // 录入页动画状态
  const [isRecording, setIsRecording] = useState(false);
  const [sampleCursor, setSampleCursor] = useState(0);
  const [manualText, setManualText] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [activeBrush, setActiveBrush] = useState(CLASS_STUDENTS[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genStep, setGenStep] = useState(0);

  // 审核页状态
  const [isSupplementing, setIsSupplementing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [showPublishConfirm, setShowPublishConfirm] = useState(false);

  const pendingAlertsCount = (duplicateAlert ? 1 : 0) + (missingAlert ? 1 : 0);
  const approvedCount = drafts.filter((d) => d.status === 'approved').length;
  const totalStudents = 4; // 陈乐乐、张子轩/李明轩、周朵朵、林小雨

  // 模拟录一段 15 秒语音
  const handleSimulateVoice = () => {
    if (isRecording) return;
    setIsRecording(true);
    setTimeout(() => {
      const sample = SIMULATED_VOICE_SAMPLES[sampleCursor % SIMULATED_VOICE_SAMPLES.length];
      setSampleCursor((c) => c + 1);
      onAddVoiceNote({
        id: `vn-${Date.now()}`,
        time: sample.time,
        duration: sample.duration,
        text: sample.text,
        tags: sample.tags
      });
      setIsRecording(false);
      onShowToast('15秒口语已转写并加入本周素材流');
    }, 1100);
  };

  // 手动补充一句随手记
  const handleManualAdd = (e) => {
    e.preventDefault();
    const clean = manualText.trim();
    if (!clean) return;
    onAddVoiceNote({
      id: `vn-m-${Date.now()}`,
      time: '刚刚 · 文字补充',
      duration: '文本',
      text: clean,
      tags: ['课堂观察']
    });
    setManualText('');
    onShowToast('观察记录已存入本周素材流');
  };

  // 模拟上传 6 张班级照（一期不上人脸识别，上传后由老师快速点选分配）
  const handleSimulatePhotoUpload = () => {
    if (isUploading) return;
    setIsUploading(true);
    setTimeout(() => {
      onSetUploadedPhotos(SIMULATED_BATCH_PHOTOS.map((p) => ({ ...p, assignedTo: null })));
      setActiveBrush(CLASS_STUDENTS[0]);
      setIsUploading(false);
      onShowToast('已导入 6 张班级照，请先点小朋友名字再点照片快速归类');
    }, 380);
  };

  // 点击某张照片归属给当前选中的小朋友（或标记跳过）；再点同一标签则取消
  const handleAssignPhoto = (photoId) => {
    onSetUploadedPhotos((prev) =>
      prev.map((p) => {
        if (p.id !== photoId) return p;
        return {
          ...p,
          assignedTo: p.assignedTo === activeBrush ? null : activeBrush
        };
      })
    );
  };

  // 快捷演示：按示例一键归类 6 张照
  const handleQuickAssignSample = () => {
    onSetUploadedPhotos((prev) =>
      prev.map((p) => ({
        ...p,
        assignedTo: p.suggestedChild
      }))
    );
    onShowToast('已按示例完成 6 张照片归类，您也可以随时点击任意照片调整');
  };

  const assignedValidCount = uploadedPhotos.filter(
    (p) => p.assignedTo && p.assignedTo !== '__skip__'
  ).length;
  const handledPhotoCount = uploadedPhotos.filter((p) => Boolean(p.assignedTo)).length;

  // 触发 AI 整理与周报草稿生成
  const handleTriggerGenerate = () => {
    if (isGenerating) return;
    if (onSyncAssignedPhotos && uploadedPhotos.length > 0) {
      onSyncAssignedPhotos(uploadedPhotos);
    }
    setIsGenerating(true);
    setGenStep(1);
    setTimeout(() => setGenStep(2), 550);
    setTimeout(() => setGenStep(3), 1100);
    setTimeout(() => {
      setIsGenerating(false);
      setGenStep(0);
      onTabChange('review');
      onShowToast('本周观察草稿已整理完毕，请先确认顶部标黄提示');
    }, 1650);
  };

  // 补录林小雨 5 秒语音
  const handleSupplementXiaoyu = () => {
    if (isSupplementing) return;
    setIsSupplementing(true);
    setTimeout(() => {
      setIsSupplementing(false);
      onResolveMissing(SUPPLEMENT_XIAOYU_DRAFT);
      onShowToast('已补录 5 秒语音，林小雨周报草稿已生成并转为待确认');
    }, 1050);
  };

  // 开启编辑草稿
  const startEdit = (draft) => {
    setEditingId(draft.id);
    setEditTitle(draft.title);
    setEditContent(draft.content);
  };

  const saveEdit = (draftId) => {
    if (!editTitle.trim() || !editContent.trim()) return;
    onUpdateDraftText(draftId, editTitle.trim(), editContent.trim());
    setEditingId(null);
    onShowToast('文字微调已保存');
  };

  return (
    <div className="flex-1 flex flex-col relative overflow-hidden bg-[#FAF8F5]">
      {/* ==================== TAB 1: 日常录入 ==================== */}
      {activeTab === 'capture' && (
        <div className="flex-1 flex flex-col overflow-hidden relative">
          <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-3 pb-24 space-y-4">
            {/* 班级与周次概览卡片 */}
            <div className="bg-white rounded-2xl p-4 border border-[#EDE8DF] shadow-card flex items-center justify-between">
              <div>
                <p className="text-[11px] font-medium text-[#5B7A68]">周一至周四 · 0 负担随手记</p>
                <h2 className="text-[16px] font-serif font-semibold text-[#2E322E] mt-0.5">
                  蒙氏混龄二班 · 第51周
                </h2>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-[#8E948E]">本周已收集</p>
                <p className="text-[13.5px] font-semibold text-[#2E322E]">
                  {voiceNotes.length} 段口语 · {assignedValidCount} 张已归类
                </p>
              </div>
            </div>

            {/* 1. 语音随口记 */}
            <section className="bg-white rounded-2xl p-4.5 p-5 border border-[#EDE8DF] shadow-soft space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF0EC] text-[#5B7A68] flex items-center justify-center">
                    <Mic className="w-3.5 h-3.5" />
                  </span>
                  <h3 className="text-[14px] font-semibold text-[#2E322E]">语音随口记</h3>
                </div>
                <span className="text-[11px] text-[#8E948E]">大白话直说，AI 自动归类</span>
              </div>

              {/* 大号按住说话模拟按钮 */}
              <button
                type="button"
                onClick={handleSimulateVoice}
                disabled={isRecording}
                className={`w-full py-4 px-4 rounded-2xl border transition-all flex flex-col items-center justify-center gap-2 relative overflow-hidden ${
                  isRecording
                    ? 'bg-[#EBF0EC] border-[#5B7A68] text-[#466151]'
                    : 'bg-[#FAF8F5] hover:bg-[#F3EFE8] border-[#DFD9CE] text-[#2E322E] active:scale-[0.99]'
                }`}
              >
                <div className="relative flex items-center justify-center">
                  {isRecording && (
                    <span className="absolute w-14 h-14 rounded-full bg-[#5B7A68]/25 animate-gentle-pulse" />
                  )}
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center shadow-sm transition-colors ${
                      isRecording ? 'bg-[#5B7A68] text-white' : 'bg-[#5B7A68] text-white'
                    }`}
                  >
                    <Mic className="w-5 h-5" />
                  </div>
                </div>

                {isRecording ? (
                  <div className="flex flex-col items-center gap-1.5">
                    <div className="flex items-end gap-1 h-4">
                      {[0, 1, 2, 3, 4].map((bar) => (
                        <span
                          key={bar}
                          className="w-1 h-full rounded-full bg-[#5B7A68] animate-wave-bar"
                          style={{ animationDelay: `${bar * 0.12}s` }}
                        />
                      ))}
                    </div>
                    <span className="text-[12px] font-medium text-[#466151]">
                      正在收音并转写口语（15&quot;）...
                    </span>
                  </div>
                ) : (
                  <div className="text-center">
                    <p className="text-[13.5px] font-semibold text-[#2E322E]">
                      模拟录一段 15 秒语音
                    </p>
                    <p className="text-[11px] text-[#8A908A] mt-0.5">
                      点击自动转写课堂口语，无需打字排版
                    </p>
                  </div>
                )}
              </button>

              {/* 手动快捷补充一行 */}
              <form onSubmit={handleManualAdd} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={manualText}
                  onChange={(e) => setManualText(e.target.value)}
                  placeholder="或者随手打一句话补充..."
                  className="flex-1 bg-[#FAF8F5] border border-[#E6E1D7] focus:border-[#5B7A68] focus:bg-white rounded-xl px-3 py-2 text-[12px] text-[#2E322E] placeholder:text-[#A3A8A3] outline-none"
                />
                <button
                  type="submit"
                  disabled={!manualText.trim()}
                  className="px-3 py-2 rounded-xl bg-[#EBF0EC] text-[#466151] text-[12px] font-medium disabled:opacity-40 hover:bg-[#DCE7DF] transition-colors flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>存入</span>
                </button>
              </form>

              {/* 本周素材流 */}
              <div className="space-y-2 pt-1">
                <p className="text-[11px] font-medium text-[#8E948E]">
                  本周口语素材流（{voiceNotes.length} 条）
                </p>
                {voiceNotes.map((note) => (
                  <div
                    key={note.id}
                    className="bg-[#FAF8F5] rounded-xl p-3 border border-[#EFEBE3] space-y-2 animate-fade-in"
                  >
                    <div className="flex items-center justify-between text-[10.5px] text-[#8E948E]">
                      <span>{note.time}</span>
                      <span className="px-2 py-0.5 rounded-full bg-white border border-[#E7E2D9] text-[#5B7A68] font-medium">
                        {note.duration}
                      </span>
                    </div>
                    <p className="text-[12.5px] leading-[1.68] text-[#3A3F3A]">“{note.text}”</p>
                    <div className="flex flex-wrap gap-1">
                      {note.tags.map((t) => (
                        <span
                          key={t}
                          className={`text-[10px] px-2 py-0.5 rounded-full ${
                            t.includes('重名')
                              ? 'bg-[#FEF6E4] text-[#B45309] border border-[#F6D48B]'
                              : 'bg-white text-[#5B7A68] border border-[#E5EAE6]'
                          }`}
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 2. 批量传照片 + 点选分配（一期零人脸采集） */}
            <section className="bg-white rounded-2xl p-5 border border-[#EDE8DF] shadow-soft space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#F7EFE7] text-[#C88A55] flex items-center justify-center">
                    <Images className="w-3.5 h-3.5" />
                  </span>
                  <h3 className="text-[14px] font-semibold text-[#2E322E]">批量传照片</h3>
                </div>
                <span className="text-[11px] text-[#8E948E]">点选归属 · 零人脸采集</span>
              </div>

              <button
                type="button"
                onClick={handleSimulatePhotoUpload}
                disabled={isUploading}
                className="w-full py-3 px-4 rounded-xl bg-[#F7EFE7]/85 hover:bg-[#F3E6D8] border border-[#E6D2BC] text-[#6B4A2D] text-[13px] font-medium flex items-center justify-center gap-2 transition-all active:scale-[0.99] disabled:opacity-70 focus:outline-none"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#C88A55]" />
                    <span>正在导入 6 张班级照...</span>
                  </>
                ) : (
                  <>
                    <Images className="w-4 h-4 text-[#C88A55]" />
                    <span>
                      {uploadedPhotos.length > 0 ? '重新模拟上传 6 张班级照' : '模拟上传 6 张班级照'}
                    </span>
                  </>
                )}
              </button>

              {/* 点选分配照片工作区 */}
              {!isUploading && uploadedPhotos.length > 0 && (
                <div className="space-y-3 animate-fade-in">
                  {/* 进度与一键示例归类 */}
                  <div className="rounded-xl bg-[#EBF0EC]/75 border border-[#5B7A68]/20 px-3 py-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[11.5px] text-[#3F5B4B] font-medium min-w-0">
                      <Tag className="w-3.5 h-3.5 text-[#5B7A68] shrink-0" />
                      <span className="truncate">
                        已处理 {handledPhotoCount} / {uploadedPhotos.length} 张 · 先选人再点图
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleQuickAssignSample}
                      className="shrink-0 text-[11px] font-medium text-[#5B7A68] bg-white hover:bg-[#FAF8F5] border border-[#5B7A68]/25 px-2 py-0.5 rounded-lg transition-colors focus:outline-none"
                    >
                      示例一键归类
                    </button>
                  </div>

                  {/* 小朋友快捷点选笔刷栏 */}
                  <div className="flex flex-wrap gap-1.5">
                    {CLASS_STUDENTS.map((name) => {
                      const count = uploadedPhotos.filter((p) => p.assignedTo === name).length;
                      const active = activeBrush === name;
                      return (
                        <button
                          key={name}
                          type="button"
                          onClick={() => setActiveBrush(name)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11.5px] font-medium border transition-all focus:outline-none ${
                            active
                              ? 'bg-[#5B7A68] text-white border-[#5B7A68] shadow-sm'
                              : 'bg-[#FAF8F5] text-[#555C55] border-[#E5E0D6] hover:bg-[#F2EEE6]'
                          }`}
                        >
                          <span>{name}</span>
                          {count > 0 && (
                            <span
                              className={`text-[10px] px-1 rounded-full ${
                                active ? 'bg-white/25 text-white' : 'bg-[#EBF0EC] text-[#466151]'
                              }`}
                            >
                              {count}
                            </span>
                          )}
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => setActiveBrush('__skip__')}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11.5px] font-medium border transition-all focus:outline-none ${
                        activeBrush === '__skip__'
                          ? 'bg-[#626962] text-white border-[#626962] shadow-sm'
                          : 'bg-[#FAF8F5] text-[#7A817A] border-[#E5E0D6] hover:bg-[#F2EEE6]'
                      }`}
                    >
                      <EyeOff className="w-3 h-3" />
                      <span>跳过废片</span>
                      {uploadedPhotos.filter((p) => p.assignedTo === '__skip__').length > 0 && (
                        <span
                          className={`text-[10px] px-1 rounded-full ${
                            activeBrush === '__skip__'
                              ? 'bg-white/25 text-white'
                              : 'bg-[#ECEAE4] text-[#626962]'
                          }`}
                        >
                          {uploadedPhotos.filter((p) => p.assignedTo === '__skip__').length}
                        </span>
                      )}
                    </button>
                  </div>

                  {/* 6 张可点击归属的照片网格 */}
                  <div className="grid grid-cols-3 gap-2">
                    {uploadedPhotos.map((photo) => {
                      const isSkipped = photo.assignedTo === '__skip__';
                      const isAssigned = Boolean(photo.assignedTo) && !isSkipped;
                      const isCurrentBrush = photo.assignedTo === activeBrush;

                      return (
                        <button
                          key={photo.id}
                          type="button"
                          onClick={() => handleAssignPhoto(photo.id)}
                          className={`relative rounded-xl overflow-hidden aspect-square border-2 text-left transition-all active:scale-[0.97] focus:outline-none ${
                            isSkipped
                              ? 'border-[#D7D2C8] opacity-60 grayscale'
                              : isCurrentBrush
                              ? 'border-[#5B7A68] shadow-sm'
                              : isAssigned
                              ? 'border-[#5B7A68]/55'
                              : 'border-[#EAE4DA] hover:border-[#C88A55]/60'
                          }`}
                        >
                          <MontessoriPhoto
                            src={photo.src}
                            fallbackKey={photo.fallbackKey}
                            alt={photo.area}
                            className="w-full h-full"
                          />

                          {isSkipped ? (
                            <div className="absolute inset-0 bg-[#2E322E]/55 flex flex-col items-center justify-center p-1 text-center text-white">
                              <EyeOff className="w-4 h-4 mb-1 text-[#F6D48B]" />
                              <span className="text-[9.5px] font-medium leading-tight">
                                已跳过废片
                                <br />
                                点击可恢复
                              </span>
                            </div>
                          ) : (
                            <>
                              {/* 右上角归属选中标识 */}
                              {isAssigned && (
                                <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#5B7A68] text-white flex items-center justify-center shadow-sm">
                                  <Check className="w-2.5 h-2.5" strokeWidth={3} />
                                </span>
                              )}

                              <div className="absolute inset-x-0 bottom-0 h-11 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
                              <div className="absolute left-1.5 right-1.5 bottom-1.5 flex items-center justify-between gap-1">
                                {isAssigned ? (
                                  <span className="text-[10px] font-medium text-white bg-[#5B7A68]/92 px-1.5 py-0.5 rounded-md truncate">
                                    {photo.assignedTo}
                                  </span>
                                ) : (
                                  <span className="text-[9.5px] text-white/95 bg-black/45 px-1.5 py-0.5 rounded-md truncate">
                                    点此归类
                                  </span>
                                )}
                              </div>
                            </>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* 底部主操作：触发 AI 分拣与周报生成 */}
          <div className="px-4 py-3 bg-[#FAF8F5]/95 border-t border-[#EAE5DC] shrink-0">
            <button
              type="button"
              onClick={handleTriggerGenerate}
              disabled={isGenerating}
              className="w-full py-3 px-4 rounded-2xl bg-[#5B7A68] hover:bg-[#4D6A59] active:scale-[0.99] text-white text-[13.5px] font-medium flex items-center justify-center gap-2 shadow-[0_8px_20px_-8px_rgba(91,122,104,0.55)] transition-all disabled:opacity-75"
            >
              <Sparkles className="w-4 h-4 text-[#E8C8A2]" />
              <span>立即生成本周蒙氏周报草稿</span>
            </button>
          </div>

          {/* AI 整理进度遮罩 */}
          {isGenerating && (
            <div className="absolute inset-0 z-30 bg-[#FAF8F5]/92 backdrop-blur-sm flex items-center justify-center p-6 animate-fade-in">
              <div className="w-full bg-white rounded-3xl p-5 border border-[#E7E2D9] shadow-xl space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#EBF0EC] flex items-center justify-center text-[#5B7A68]">
                    <Loader2 className="w-5 h-5 animate-spin" />
                  </div>
                  <div>
                    <h4 className="text-[14.5px] font-semibold text-[#2E322E]">
                      正在整理本周蒙氏观察草稿
                    </h4>
                    <p className="text-[11.5px] text-[#8E948E]">通义千问辅助润色 · 预计 2 秒完成</p>
                  </div>
                </div>

                <div className="space-y-2 text-[12px]">
                  {[
                    { step: 1, text: '读取语音口语，提取蒙氏教具与专注行为' },
                    { step: 2, text: '按老师点选归属隔离单人加密相册' },
                    { step: 3, text: '排查班级重名歧义与本周漏提小朋友' }
                  ].map((s) => {
                    const done = genStep > s.step;
                    const active = genStep === s.step;
                    return (
                      <div
                        key={s.step}
                        className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-colors ${
                          done
                            ? 'bg-[#EBF0EC]/70 text-[#466151]'
                            : active
                            ? 'bg-[#FAF8F5] text-[#2E322E] font-medium'
                            : 'text-[#A0A5A0]'
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-[#5B7A68] shrink-0" />
                        ) : active ? (
                          <Loader2 className="w-3.5 h-3.5 text-[#C88A55] animate-spin shrink-0" />
                        ) : (
                          <span className="w-3.5 h-3.5 rounded-full border border-[#D4CFC5] shrink-0" />
                        )}
                        <span>{s.text}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: 周五审核瀑布流 ==================== */}
      {activeTab === 'review' && (
        <div className="flex-1 flex flex-col overflow-hidden relative">
          <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-3 pb-24 space-y-3.5">
            {/* 发布成功后的顶部状态横幅 */}
            {publishedInfo && (
              <div className="bg-[#EBF0EC] border border-[#5B7A68]/30 rounded-2xl p-4 space-y-1.5 animate-fade-in">
                <div className="flex items-center gap-2 text-[#3F5B4B] font-semibold text-[13.5px]">
                  <CheckCircle2 className="w-4 h-4 text-[#5B7A68]" />
                  <span>第51周成长周报已成功发出</span>
                </div>
                <p className="text-[12px] text-[#4E6357] leading-relaxed">
                  微信订阅消息已于 {publishedInfo.time} 一对一送达 {publishedInfo.count} 位家长，每位家长仅可查看自己孩子的加密相册与周报。
                </p>
              </div>
            )}

            {/* 审核顶部概览 */}
            <div className="flex items-center justify-between px-0.5">
              <div>
                <h2 className="text-[15.5px] font-serif font-semibold text-[#2E322E]">
                  周五 5 分钟审核清单
                </h2>
                <p className="text-[11px] text-[#8E948E] mt-0.5">
                  {pendingAlertsCount > 0
                    ? `请先处理 ${pendingAlertsCount} 条标黄防错提示，再一键群发`
                    : '全部防错检查已通过，可随时群发给家长'}
                </p>
              </div>
              <span
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                  pendingAlertsCount > 0
                    ? 'bg-[#FEF6E4] text-[#B45309] border border-[#F6D48B]'
                    : 'bg-[#EBF0EC] text-[#466151]'
                }`}
              >
                {pendingAlertsCount > 0 ? `${pendingAlertsCount} 条标黄待处理` : '风险已清零'}
              </span>
            </div>

            {/* 置顶标黄区 1：重名待确认 */}
            {duplicateAlert && (
              <section className="bg-[#FEF6E4] rounded-2xl p-4 border border-[#F59E0B]/50 shadow-card space-y-3 animate-fade-in">
                <div className="flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-xl bg-[#F59E0B]/15 text-[#D97706] flex items-center justify-center shrink-0 mt-0.5">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-[#F59E0B] text-white">
                        重名待确认
                      </span>
                      <span className="text-[11px] text-[#92400E] font-medium">防发错家长</span>
                    </div>
                    <p className="text-[13px] font-semibold text-[#451A03] leading-snug">
                      语音中提到「轩轩」，班里有 2 位小朋友带“轩”字
                    </p>
                    <p className="text-[11.5px] text-[#78350F] bg-white/75 rounded-xl px-2.5 py-1.5 border border-[#F6D48B]/70 leading-relaxed">
                      原声摘录：“轩轩搭粉红塔特别稳，一口气搭了十来分钟...”
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onResolveDuplicate('张子轩')}
                    className="py-2 px-3 rounded-xl bg-white hover:bg-[#FFFDF7] border border-[#EAB308]/50 text-[#78350F] text-[12.5px] font-semibold flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98] transition-all"
                  >
                    <UserCheck className="w-3.5 h-3.5 text-[#D97706]" />
                    <span>归属 · 张子轩</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onResolveDuplicate('李明轩')}
                    className="py-2 px-3 rounded-xl bg-white hover:bg-[#FFFDF7] border border-[#EAB308]/50 text-[#78350F] text-[12.5px] font-semibold flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98] transition-all"
                  >
                    <UserCheck className="w-3.5 h-3.5 text-[#D97706]" />
                    <span>归属 · 李明轩</span>
                  </button>
                </div>
              </section>
            )}

            {/* 置顶标黄区 2：本周漏提提醒 */}
            {missingAlert && (
              <section className="bg-[#FEF6E4] rounded-2xl p-4 border border-[#F59E0B]/50 shadow-card space-y-3 animate-fade-in">
                <div className="flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-xl bg-[#F59E0B]/15 text-[#D97706] flex items-center justify-center shrink-0 mt-0.5">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-[#F59E0B] text-white">
                        本周漏提提醒
                      </span>
                      <span className="text-[11px] text-[#92400E] font-medium">防漏发空洞周报</span>
                    </div>
                    <p className="text-[13px] font-semibold text-[#451A03] leading-snug">
                      「林小雨」本周语音素材中暂未提及
                    </p>
                    <p className="text-[11.5px] text-[#78350F] leading-relaxed">
                      随口补一句她这周拿过的教具，AI 会自动补齐贴合细节的观察草稿。
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSupplementXiaoyu}
                  disabled={isSupplementing}
                  className="w-full py-2.5 px-3 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-white text-[12.5px] font-semibold flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition-all disabled:opacity-75"
                >
                  {isSupplementing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>正在补录 5 秒语音并生成草稿...</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4" />
                      <span>补录 5 秒语音（模拟补齐林小雨）</span>
                    </>
                  )}
                </button>
              </section>
            )}

            {/* 常规审核卡片流 */}
            <div className="space-y-3">
              {drafts.map((draft) => {
                const isApproved = draft.status === 'approved';
                const isEditing = editingId === draft.id;
                const selectedPhotoCount = draft.photos.filter((p) => p.selected).length;

                return (
                  <article
                    key={draft.id}
                    className={`bg-white rounded-2xl p-4 border shadow-card space-y-3 transition-all ${
                      isApproved ? 'border-[#5B7A68]/35' : 'border-[#EDE8DF]'
                    }`}
                  >
                    {/* 卡片头：小朋友信息 + 状态徽章 */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-9 h-9 rounded-full flex items-center justify-center font-serif font-semibold text-[14px] shrink-0"
                          style={{ backgroundColor: draft.avatarBg, color: draft.avatarColor }}
                        >
                          {draft.childName.slice(0, 1)}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-[14.5px] font-semibold text-[#2E322E]">
                              {draft.childName}
                            </h3>
                            {draft.justSupplemented && !isApproved && (
                              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-[#EBF0EC] text-[#466151]">
                                刚补录 · 待确认
                              </span>
                            )}
                            {draft.pendingDuplicateTag && duplicateAlert && (
                              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-[#FEF6E4] text-[#B45309]">
                                待确认归属
                              </span>
                            )}
                          </div>
                          <p className="text-[10.5px] text-[#8E948E]">
                            已选 {selectedPhotoCount} 张照片 · 仅发给本家庭
                          </p>
                        </div>
                      </div>

                      <span
                        className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full ${
                          isApproved
                            ? 'bg-[#EBF0EC] text-[#466151]'
                            : 'bg-[#FAF8F5] text-[#8A8F8A] border border-[#E7E2D9]'
                        }`}
                      >
                        {isApproved ? '已确认' : '待确认'}
                      </span>
                    </div>

                    {/* 可勾选照片列表 */}
                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                      {draft.photos.map((photo) => (
                        <button
                          key={photo.id}
                          type="button"
                          onClick={() => onToggleDraftPhoto(draft.id, photo.id)}
                          className={`relative w-[78px] h-[64px] rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                            photo.selected
                              ? 'border-[#5B7A68] shadow-sm'
                              : 'border-transparent opacity-50 grayscale'
                          }`}
                        >
                          <MontessoriPhoto
                            src={photo.src}
                            fallbackKey={photo.fallbackKey}
                            alt={photo.label}
                            className="w-full h-full"
                          />
                          <span
                            className={`absolute top-1 right-1 w-4 h-4 rounded-full flex items-center justify-center text-white ${
                              photo.selected
                                ? 'bg-[#5B7A68]'
                                : 'bg-black/40 border border-white/70'
                            }`}
                          >
                            {photo.selected && <Check className="w-2.5 h-2.5" strokeWidth={3} />}
                          </span>
                          <span className="absolute left-1 bottom-1 text-[8.5px] text-white bg-black/55 px-1.5 py-0.2 rounded-full max-w-[68px] truncate">
                            {photo.label}
                          </span>
                        </button>
                      ))}
                    </div>

                    {/* 标题与正文（支持展开内联微调） */}
                    {isEditing ? (
                      <div className="space-y-2 bg-[#FAF8F5] p-3 rounded-xl border border-[#DFD9CE]">
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full bg-white border border-[#DFD9CE] focus:border-[#5B7A68] rounded-lg px-2.5 py-1.5 text-[13px] font-semibold text-[#2E322E] outline-none"
                        />
                        <textarea
                          rows={4}
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          className="w-full bg-white border border-[#DFD9CE] focus:border-[#5B7A68] rounded-lg px-2.5 py-1.5 text-[12.5px] leading-relaxed text-[#3A3F3A] outline-none resize-none"
                        />
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="px-3 py-1 rounded-lg text-[11.5px] text-[#7A817A] hover:bg-[#EFEBE3]"
                          >
                            取消
                          </button>
                          <button
                            type="button"
                            onClick={() => saveEdit(draft.id)}
                            className="px-3 py-1 rounded-lg bg-[#5B7A68] text-white text-[11.5px] font-medium"
                          >
                            保存修改
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-[#FAF8F5] rounded-xl p-3 border border-[#F1ECE4] space-y-1.5">
                        <p className="text-[13px] font-serif font-semibold text-[#2E322E]">
                          「{draft.title}」
                        </p>
                        <p className="text-[12px] leading-[1.7] text-[#4C524C] line-clamp-4">
                          {draft.content}
                        </p>
                      </div>
                    )}

                    {/* 底部操作按钮：微调文字 / 确认通过 */}
                    {!isEditing && (
                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <button
                          type="button"
                          onClick={() => startEdit(draft)}
                          className="px-3 py-2 rounded-xl bg-[#FAF8F5] hover:bg-[#F0ECE4] border border-[#E5E0D6] text-[#555C55] text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>微调文字</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onToggleApprove(draft.id)}
                          className={`flex-1 py-2 px-3 rounded-xl text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-all active:scale-[0.99] ${
                            isApproved
                              ? 'bg-[#EBF0EC] text-[#466151] border border-[#5B7A68]/30'
                              : 'bg-[#5B7A68] hover:bg-[#4D6A59] text-white'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{isApproved ? '已确认通过（点击可撤回）' : '确认通过'}</span>
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>

          {/* 吸底发布栏 */}
          <div className="px-4 py-2.5 bg-white/95 backdrop-blur-md border-t border-[#EAE5DC] flex items-center justify-between gap-3 shrink-0">
            <div className="shrink-0">
              <p className="text-[12px] font-semibold text-[#2E322E]">
                已确认 <span className="text-[#5B7A68]">{approvedCount}</span> / {totalStudents} 人
              </p>
              <p className="text-[10px] text-[#8E948E]">
                {pendingAlertsCount > 0
                  ? `尚有 ${pendingAlertsCount} 条标黄项`
                  : '微信一对一加密推送'}
              </p>
            </div>
            <button
              type="button"
              aria-disabled={pendingAlertsCount > 0}
              onClick={() => {
                if (pendingAlertsCount > 0) {
                  onShowToast('请先处理上方标黄项，确保不漏发不错发');
                  return;
                }
                setShowPublishConfirm(true);
              }}
              className={`flex-1 py-2.5 px-3.5 rounded-xl text-[12.5px] font-medium flex items-center justify-center gap-1.5 transition-all focus:outline-none ${
                pendingAlertsCount > 0
                  ? 'bg-[#DFDCD4] text-[#8A8E88] cursor-not-allowed'
                  : 'bg-[#5B7A68] hover:bg-[#4D6A59] active:scale-[0.99] text-white shadow-sm'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>周五 16:00 一键群发给家长</span>
            </button>
          </div>

          {/* 二次确认发布弹窗 */}
          {showPublishConfirm && (
            <div
              className="absolute inset-0 z-40 bg-[#2E322E]/50 backdrop-blur-[2px] flex items-center justify-center p-5 animate-fade-in"
              onClick={() => setShowPublishConfirm(false)}
            >
              <div
                className="w-full bg-white rounded-3xl p-5 border border-[#EAE4DA] shadow-2xl space-y-4 animate-slide-up"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-[#EBF0EC] text-[#5B7A68] flex items-center justify-center">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-[15px] font-semibold text-[#2E322E]">
                        确认发送第51周周报？
                      </h4>
                      <p className="text-[11px] text-[#8E948E]">微信订阅消息将一对一送达</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPublishConfirm(false)}
                    className="w-7 h-7 rounded-full bg-[#FAF8F5] flex items-center justify-center text-[#7A817A]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* 风险与人数明细 */}
                <div className="bg-[#FAF8F5] rounded-2xl p-3.5 border border-[#EFEBE3] space-y-2 text-[12px] text-[#4C524C]">
                  <div className="flex items-center justify-between">
                    <span>本次已确认周报</span>
                    <span className="font-semibold text-[#5B7A68]">
                      {approvedCount} / {totalStudents} 位小朋友
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>相册权限</span>
                    <span className="font-medium text-[#2E322E]">单人加密隔离 · 仅本家庭可见</span>
                  </div>
                  {pendingAlertsCount > 0 && (
                    <div className="mt-1.5 pt-2 border-t border-[#E8E2D7] text-[11.5px] text-[#B45309] flex items-start gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#F59E0B]" />
                      <span>
                        当前还有 {pendingAlertsCount} 条标黄提示未处理，建议先处理完重名与漏提再全班发送。
                      </span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowPublishConfirm(false)}
                    className="py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E3DDD2] text-[#626962] text-[13px] font-medium hover:bg-[#F2EEE6]"
                  >
                    返回检查
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const sendCount = Math.max(approvedCount, 1);
                      setShowPublishConfirm(false);
                      onPublishAll(sendCount);
                    }}
                    className="py-2.5 rounded-xl bg-[#5B7A68] hover:bg-[#4C6858] text-white text-[13px] font-medium"
                  >
                    确认一键群发
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== 老师端底部 2 个 Tab 栏 ==================== */}
      <nav className="shrink-0 bg-white border-t border-[#EAE5DC] px-4 py-1.5 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onTabChange('capture')}
          className={`py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-colors focus:outline-none ${
            activeTab === 'capture' ? 'text-[#5B7A68]' : 'text-[#8E948E] hover:text-[#5E655E]'
          }`}
        >
          <Mic className="w-4 h-4" strokeWidth={activeTab === 'capture' ? 2.2 : 1.8} />
          <span className="text-[11px] font-medium">日常录入</span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('review')}
          className={`relative py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-colors focus:outline-none ${
            activeTab === 'review' ? 'text-[#5B7A68]' : 'text-[#8E948E] hover:text-[#5E655E]'
          }`}
        >
          <div className="relative">
            <ClipboardList className="w-4 h-4" strokeWidth={activeTab === 'review' ? 2.2 : 1.8} />
            {pendingAlertsCount > 0 && (
              <span className="absolute -top-1.5 -right-3 min-w-[16px] h-[16px] px-1 rounded-full bg-[#EF4444] text-white text-[9.5px] font-semibold flex items-center justify-center shadow-sm">
                {pendingAlertsCount}
              </span>
            )}
          </div>
          <span className="text-[11px] font-medium">
            {pendingAlertsCount > 0 ? `周五审核 (${pendingAlertsCount}条待处理)` : '周五审核'}
          </span>
        </button>
      </nav>
    </div>
  );
}
