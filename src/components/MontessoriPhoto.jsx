import React, { useState } from 'react';

// 当本地图片尚未加载或路径缺失时的温润蒙氏杂志风手绘 SVG 兜底，保证绝不出现裂图
function FallbackIllustration({ fallbackKey }) {
  const palettes = {
    pouring: { bg: '#EFE9DF', accent: '#5B7A68', wood: '#C88A55', label: '双壶倒水' },
    insets: { bg: '#F2EBE4', accent: '#C88A55', wood: '#5B7A68', label: '金属嵌板' },
    sponge: { bg: '#EDEFE8', accent: '#5B7A68', wood: '#D4A56A', label: '自我纠错' },
    'pink-tower': { bg: '#F4ECEA', accent: '#C88A55', wood: '#5B7A68', label: '粉红塔' },
    cylinders: { bg: '#EFEBE2', accent: '#A56D3D', wood: '#5B7A68', label: '插座圆柱体' },
    sandpaper: { bg: '#F0ECE4', accent: '#B87A56', wood: '#5B7A68', label: '砂纸字母板' }
  };
  const p = palettes[fallbackKey] || palettes.pouring;

  return (
    <div
      className="w-full h-full flex items-center justify-center relative overflow-hidden"
      style={{ backgroundColor: p.bg }}
    >
      <svg viewBox="0 0 240 180" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id={`sun-${fallbackKey}`} cx="25%" cy="20%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
            <stop offset="100%" stopColor={p.bg} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="240" height="180" fill={p.bg} />
        <rect width="240" height="180" fill={`url(#sun-${fallbackKey})`} />
        {/* 蒙氏原木托盘意象 */}
        <rect x="34" y="118" width="172" height="16" rx="8" fill={p.wood} fillOpacity="0.32" />
        <circle cx="95" cy="92" r="24" fill={p.accent} fillOpacity="0.18" />
        <circle cx="148" cy="86" r="18" fill={p.wood} fillOpacity="0.22" />
        <path
          d="M72 114 C86 84, 152 84, 168 114"
          stroke={p.accent}
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
          strokeOpacity="0.5"
        />
      </svg>
    </div>
  );
}

export default function MontessoriPhoto({
  src,
  fallbackKey,
  alt = '',
  className = '',
  imgClassName = ''
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-[#EFECE5] ${className}`}>
      {!failed && src ? (
        <img
          src={src}
          alt={alt}
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover transition-transform duration-500 ${imgClassName}`}
          loading="lazy"
        />
      ) : (
        <FallbackIllustration fallbackKey={fallbackKey} />
      )}
    </div>
  );
}
