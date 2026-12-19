import React, { useState, useRef, useCallback } from 'react';
import WeChatShell from './components/WeChatShell';
import ParentView from './components/ParentView';
import TeacherView from './components/TeacherView';
import EncyclopediaModal from './components/EncyclopediaModal';
import PosterModal from './components/PosterModal';
import {
  PARENT_WEEKS,
  INITIAL_VOICE_NOTES,
  INITIAL_REVIEW_DRAFTS
} from './data/mockData';

// 将老师端修改后的陈乐乐正文重新切分出可点击的教具高亮词，保持家长端百科交互联动
function parseObservationSegments(text) {
  const keywords = ['双壶倒水', '金属嵌板', '粉红塔', '插座圆柱体', '砂纸字母板'];
  const regex = new RegExp(`(${keywords.join('|')})`, 'g');
  const parts = text.split(regex);
  return parts
    .filter((p) => p.length > 0)
    .map((part) =>
      keywords.includes(part)
        ? { type: 'tool', key: part, content: part }
        : { type: 'text', content: part }
    );
}

function getInitialParams() {
  if (typeof window === 'undefined') {
    return { role: 'parent', tab: 'capture', pure: false };
  }
  const params = new URLSearchParams(window.location.search);
  const roleParam = params.get('role');
  const tabParam = params.get('tab');
  const pureParam = params.get('pure');
  return {
    role: roleParam === 'teacher' ? 'teacher' : 'parent',
    tab: tabParam === 'review' ? 'review' : 'capture',
    pure: pureParam === '1' || pureParam === 'true'
  };
}

export default function App() {
  const initial = getInitialParams();
  // 顶部角色切换：parent | teacher（支持通过 ?role=teacher / ?role=parent&pure=1 转发直达）
  const [role, setRole] = useState(initial.role);
  const pureMode = initial.pure;

  // 家长端状态
  const [weeksData, setWeeksData] = useState(PARENT_WEEKS);
  const [activeWeekId, setActiveWeekId] = useState('week51');
  const [encyclopediaItem, setEncyclopediaItem] = useState(null);
  const [posterOpen, setPosterOpen] = useState(false);

  // 老师端状态
  const [teacherTab, setTeacherTab] = useState(initial.tab);
  const [voiceNotes, setVoiceNotes] = useState(INITIAL_VOICE_NOTES);
  const [uploadedPhotos, setUploadedPhotos] = useState([]);
  const [duplicateAlert, setDuplicateAlert] = useState(true);
  const [missingAlert, setMissingAlert] = useState(true);
  const [drafts, setDrafts] = useState(INITIAL_REVIEW_DRAFTS);
  const [publishedInfo, setPublishedInfo] = useState(null);

  // 手机内全局 Toast
  const [toast, setToast] = useState('');
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message) => {
    setToast(message);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToast('');
    }, 2600);
  }, []);

  // 老师端：处理重名归属
  const handleResolveDuplicate = (chosenName) => {
    setDuplicateAlert(false);
    setDrafts((prev) =>
      prev.map((d) => {
        if (d.id === 'draft-zixuan') {
          const shortName = chosenName.slice(1);
          return {
            ...d,
            childName: chosenName,
            pendingDuplicateTag: false,
            content: d.content.replace(/^子轩/, shortName)
          };
        }
        return d;
      })
    );
    showToast(`已将「轩轩」的粉红塔观察归属至 ${chosenName}`);
  };

  // 老师端：补录林小雨 5 秒语音
  const handleResolveMissing = (newDraft) => {
    setMissingAlert(false);
    setDrafts((prev) => {
      if (prev.some((d) => d.id === newDraft.id)) return prev;
      return [newDraft, ...prev];
    });
  };

  // 老师端：切换某位幼儿草稿的确认状态
  const handleToggleApprove = (draftId) => {
    setDrafts((prev) =>
      prev.map((d) => {
        if (d.id !== draftId) return d;
        const nextStatus = d.status === 'approved' ? 'pending' : 'approved';
        return { ...d, status: nextStatus };
      })
    );
  };

  // 老师端：切换草稿里的照片选中状态
  const handleToggleDraftPhoto = (draftId, photoId) => {
    setDrafts((prev) =>
      prev.map((d) => {
        if (d.id !== draftId) return d;
        const nextPhotos = d.photos.map((p) =>
          p.id === photoId ? { ...p, selected: !p.selected } : p
        );
        // 至少保留 1 张选中照片
        if (nextPhotos.every((p) => !p.selected)) {
          showToast('每位小朋友至少保留 1 张工作照');
          return d;
        }
        return { ...d, photos: nextPhotos };
      })
    );
  };

  // 老师端：微调草稿文字（若编辑的是陈乐乐，同步联动到家长端第51周）
  const handleUpdateDraftText = (draftId, newTitle, newContent) => {
    setDrafts((prev) =>
      prev.map((d) =>
        d.id === draftId ? { ...d, title: newTitle, content: newContent } : d
      )
    );
    if (draftId === 'draft-lele') {
      setWeeksData((prev) => ({
        ...prev,
        week51: {
          ...prev.week51,
          title: newTitle,
          observationSegments: parseObservationSegments(newContent)
        }
      }));
    }
  };

  // 老师端：把在日常录入页手动点选分配好的照片同步带入周五审核草稿
  const handleSyncAssignedPhotos = (photos) => {
    const byChild = {};
    for (const p of photos) {
      if (!p.assignedTo || p.assignedTo === '__skip__') continue;
      if (!byChild[p.assignedTo]) byChild[p.assignedTo] = [];
      byChild[p.assignedTo].push({
        id: `assigned-${p.id}`,
        src: p.src,
        fallbackKey: p.fallbackKey,
        label: p.area,
        selected: true
      });
    }
    if (Object.keys(byChild).length === 0) return;

    setDrafts((prev) =>
      prev.map((draft) => {
        const matched = byChild[draft.childName];
        if (!matched || matched.length === 0) return draft;
        return {
          ...draft,
          photos: matched
        };
      })
    );
  };

  // 老师端：一键群发给家长
  const handlePublishAll = (count) => {
    setPublishedInfo({
      count,
      time: '周五 16:00'
    });
    showToast(`微信订阅消息已一对一送达 ${count} 位家长，照片已开启隐私隔离`);
  };

  const pendingBadgeCount = (duplicateAlert ? 1 : 0) + (missingAlert ? 1 : 0);

  const navTitle = role === 'parent' ? '成长周报' : '蒙氏工作台';
  const navSubtitle =
    role === 'parent'
      ? `${weeksData[activeWeekId].childName} · ${weeksData[activeWeekId].shortLabel}`
      : teacherTab === 'capture'
      ? '日常录入 · 混龄二班'
      : '周五审核 · 混龄二班';

  return (
    <WeChatShell
      role={role}
      pureMode={pureMode}
      onRoleChange={(nextRole) => {
        setRole(nextRole);
        setEncyclopediaItem(null);
        setPosterOpen(false);
      }}
      navTitle={navTitle}
      navSubtitle={navSubtitle}
      toast={toast}
      pendingBadgeCount={pendingBadgeCount}
    >
      {role === 'parent' ? (
        <>
          <ParentView
            weeksData={weeksData}
            activeWeekId={activeWeekId}
            onSwitchWeek={(wId) => {
              setActiveWeekId(wId);
              showToast(`已切换至 2026年${weeksData[wId].weekLabel}`);
            }}
            onOpenEncyclopedia={(item) => setEncyclopediaItem(item)}
            onOpenPoster={() => setPosterOpen(true)}
            onShowToast={showToast}
          />
          <EncyclopediaModal
            item={encyclopediaItem}
            onClose={() => setEncyclopediaItem(null)}
          />
          <PosterModal
            open={posterOpen}
            weekData={weeksData[activeWeekId]}
            onClose={() => setPosterOpen(false)}
            onSaved={() => showToast('高清成长长图已保存至系统相册')}
          />
        </>
      ) : (
        <TeacherView
          activeTab={teacherTab}
          onTabChange={setTeacherTab}
          voiceNotes={voiceNotes}
          onAddVoiceNote={(note) => setVoiceNotes((prev) => [note, ...prev])}
          uploadedPhotos={uploadedPhotos}
          onSetUploadedPhotos={setUploadedPhotos}
          onSyncAssignedPhotos={handleSyncAssignedPhotos}
          duplicateAlert={duplicateAlert}
          onResolveDuplicate={handleResolveDuplicate}
          missingAlert={missingAlert}
          onResolveMissing={handleResolveMissing}
          drafts={drafts}
          onToggleApprove={handleToggleApprove}
          onToggleDraftPhoto={handleToggleDraftPhoto}
          onUpdateDraftText={handleUpdateDraftText}
          publishedInfo={publishedInfo}
          onPublishAll={handlePublishAll}
          onShowToast={showToast}
        />
      )}
    </WeChatShell>
  );
}
