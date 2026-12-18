import React, { createContext, useCallback, useContext, useState } from 'react';
import { CAT_FAMILIES, ICON_META, TILE_MAP } from '../game/catalog';
import { BoardIconType } from '../game/types';
import { BoardIconSVG, ManekiNekoStatueSVG } from './CatIllustrations';

export type HoverTooltipPayload =
  | { kind: 'icon'; icon: BoardIconType }
  | { kind: 'tile'; defId: string; points?: number; remaining?: number }
  | { kind: 'statue'; points: number };

interface TooltipState {
  payload: HoverTooltipPayload;
  x: number;
  y: number;
}

interface TooltipContextValue {
  showTooltip: (payload: HoverTooltipPayload, e: React.MouseEvent) => void;
  moveTooltip: (e: React.MouseEvent) => void;
  hideTooltip: () => void;
}

const TooltipContext = createContext<TooltipContextValue>({
  showTooltip: () => {},
  moveTooltip: () => {},
  hideTooltip: () => {},
});

export function useHoverTooltip() {
  return useContext(TooltipContext);
}

export const HoverTooltipProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tip, setTip] = useState<TooltipState | null>(null);

  const showTooltip = useCallback((payload: HoverTooltipPayload, e: React.MouseEvent) => {
    setTip({ payload, x: e.clientX, y: e.clientY });
  }, []);

  const moveTooltip = useCallback((e: React.MouseEvent) => {
    setTip((prev) => (prev ? { ...prev, x: e.clientX, y: e.clientY } : null));
  }, []);

  const hideTooltip = useCallback(() => {
    setTip(null);
  }, []);

  // Clamp tooltip position inside viewport cleanly
  const computePosition = (x: number, y: number) => {
    const W = typeof window !== 'undefined' ? window.innerWidth : 1200;
    const H = typeof window !== 'undefined' ? window.innerHeight : 800;
    const cardW = 270;
    const cardH = 140;
    const left = x + 16 + cardW > W ? Math.max(10, x - cardW - 14) : x + 16;
    const top = y + 16 + cardH > H ? Math.max(10, y - cardH - 12) : y + 16;
    return { left, top };
  };

  return (
    <TooltipContext.Provider value={{ showTooltip, moveTooltip, hideTooltip }}>
      {children}
      {tip && (
        <div
          style={computePosition(tip.x, tip.y)}
          className="fixed z-[100] pointer-events-none w-[268px] bg-[#FFFDF8]/98 backdrop-blur-md rounded-2xl border-2 border-amber-300 shadow-xl p-3 text-left transition-opacity duration-100"
        >
          {tip.payload.kind === 'icon' && (() => {
            const meta = ICON_META[tip.payload.icon];
            return (
              <div className="flex items-start gap-2.5">
                <div className="shrink-0 mt-0.5">
                  <BoardIconSVG icon={tip.payload.icon} size={34} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-black text-[#3E2718]">{meta.name}</span>
                    <span
                      style={{ backgroundColor: meta.bg, color: meta.color }}
                      className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-full"
                    >
                      {meta.tierLabel}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#5C4532] leading-snug mt-1">
                    {meta.detailDesc}
                  </p>
                </div>
              </div>
            );
          })()}

          {tip.payload.kind === 'tile' && (() => {
            const def = TILE_MAP[tip.payload.defId];
            if (!def) return null;
            const fam = def.family ? CAT_FAMILIES[def.family] : null;
            const tierInfo =
              def.category === 'green'
                ? {
                    label: '一級綠化設施',
                    howToGet: '蓋住「貓抓板」（或更高級的貓砂盆／貓薄荷盆栽）即可領取',
                    bg: '#ECFCCB',
                    color: '#4D7C0F',
                  }
                : def.category === 'house'
                  ? {
                      label: '二級中型貓舍',
                      howToGet: '蓋住「貓砂盆」或「貓薄荷盆栽」即可領取',
                      bg: '#E0F2FE',
                      color: '#0369A1',
                    }
                  : def.category === 'enclosure'
                    ? {
                        label: '三級大型生態區',
                        howToGet: '蓋住「貓薄荷盆栽」即可領取（獨一無二高分板塊）',
                        bg: '#FFEDD5',
                        color: '#C2410C',
                      }
                    : {
                        label: '🦁 7格巨型大貓區（擴充）',
                        howToGet: '回合開始時棄掉手牌中「1張一級綠化＋1張二級貓舍」即可換取並立即放置！',
                        bg: '#FEF3C7',
                        color: '#92400E',
                      };

            return (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-black text-[#3E2718] truncate">{def.name}</span>
                  <span
                    style={{ backgroundColor: tierInfo.bg, color: tierInfo.color }}
                    className="shrink-0 text-[10px] font-extrabold px-1.5 py-0.5 rounded-full"
                  >
                    {tierInfo.label}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap text-[10px]">
                  <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 font-bold">
                    🐾 {def.catBreed}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-stone-100 text-stone-700 font-bold">
                    佔 {def.cells.length} 格
                  </span>
                  {tip.payload.points !== undefined && tip.payload.points > 0 && (
                    <span className="px-1.5 py-0.5 rounded bg-orange-100 text-orange-800 font-black">
                      ⭐ {tip.payload.points} 分
                    </span>
                  )}
                  {fam && (
                    <span
                      style={{
                        backgroundColor: fam.lightBg,
                        color: fam.color,
                        borderColor: fam.borderColor,
                      }}
                      className="px-1.5 py-0.5 rounded border font-bold"
                    >
                      {fam.badgeEmoji} {fam.name}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#5C4532] leading-snug">{def.description}</p>
                <div className="text-[10px] text-amber-900/90 bg-amber-50 rounded-lg px-2 py-1 border border-amber-200/80">
                  💡 {tierInfo.howToGet}
                </div>
              </div>
            );
          })()}

          {tip.payload.kind === 'statue' && (
            <div className="flex items-start gap-2.5">
              <div className="shrink-0 mt-0.5">
                <ManekiNekoStatueSVG points={tip.payload.points} size={36} />
              </div>
              <div>
                <div className="text-xs font-black text-[#3E2718]">
                  黃金招財貓雕像（{tip.payload.points} 分）
                </div>
                <p className="text-[11px] text-[#5C4532] leading-snug mt-1">
                  當你將任一塊 4×4 公園土地除了「雕像坑洞」外的 15 格全數填滿時，自動獲得目前最高分招財貓雕像放入坑洞！
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </TooltipContext.Provider>
  );
};
