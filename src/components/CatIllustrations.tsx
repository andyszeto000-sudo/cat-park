import React, { useId } from 'react';
import { CAT_FAMILIES, TILE_MAP } from '../game/catalog';
import { getBoundingBox } from '../game/geometry';
import { BoardIconType, Coord } from '../game/types';

// ============================================================
// BOARD ICONS (公園土地圖示)
// ============================================================
export const BoardIconSVG: React.FC<{ icon: BoardIconType; size?: number }> = ({
  icon,
  size = 34,
}) => {
  switch (icon) {
    case 'scratching_post':
      // 貓抓板 (Green tier)
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" className="drop-shadow-xs">
          <circle cx="20" cy="20" r="18" fill="#ECFCCB" stroke="#65A30D" strokeWidth="2.2" />
          {/* Wooden base */}
          <rect x="9" y="29" width="22" height="5" rx="2" fill="#A16207" />
          {/* Sisal scratching post */}
          <rect x="16" y="10" width="8" height="20" rx="2" fill="#EAB308" stroke="#92400E" strokeWidth="1.3" />
          <path d="M16 14 L24 16 M16 18 L24 20 M16 22 L24 24 M16 26 L24 28" stroke="#A16207" strokeWidth="1.2" />
          {/* Hanging yarn ball */}
          <path d="M24 12 Q30 12 29 19" fill="none" stroke="#92400E" strokeWidth="1.2" />
          <circle cx="29" cy="21" r="3.5" fill="#F472B6" stroke="#BE185D" strokeWidth="1" />
          {/* Top cute paw cap */}
          <circle cx="20" cy="9" r="3.2" fill="#84CC16" stroke="#3F6212" strokeWidth="1.2" />
        </svg>
      );

    case 'litter_box':
      // 貓砂盆 (House / Green tier)
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" className="drop-shadow-xs">
          <circle cx="20" cy="20" r="18" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.2" />
          {/* Hooded litter box */}
          <path d="M9 22 C9 12, 31 12, 31 22 L31 30 L9 30 Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.5" />
          {/* Cat ears on hood */}
          <polygon points="12,14 15,9 18,13" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.3" />
          <polygon points="22,13 25,9 28,14" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.3" />
          {/* Arch opening with sand */}
          <path d="M14 29 L14 21 C14 17, 26 17, 26 21 L26 29 Z" fill="#FEF3C7" stroke="#0369A1" strokeWidth="1.2" />
          <path d="M14 26 Q20 24 26 26 L26 29 L14 29 Z" fill="#FCD34D" />
          {/* Tiny paw badge */}
          <circle cx="20" cy="14" r="1.4" fill="#FFFFFF" />
        </svg>
      );

    case 'catnip_pot':
      // 貓薄荷盆栽 (Enclosure / House / Green tier)
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" className="drop-shadow-xs">
          <circle cx="20" cy="20" r="18" fill="#FFEDD5" stroke="#EA580C" strokeWidth="2.2" />
          {/* Terracotta pot */}
          <polygon points="12,23 28,23 26,33 14,33" fill="#EA580C" stroke="#9A3412" strokeWidth="1.4" />
          <rect x="10.5" y="20" width="19" height="4" rx="1.5" fill="#F97316" stroke="#9A3412" strokeWidth="1.3" />
          {/* Catnip leaves */}
          <path d="M20 20 C14 16, 12 10, 18 8 C20 12, 20 16, 20 20 Z" fill="#22C55E" stroke="#15803D" strokeWidth="1.2" />
          <path d="M20 20 C26 16, 28 10, 22 8 C20 12, 20 16, 20 20 Z" fill="#16A34A" stroke="#15803D" strokeWidth="1.2" />
          <path d="M20 19 C16 14, 18 7, 20 6 C22 7, 24 14, 20 19 Z" fill="#4ADE80" stroke="#15803D" strokeWidth="1.2" />
          {/* Sparkle aroma */}
          <circle cx="11" cy="12" r="1.5" fill="#F59E0B" />
          <circle cx="29" cy="11" r="1.5" fill="#F59E0B" />
        </svg>
      );

    case 'construction_fence':
      // 土地擴建圖示：現有草地板塊 + 往外延伸箭頭 + 虛線新土地 (+)
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" className="drop-shadow-xs">
          <circle cx="20" cy="20" r="18" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.2" />
          {/* Existing park tile (left green 2x2 mini-grid) */}
          <rect x="6.5" y="13.5" width="11.5" height="11.5" rx="2" fill="#86EFAC" stroke="#15803D" strokeWidth="1.4" />
          <line x1="12.25" y1="13.5" x2="12.25" y2="25" stroke="#15803D" strokeWidth="0.9" opacity="0.6" />
          <line x1="6.5" y1="19.25" x2="18" y2="19.25" stroke="#15803D" strokeWidth="0.9" opacity="0.6" />
          {/* Expansion arrow pointing right to new land */}
          <path d="M18.8 19.25 L22.2 19.25" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
          <polygon points="21.5,16.8 24.5,19.25 21.5,21.7" fill="#D97706" />
          {/* New dashed park land block on right with + icon */}
          <rect
            x="24.5"
            y="12.5"
            width="10.5"
            height="13.5"
            rx="2.2"
            fill="#FEF9C3"
            stroke="#EA580C"
            strokeWidth="1.6"
            strokeDasharray="2.5 1.8"
          />
          {/* Plus sign inside new land */}
          <line x1="29.75" y1="16.2" x2="29.75" y2="22.3" stroke="#EA580C" strokeWidth="2" strokeLinecap="round" />
          <line x1="26.7" y1="19.25" x2="32.8" y2="19.25" stroke="#EA580C" strokeWidth="2" strokeLinecap="round" />
          {/* Little decorative grass tuft / map corner hint at bottom */}
          <path d="M11 29.5 Q15 27.5 20 29.5 Q25 31.5 29 29.5" fill="none" stroke="#B45309" strokeWidth="1.3" strokeLinecap="round" opacity="0.65" />
        </svg>
      );

    case 'pit':
      // 雕像坑洞 (Cannot be covered; receives Golden Maneki-neko Statue)
      return (
        <svg width={size} height={size} viewBox="0 0 40 40">
          <rect
            x="4"
            y="4"
            width="32"
            height="32"
            rx="7"
            fill="#FDE68A"
            stroke="#B45309"
            strokeWidth="2"
            strokeDasharray="4 2.5"
          />
          <circle cx="20" cy="20" r="10" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.4" />
          {/* Tiny paw silhouette */}
          <ellipse cx="20" cy="22.5" rx="4" ry="3.2" fill="#D97706" opacity="0.65" />
          <circle cx="15.5" cy="17.5" r="1.7" fill="#D97706" opacity="0.65" />
          <circle cx="18.5" cy="15.8" r="1.7" fill="#D97706" opacity="0.65" />
          <circle cx="21.5" cy="15.8" r="1.7" fill="#D97706" opacity="0.65" />
          <circle cx="24.5" cy="17.5" r="1.7" fill="#D97706" opacity="0.65" />
        </svg>
      );
  }
};

// ============================================================
// GOLDEN MANEKI-NEKO STATUE (黃金招財貓雕像)
// ============================================================
export const ManekiNekoStatueSVG: React.FC<{ points: number; size?: number }> = ({
  points,
  size = 44,
}) => (
  <svg width={size} height={size} viewBox="0 0 48 48" className="drop-shadow-sm">
    {/* Pedestal glow */}
    <rect x="3" y="3" width="42" height="42" rx="9" fill="#FEF08A" stroke="#CA8A04" strokeWidth="2.2" />
    {/* Golden body */}
    <ellipse cx="24" cy="31" rx="12" ry="11" fill="#FACC15" stroke="#A16207" strokeWidth="1.6" />
    {/* Raised beckoning paw */}
    <path d="M14 25 C10 21, 10 14, 14 14 C17 14, 17 20, 17 24" fill="#FDE047" stroke="#A16207" strokeWidth="1.5" />
    {/* Head */}
    <circle cx="24" cy="19" r="9.5" fill="#FDE047" stroke="#A16207" strokeWidth="1.6" />
    {/* Ears */}
    <polygon points="16,13 17,6 22,11" fill="#FDE047" stroke="#A16207" strokeWidth="1.5" />
    <polygon points="17.5,11.5 18,8.5 20.5,10.5" fill="#FCA5A5" />
    <polygon points="26,11 31,6 32,13" fill="#FDE047" stroke="#A16207" strokeWidth="1.5" />
    <polygon points="27.5,10.5 30,8.5 30.5,11.5" fill="#FCA5A5" />
    {/* Happy closed eyes */}
    <path d="M19 18.5 Q20.5 16.5 22 18.5" fill="none" stroke="#713F12" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M26 18.5 Q27.5 16.5 29 18.5" fill="none" stroke="#713F12" strokeWidth="1.5" strokeLinecap="round" />
    {/* Cute nose & mouth */}
    <polygon points="23,20 25,20 24,21.4" fill="#EF4444" />
    <path d="M22.2 22 Q24 23.4 25.8 22" fill="none" stroke="#713F12" strokeWidth="1.1" strokeLinecap="round" />
    {/* Red collar & bell */}
    <path d="M16 26.5 Q24 29.5 32 26.5" fill="none" stroke="#DC2626" strokeWidth="2.8" strokeLinecap="round" />
    <circle cx="24" cy="28.5" r="2.2" fill="#FEF08A" stroke="#A16207" strokeWidth="1" />
    {/* Golden Koban coin with point value */}
    <ellipse cx="24" cy="36" rx="7.5" ry="6" fill="#B45309" stroke="#FEF08A" strokeWidth="1.2" />
    <text
      x="24"
      y="39.5"
      textAnchor="middle"
      fontSize="10.5"
      fontWeight="900"
      fill="#FEF9C3"
      fontFamily="Fredoka, sans-serif"
    >
      {points}
    </text>
  </svg>
);

// ============================================================
// Q-VERSION CAT BREED & SCENE ARTWORK FOR ALL 16 TILES
// Rendered in a local coordinate space centered at (cx, cy) with scale s
// ============================================================
function renderTileScene(defId: string, cx: number, cy: number, s: number): React.ReactNode {
  switch (defId) {
    // --------------------------------------------------------
    // TIER 1: GREEN AREAS
    // --------------------------------------------------------
    case 'green_catgrass':
      // 《貓草小花圃》: 嫩綠貓草與小橘貓
      return (
        <g transform={`translate(${cx}, ${cy}) scale(${s})`}>
          {/* Cat grass blades */}
          <path d="M-20 14 Q-22 -2 -14 -10 Q-14 4 -12 14 Z" fill="#4ADE80" stroke="#15803D" strokeWidth="1.2" />
          <path d="M12 14 Q14 2 20 -8 Q22 4 19 14 Z" fill="#22C55E" stroke="#15803D" strokeWidth="1.2" />
          <path d="M-14 16 Q-8 4 -10 -6 Q-4 4 -5 16 Z" fill="#86EFAC" stroke="#15803D" strokeWidth="1" />
          {/* Little Orange Tabby Cat (小橘貓) */}
          <ellipse cx="0" cy="9" rx="11" ry="8" fill="#FB923C" stroke="#9A3412" strokeWidth="1.4" />
          <circle cx="0" cy="-1" r="9.5" fill="#FDBA74" stroke="#9A3412" strokeWidth="1.4" />
          {/* Ears */}
          <polygon points="-8,-6 -7,-14 -2,-9" fill="#FB923C" stroke="#9A3412" strokeWidth="1.3" />
          <polygon points="8,-6 7,-14 2,-9" fill="#FB923C" stroke="#9A3412" strokeWidth="1.3" />
          {/* Forehead tabby M stripes */}
          <path d="M-3 -8 L-2 -5 M0 -9 L0 -5 M3 -8 L2 -5" stroke="#C2410C" strokeWidth="1.3" strokeLinecap="round" />
          {/* Eyes & cheeks */}
          <circle cx="-3.5" cy="-1.5" r="1.6" fill="#3E2723" />
          <circle cx="3.5" cy="-1.5" r="1.6" fill="#3E2723" />
          <circle cx="-3.9" cy="-2" r="0.5" fill="#FFF" />
          <circle cx="3.1" cy="-2" r="0.5" fill="#FFF" />
          <ellipse cx="-6.2" cy="1" rx="1.8" ry="1" fill="#FDA4AF" />
          <ellipse cx="6.2" cy="1" rx="1.8" ry="1" fill="#FDA4AF" />
          <path d="M-1.5 1.5 Q0 3 1.5 1.5" fill="none" stroke="#7C2D12" strokeWidth="1.2" strokeLinecap="round" />
          {/* Tiny flower */}
          <circle cx="13" cy="11" r="2.6" fill="#FEF08A" stroke="#CA8A04" strokeWidth="0.9" />
          <circle cx="13" cy="11" r="1" fill="#F97316" />
        </g>
      );

    case 'green_boardwalk':
      // 《陽光木棧道》: 木步道與曬太陽的白貓
      return (
        <g transform={`translate(${cx}, ${cy}) scale(${s})`}>
          {/* Warm wooden planks */}
          <rect x="-26" y="-12" width="52" height="24" rx="4" fill="#DEB887" stroke="#92400E" strokeWidth="1.3" />
          <path d="M-14 -12 L-14 12 M-2 -12 L-2 12 M10 -12 L10 12 M22 -12 L22 12" stroke="#B45309" strokeWidth="1.1" opacity="0.6" />
          {/* Sun rays */}
          <circle cx="-18" cy="-13" r="6" fill="#FDE047" opacity="0.85" />
          {/* Sunbathing White Cat (白貓) curled up */}
          <ellipse cx="3" cy="4" rx="14" ry="8.5" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.4" />
          <circle cx="-6" cy="-1" r="8" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.4" />
          <polygon points="-12,-5 -11,-12 -6,-7.5" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.2" />
          <polygon points="-1,-7 2,-12 2,-4" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.2" />
          <polygon points="-10.5,-6.5 -10,-10 -7.5,-7.5" fill="#FECDD3" />
          <polygon points="-0.5,-7 1,-10 1.2,-5.5" fill="#FECDD3" />
          {/* Sleeping happy eyes */}
          <path d="M-10 -1 Q-8.5 1 -7 -1" fill="none" stroke="#475569" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M-4.5 -1 Q-3 1 -1.5 -1" fill="none" stroke="#475569" strokeWidth="1.3" strokeLinecap="round" />
          <ellipse cx="-10" cy="1.5" rx="1.6" ry="0.9" fill="#FDA4AF" />
          <ellipse cx="-2" cy="1.5" rx="1.6" ry="0.9" fill="#FDA4AF" />
          {/* Fluffy curled tail */}
          <path d="M16 4 Q21 -3 14 -6" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
          <path d="M16 4 Q21 -3 14 -6" fill="none" stroke="#94A3B8" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      );

    case 'green_sakura':
      // 《櫻花散步小徑》: 飄落花瓣與追蝴蝶的虎斑貓
      return (
        <g transform={`translate(${cx}, ${cy}) scale(${s})`}>
          {/* Pink cobblestone path */}
          <rect x="-34" y="-8" width="68" height="16" rx="8" fill="#FBCFE8" opacity="0.7" />
          {/* Falling sakura petals */}
          <ellipse cx="-26" cy="-9" rx="3.2" ry="1.8" transform="rotate(-25 -26 -9)" fill="#F472B6" />
          <ellipse cx="-16" cy="9" rx="3" ry="1.6" transform="rotate(20 -16 9)" fill="#F9A8D4" />
          <ellipse cx="22" cy="8" rx="3.2" ry="1.8" transform="rotate(-15 22 8)" fill="#F472B6" />
          <ellipse cx="30" cy="-8" rx="2.8" ry="1.6" transform="rotate(30 30 -8)" fill="#EC4899" />
          {/* Golden Butterfly */}
          <g transform="translate(17, -7)">
            <ellipse cx="-2.5" cy="-1.5" rx="3.2" ry="2.2" fill="#FACC15" stroke="#B45309" strokeWidth="0.9" />
            <ellipse cx="2.5" cy="-1.5" rx="3.2" ry="2.2" fill="#FDE047" stroke="#B45309" strokeWidth="0.9" />
            <line x1="0" y1="-3" x2="0" y2="2" stroke="#78350F" strokeWidth="1.1" />
          </g>
          {/* Playful Tabby Cat (虎斑貓) */}
          <ellipse cx="-2" cy="6" rx="11" ry="7" fill="#A8A29E" stroke="#44403C" strokeWidth="1.4" />
          <path d="M-7 1 L-5 7 M-2 0 L-1 7 M3 1 L4 7" stroke="#57534E" strokeWidth="1.4" />
          <circle cx="5" cy="-2" r="8" fill="#D6D3D1" stroke="#44403C" strokeWidth="1.4" />
          <polygon points="0,-7 1,-13 5,-9" fill="#A8A29E" stroke="#44403C" strokeWidth="1.2" />
          <polygon points="7,-9 11,-13 11,-6" fill="#A8A29E" stroke="#44403C" strokeWidth="1.2" />
          {/* Raised paw reaching for butterfly */}
          <path d="M10 3 Q14 -1 13 -3" fill="none" stroke="#D6D3D1" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="3" cy="-2.5" r="1.4" fill="#1C1917" />
          <circle cx="8" cy="-2.5" r="1.4" fill="#1C1917" />
          <polygon points="5,-0.5 6.5,-0.5 5.7,0.8" fill="#FB7185" />
        </g>
      );

    case 'green_fountain':
      // 《轉角噴泉飲水機》: 小噴泉與喝水的賓士貓
      return (
        <g transform={`translate(${cx}, ${cy}) scale(${s})`}>
          {/* Stone fountain basin */}
          <ellipse cx="-10" cy="6" rx="13" ry="7" fill="#93C5FD" stroke="#0284C7" strokeWidth="1.5" />
          <ellipse cx="-10" cy="4" rx="10" ry="4.5" fill="#38BDF8" />
          {/* Water spout */}
          <path d="M-10 4 L-10 -8" stroke="#E0F2FE" strokeWidth="3" strokeLinecap="round" />
          <path d="M-10 -8 Q-17 -12 -18 -2 M-10 -8 Q-3 -12 -2 -2" fill="none" stroke="#BAE6FD" strokeWidth="1.8" strokeLinecap="round" />
          {/* Tuxedo Cat (賓士貓) drinking */}
          <ellipse cx="11" cy="8" rx="10" ry="7.5" fill="#1E293B" stroke="#0F172A" strokeWidth="1.4" />
          <circle cx="6" cy="-1" r="8.5" fill="#1E293B" stroke="#0F172A" strokeWidth="1.4" />
          {/* White tuxedo muzzle & bib */}
          <path d="M1 1 C1 -3, 6 -4, 6 0 C6 -4, 11 -3, 11 1 C11 6, 1 6, 1 1 Z" fill="#FFFFFF" />
          <ellipse cx="10" cy="11" rx="4" ry="3.5" fill="#FFFFFF" />
          {/* Ears */}
          <polygon points="0,-6 1,-13 5,-8" fill="#1E293B" stroke="#0F172A" strokeWidth="1.2" />
          <polygon points="8,-8 12,-13 12,-5" fill="#1E293B" stroke="#0F172A" strokeWidth="1.2" />
          {/* Eyes & pink tongue */}
          <circle cx="3" cy="-2.5" r="1.4" fill="#FDE047" />
          <circle cx="9" cy="-2.5" r="1.4" fill="#FDE047" />
          <circle cx="3" cy="-2.5" r="0.6" fill="#0F172A" />
          <circle cx="9" cy="-2.5" r="0.6" fill="#0F172A" />
          <ellipse cx="6" cy="4.2" rx="1.6" ry="1.8" fill="#FB7185" />
        </g>
      );

    // --------------------------------------------------------
    // TIER 2: ANIMAL HOUSES (4-cell Tetrominoes)
    // --------------------------------------------------------
    case 'house_british':
      // 《英倫雙層貓別墅》: 紅磚小屋與英國短毛貓 (O-shape 2x2)
      return (
        <g transform={`translate(${cx}, ${cy}) scale(${s * 1.15})`}>
          {/* Red brick cottage */}
          <rect x="-24" y="-8" width="48" height="28" rx="3" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="1.5" />
          {/* Brick lines */}
          <path d="M-24 0 L24 0 M-24 8 L24 8 M-12 -8 L-12 0 M12 -8 L12 0 M0 0 L0 8" stroke="#FCA5A5" strokeWidth="0.9" opacity="0.5" />
          {/* Slate roof & chimney */}
          <polygon points="-28,-7 0,-26 28,-7" fill="#475569" stroke="#1E293B" strokeWidth="1.5" />
          <rect x="12" y="-23" width="6" height="10" fill="#991B1B" stroke="#7F1D1D" strokeWidth="1.2" />
          {/* Arch window */}
          <path d="M-10 18 L-10 2 C-10 -5, 10 -5, 10 2 L10 18 Z" fill="#FEF3C7" stroke="#78350F" strokeWidth="1.5" />
          {/* British Shorthair (英國短毛貓 - Blue-grey round face + amber eyes) */}
          <circle cx="0" cy="8" r="9.5" fill="#64748B" stroke="#334155" strokeWidth="1.4" />
          <polygon points="-8,2 -7,-4 -3,0" fill="#64748B" stroke="#334155" strokeWidth="1.2" />
          <polygon points="8,2 7,-4 3,0" fill="#64748B" stroke="#334155" strokeWidth="1.2" />
          {/* Iconic copper/amber eyes */}
          <circle cx="-3.6" cy="7.5" r="2.1" fill="#F59E0B" stroke="#78350F" strokeWidth="0.8" />
          <circle cx="3.6" cy="7.5" r="2.1" fill="#F59E0B" stroke="#78350F" strokeWidth="0.8" />
          <circle cx="-3.6" cy="7.5" r="1" fill="#1E293B" />
          <circle cx="3.6" cy="7.5" r="1" fill="#1E293B" />
          <polygon points="-1.2,10 1.2,10 0,11.4" fill="#334155" />
          <path d="M-2.2 12 Q0 13.8 2.2 12" fill="none" stroke="#1E293B" strokeWidth="1.1" strokeLinecap="round" />
        </g>
      );

    case 'house_siamese':
      // 《暹羅貓轉角咖啡廳》: 露天咖啡座與暹羅貓 (L-shape)
      return (
        <g transform={`translate(${cx}, ${cy}) scale(${s * 1.05})`}>
          {/* Striped cafe awning */}
          <rect x="-24" y="-22" width="48" height="10" rx="2" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.3" />
          <rect x="-16" y="-22" width="8" height="10" fill="#FEF3C7" />
          <rect x="0" y="-22" width="8" height="10" fill="#FEF3C7" />
          <rect x="16" y="-22" width="8" height="10" fill="#FEF3C7" />
          {/* Cafe table & latte cup */}
          <ellipse cx="14" cy="12" rx="11" ry="5" fill="#FFFBEB" stroke="#92400E" strokeWidth="1.3" />
          <rect x="10" y="3" width="8" height="7" rx="1.5" fill="#FFFFFF" stroke="#78350F" strokeWidth="1.2" />
          <path d="M18 5 C21 5, 21 9, 18 9" fill="none" stroke="#78350F" strokeWidth="1.2" />
          <path d="M13 1 Q14 -2 12 -4 M16 1 Q17 -2 15 -4" fill="none" stroke="#D97706" strokeWidth="1.1" opacity="0.7" />
          {/* Siamese Cat (暹羅貓 - Cream body, dark seal-brown ears/mask/paws, blue eyes!) */}
          <ellipse cx="-6" cy="11" rx="10" ry="9" fill="#FEF3C7" stroke="#78350F" strokeWidth="1.4" />
          <circle cx="-6" cy="-1" r="9" fill="#FEF3C7" stroke="#78350F" strokeWidth="1.4" />
          {/* Seal-point dark ears */}
          <polygon points="-14,-6 -13,-15 -7,-9" fill="#451A03" stroke="#290F02" strokeWidth="1.2" />
          <polygon points="2,-6 1,-15 -5,-9" fill="#451A03" stroke="#290F02" strokeWidth="1.2" />
          {/* Seal-point dark mask */}
          <ellipse cx="-6" cy="0" rx="6.2" ry="4.8" fill="#451A03" />
          {/* Bright sapphire blue eyes */}
          <circle cx="-9" cy="-1" r="1.8" fill="#38BDF8" />
          <circle cx="-3" cy="-1" r="1.8" fill="#38BDF8" />
          <circle cx="-9" cy="-1" r="0.7" fill="#0F172A" />
          <circle cx="-3" cy="-1" r="0.7" fill="#0F172A" />
          <polygon points="-7,1.5 -5,1.5 -6,2.8" fill="#FCA5A5" />
        </g>
      );

    case 'house_scottish':
      // 《蘇格蘭折耳貓觀景台》: 木製瞭望台與折耳貓 (T-shape)
      return (
        <g transform={`translate(${cx}, ${cy}) scale(${s * 1.05})`}>
          {/* Wooden lookout railing & tower */}
          <rect x="-26" y="4" width="52" height="12" rx="2" fill="#B45309" stroke="#78350F" strokeWidth="1.4" />
          <path d="M-18 4 L-18 16 M-8 4 L-8 16 M8 4 L8 16 M18 4 L18 16" stroke="#FEF3C7" strokeWidth="1.8" />
          {/* Telescope on right */}
          <line x1="17" y1="-2" x2="25" y2="-10" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="20" y1="-5" x2="20" y2="5" stroke="#475569" strokeWidth="1.8" />
          {/* Scottish Fold Cat (蘇格蘭折耳貓 - Round head, iconic folded-down ears!) */}
          <ellipse cx="-2" cy="8" rx="11" ry="8" fill="#E2E8F0" stroke="#475569" strokeWidth="1.4" />
          <circle cx="-2" cy="-5" r="10.5" fill="#F1F5F9" stroke="#475569" strokeWidth="1.4" />
          {/* Folded-down ears! */}
          <path d="M-12 -8 C-13 -14, -7 -15, -5 -12 Z" fill="#CBD5E1" stroke="#475569" strokeWidth="1.3" />
          <path d="M8 -8 C9 -14, 3 -15, 1 -12 Z" fill="#CBD5E1" stroke="#475569" strokeWidth="1.3" />
          {/* Big owl-like round eyes */}
          <circle cx="-6" cy="-5" r="2.4" fill="#F59E0B" stroke="#78350F" strokeWidth="0.9" />
          <circle cx="2" cy="-5" r="2.4" fill="#F59E0B" stroke="#78350F" strokeWidth="0.9" />
          <circle cx="-6" cy="-5" r="1.3" fill="#0F172A" />
          <circle cx="2" cy="-5" r="1.3" fill="#0F172A" />
          <circle cx="-6.6" cy="-5.6" r="0.5" fill="#FFF" />
          <circle cx="1.4" cy="-5.6" r="0.5" fill="#FFF" />
          <polygon points="-3.2,-2 -0.8,-2 -2,-0.8" fill="#FDA4AF" />
          <path d="M-4 0 Q-2 2 0 0" fill="none" stroke="#475569" strokeWidth="1.1" strokeLinecap="round" />
        </g>
      );

    case 'house_abyssinian':
      // 《阿比西尼亞貓跑酷迷宮》: 高低跳台與阿比西尼亞貓 (S-shape)
      return (
        <g transform={`translate(${cx}, ${cy}) scale(${s * 1.05})`}>
          {/* Multi-level climbing platforms */}
          <rect x="-24" y="8" width="20" height="5" rx="2" fill="#D97706" stroke="#78350F" strokeWidth="1.2" />
          <rect x="-4" y="-2" width="22" height="5" rx="2" fill="#F59E0B" stroke="#78350F" strokeWidth="1.2" />
          <rect x="8" y="-14" width="18" height="5" rx="2" fill="#D97706" stroke="#78350F" strokeWidth="1.2" />
          {/* Climbing posts */}
          <rect x="-16" y="13" width="4" height="8" fill="#92400E" />
          <rect x="5" y="3" width="4" height="14" fill="#92400E" />
          {/* Abyssinian Cat (阿比西尼亞貓 - Sleek ruddy/cinnamon coat, huge alert ears, green eyes) */}
          <ellipse cx="4" cy="-7" rx="10" ry="6" fill="#C2410C" stroke="#7C2D12" strokeWidth="1.3" />
          <circle cx="-4" cy="-12" r="7.5" fill="#EA580C" stroke="#7C2D12" strokeWidth="1.3" />
          {/* Large signature Abyssinian ears */}
          <polygon points="-11,-15 -13,-25 -5,-18" fill="#C2410C" stroke="#7C2D12" strokeWidth="1.3" />
          <polygon points="-2,-18 2,-25 3,-15" fill="#C2410C" stroke="#7C2D12" strokeWidth="1.3" />
          <polygon points="-10,-16.5 -11,-22 -6.5,-18" fill="#FDBA74" />
          <polygon points="-1,-18 1,-22 1.8,-16.5" fill="#FDBA74" />
          {/* Emerald eyes */}
          <circle cx="-6.8" cy="-12.5" r="1.5" fill="#4ADE80" />
          <circle cx="-1.2" cy="-12.5" r="1.5" fill="#4ADE80" />
          <circle cx="-6.8" cy="-12.5" r="0.6" fill="#1C1917" />
          <circle cx="-1.2" cy="-12.5" r="0.6" fill="#1C1917" />
          {/* Long agile tail */}
          <path d="M13 -7 Q21 -12 20 -20" fill="none" stroke="#C2410C" strokeWidth="3.2" strokeLinecap="round" />
        </g>
      );

    // --------------------------------------------------------
    // TIER 3: ENCLOSURES (5-cell Pentominoes)
    // --------------------------------------------------------
    case 'enc_nordic':
      // 《北歐針葉林區》: 高大松樹林與蓬鬆大尾巴的挪威森林貓 (P-pentomino)
      return (
        <g transform={`translate(${cx}, ${cy}) scale(${s * 1.15})`}>
          {/* Tall Nordic pine trees */}
          <polygon points="-22,12 -14,-18 -6,12" fill="#065F46" stroke="#064E3B" strokeWidth="1.2" />
          <polygon points="-14,-18 -18,-4 -10,-4" fill="#ECFDF5" opacity="0.85" />
          <polygon points="8,10 16,-20 24,10" fill="#047857" stroke="#064E3B" strokeWidth="1.2" />
          <polygon points="16,-20 12,-6 20,-6" fill="#ECFDF5" opacity="0.85" />
          {/* Norwegian Forest Cat (挪威森林貓 - Fluffy mane & huge bushy tail) */}
          {/* Huge bushy tail */}
          <path d="M9 12 C22 10, 24 -4, 14 -6 C10 -6, 12 4, 8 8" fill="#78716C" stroke="#44403C" strokeWidth="1.4" />
          <ellipse cx="-1" cy="11" rx="12" ry="8.5" fill="#A8A29E" stroke="#44403C" strokeWidth="1.4" />
          {/* White fluffy chest ruff */}
          <path d="M-8 6 Q-1 16 6 6 Q-1 10 -8 6 Z" fill="#FFFFFF" />
          <circle cx="-1" cy="-2" r="9.5" fill="#D6D3D1" stroke="#44403C" strokeWidth="1.4" />
          <polygon points="-9,-7 -9,-16 -3,-10" fill="#78716C" stroke="#44403C" strokeWidth="1.2" />
          <polygon points="7,-7 7,-16 1,-10" fill="#78716C" stroke="#44403C" strokeWidth="1.2" />
          {/* Green forest eyes */}
          <circle cx="-4.5" cy="-2.5" r="1.7" fill="#10B981" />
          <circle cx="2.5" cy="-2.5" r="1.7" fill="#10B981" />
          <circle cx="-4.5" cy="-2.5" r="0.7" fill="#0F172A" />
          <circle cx="2.5" cy="-2.5" r="0.7" fill="#0F172A" />
          <polygon points="-2,0 0,0 -1,1.3" fill="#FCA5A5" />
        </g>
      );

    case 'enc_onsen':
      // 《和風露天溫泉區》: 木桶溫泉與頭頂小毛巾的日本三花貓 (U-pentomino)
      return (
        <g transform={`translate(${cx}, ${cy}) scale(${s * 1.1})`}>
          {/* Steaming Hinoki wooden barrel hot spring */}
          <ellipse cx="0" cy="11" rx="22" ry="10" fill="#B45309" stroke="#78350F" strokeWidth="1.6" />
          <ellipse cx="0" cy="7" rx="19" ry="7.5" fill="#7DD3FC" stroke="#0284C7" strokeWidth="1.2" />
          {/* Steam wisps */}
          <path d="M-16 -2 Q-18 -9 -14 -14 M16 -2 Q18 -9 14 -14" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
          {/* Japanese Calico Cat (日本三花貓) soaking in water */}
          <circle cx="0" cy="-2" r="10" fill="#FFFFFF" stroke="#44403C" strokeWidth="1.4" />
          {/* Orange & black calico patches */}
          <path d="M-10 -4 C-10 -11, -3 -12, -2 -6 C-4 -3, -8 -2, -10 -4 Z" fill="#FB923C" />
          <path d="M10 -3 C10 -10, 3 -11, 3 -5 C5 -2, 8 -1, 10 -3 Z" fill="#1E293B" />
          {/* Ears */}
          <polygon points="-9,-8 -9,-15 -4,-10" fill="#FB923C" stroke="#44403C" strokeWidth="1.2" />
          <polygon points="9,-8 9,-15 4,-10" fill="#1E293B" stroke="#44403C" strokeWidth="1.2" />
          {/* Folded white Onsen towel on head! */}
          <rect x="-6.5" y="-14" width="13" height="5" rx="2" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.2" />
          {/* Relaxed bliss eyes & rosy cheeks */}
          <path d="M-5.5 -2 Q-3.5 0 -1.5 -2" fill="none" stroke="#1E293B" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M1.5 -2 Q3.5 0 5.5 -2" fill="none" stroke="#1E293B" strokeWidth="1.5" strokeLinecap="round" />
          <ellipse cx="-6.5" cy="1" rx="2" ry="1.1" fill="#FCA5A5" />
          <ellipse cx="6.5" cy="1" rx="2" ry="1.1" fill="#FCA5A5" />
        </g>
      );

    case 'enc_canada':
      // 《加拿大落葉松營地》: 營火帳篷與體型壯碩的緬因貓 (L-pentomino)
      return (
        <g transform={`translate(${cx}, ${cy}) scale(${s * 1.1})`}>
          {/* Camping tent */}
          <polygon points="-24,14 -12,-14 0,14" fill="#F97316" stroke="#9A3412" strokeWidth="1.4" />
          <polygon points="-15,14 -12,-2 -9,14" fill="#431407" />
          {/* Campfire */}
          <path d="M14 14 Q11 4 16 1 Q20 6 18 14 Z" fill="#EF4444" />
          <path d="M15 14 Q14 8 16 6 Q18 9 17 14 Z" fill="#FDE047" />
          <line x1="11" y1="15" x2="21" y2="15" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
          {/* Sturdy Maine Coon (緬因貓 - Broad muzzle, lynx ear tufts, rich brown tabby) */}
          <ellipse cx="2" cy="10" rx="11" ry="8.5" fill="#78350F" stroke="#451A03" strokeWidth="1.4" />
          <circle cx="2" cy="-2" r="9.5" fill="#92400E" stroke="#451A03" strokeWidth="1.4" />
          {/* Iconic Maine Coon ear tufts! */}
          <polygon points="-6,-8 -7,-18 -1,-10" fill="#78350F" stroke="#451A03" strokeWidth="1.2" />
          <polygon points="10,-8 11,-18 5,-10" fill="#78350F" stroke="#451A03" strokeWidth="1.2" />
          <line x1="-7" y1="-18" x2="-8" y2="-21" stroke="#451A03" strokeWidth="1.4" />
          <line x1="11" y1="-18" x2="12" y2="-21" stroke="#451A03" strokeWidth="1.4" />
          {/* Broad cream muzzle */}
          <ellipse cx="2" cy="1.5" rx="4.8" ry="3.2" fill="#FEF3C7" />
          <circle cx="-2" cy="-3.5" r="1.6" fill="#FDE047" />
          <circle cx="6" cy="-3.5" r="1.6" fill="#FDE047" />
          <circle cx="-2" cy="-3.5" r="0.7" fill="#1C1917" />
          <circle cx="6" cy="-3.5" r="0.7" fill="#1C1917" />
          <polygon points="0.8,0 3.2,0 2,1.4" fill="#451A03" />
        </g>
      );

    case 'enc_greece':
      // 《希臘愛琴海階梯莊園》: 藍白階梯小屋與慵懶的布偶貓 (W-pentomino)
      return (
        <g transform={`translate(${cx}, ${cy}) scale(${s * 1.1})`}>
          {/* Blue dome & white Aegean villa */}
          <path d="M-20 -4 C-20 -18, 4 -18, 4 -4 Z" fill="#2563EB" stroke="#1E40AF" strokeWidth="1.4" />
          <rect x="-22" y="-4" width="28" height="18" rx="2" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="1.4" />
          <rect x="-12" y="2" width="8" height="12" rx="4" fill="#60A5FA" />
          {/* Terraced steps */}
          <rect x="6" y="4" width="16" height="5" fill="#EFF6FF" stroke="#60A5FA" strokeWidth="1" />
          <rect x="10" y="9" width="14" height="5" fill="#DBEAFE" stroke="#60A5FA" strokeWidth="1" />
          {/* Ragdoll Cat (布偶貓 - Fluffy white, soft grey-brown mask/ears, dreamy blue eyes!) */}
          <ellipse cx="5" cy="9" rx="11" ry="7.5" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.3" />
          <circle cx="5" cy="-2" r="9" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.3" />
          {/* Ragdoll bicolor V-mask */}
          <path d="M-3 -5 L2 -1 L-2 2 C-5 0, -5 -3, -3 -5 Z" fill="#94A3B8" />
          <path d="M13 -5 L8 -1 L12 2 C15 0, 15 -3, 13 -5 Z" fill="#94A3B8" />
          <polygon points="-3,-7 -2,-15 3,-10" fill="#64748B" stroke="#475569" strokeWidth="1.2" />
          <polygon points="13,-7 12,-15 7,-10" fill="#64748B" stroke="#475569" strokeWidth="1.2" />
          {/* Dreamy ocean-blue eyes */}
          <circle cx="1.5" cy="-2" r="1.9" fill="#3B82F6" />
          <circle cx="8.5" cy="-2" r="1.9" fill="#3B82F6" />
          <circle cx="1.5" cy="-2" r="0.8" fill="#0F172A" />
          <circle cx="8.5" cy="-2" r="0.8" fill="#0F172A" />
          <polygon points="4,0.5 6,0.5 5,1.8" fill="#FDA4AF" />
        </g>
      );

    case 'enc_persia':
      // 《波斯皇家空中花園》: 華麗噴水池與高貴長毛的波斯貓 (X-pentomino)
      return (
        <g transform={`translate(${cx}, ${cy}) scale(${s * 1.15})`}>
          {/* Ornate golden fountain & arch */}
          <ellipse cx="0" cy="14" rx="20" ry="6" fill="#C084FC" stroke="#7E22CE" strokeWidth="1.4" />
          <ellipse cx="0" cy="12" rx="16" ry="4" fill="#67E8F9" />
          <path d="M-15 10 Q-18 -6 -10 -12 M15 10 Q18 -6 10 -12" fill="none" stroke="#BAE6FD" strokeWidth="1.8" strokeLinecap="round" />
          {/* Noble Persian Cat (波斯貓 - Ultra-fluffy cloud silhouette + golden crown!) */}
          <circle cx="0" cy="7" r="11" fill="#FAF5FF" stroke="#9333EA" strokeWidth="1.3" />
          <circle cx="0" cy="-3" r="10.5" fill="#FFFFFF" stroke="#9333EA" strokeWidth="1.3" />
          {/* Small fluffy ears */}
          <polygon points="-9,-9 -9,-14 -4,-11" fill="#F3E8FF" stroke="#9333EA" strokeWidth="1.2" />
          <polygon points="9,-9 9,-14 4,-11" fill="#F3E8FF" stroke="#9333EA" strokeWidth="1.2" />
          {/* Royal Golden Crown */}
          <polygon points="-5,-12 -6,-18 -2,-15 0,-19 2,-15 6,-18 5,-12" fill="#FACC15" stroke="#A16207" strokeWidth="1.1" />
          {/* Cute flat Persian face */}
          <circle cx="-4" cy="-3" r="1.8" fill="#D97706" />
          <circle cx="4" cy="-3" r="1.8" fill="#D97706" />
          <circle cx="-4" cy="-3" r="0.8" fill="#1E293B" />
          <circle cx="4" cy="-3" r="0.8" fill="#1E293B" />
          <ellipse cx="0" cy="-1.5" rx="1.6" ry="1.1" fill="#FDA4AF" />
          <path d="M-2.5 0.5 Q0 2 2.5 0.5" fill="none" stroke="#6B21A8" strokeWidth="1.1" strokeLinecap="round" />
        </g>
      );

    case 'enc_jungle':
      // 《熱帶雨林探險區》: 熱帶藤蔓與豹紋野性的孟加拉豹貓 (Z-pentomino)
      return (
        <g transform={`translate(${cx}, ${cy}) scale(${s * 1.15})`}>
          {/* Tropical monstera leaves & vines */}
          <ellipse cx="-16" cy="-8" rx="9" ry="5" transform="rotate(-30 -16 -8)" fill="#16A34A" stroke="#14532D" strokeWidth="1.2" />
          <ellipse cx="16" cy="-6" rx="9" ry="5" transform="rotate(25 16 -6)" fill="#22C55E" stroke="#14532D" strokeWidth="1.2" />
          <path d="M-20 -18 Q-10 -8 -18 10 M18 -18 Q12 -6 20 12" fill="none" stroke="#15803D" strokeWidth="2" />
          {/* Bengal Cat (孟加拉豹貓 - Golden coat with unmistakable leopard rosettes!) */}
          <ellipse cx="0" cy="10" rx="12" ry="8" fill="#F59E0B" stroke="#78350F" strokeWidth="1.4" />
          {/* Leopard rosette spots on body */}
          <circle cx="-6" cy="9" r="2.2" fill="#78350F" />
          <circle cx="0" cy="12" r="2.2" fill="#78350F" />
          <circle cx="6" cy="8.5" r="2.2" fill="#78350F" />
          <circle cx="0" cy="-2" r="9" fill="#FBBF24" stroke="#78350F" strokeWidth="1.4" />
          <polygon points="-8,-7 -8,-15 -2,-9" fill="#D97706" stroke="#78350F" strokeWidth="1.2" />
          <polygon points="8,-7 8,-15 2,-9" fill="#D97706" stroke="#78350F" strokeWidth="1.2" />
          {/* Wild forehead stripes & emerald eyes */}
          <path d="M-3 -9 L-2 -6 M0 -10 L0 -6 M3 -9 L2 -6" stroke="#78350F" strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="-3.8" cy="-2.5" r="1.7" fill="#22C55E" />
          <circle cx="3.8" cy="-2.5" r="1.7" fill="#22C55E" />
          <circle cx="-3.8" cy="-2.5" r="0.7" fill="#0F172A" />
          <circle cx="3.8" cy="-2.5" r="0.7" fill="#0F172A" />
          <polygon points="-1.2,0.5 1.2,0.5 0,1.8" fill="#B45309" />
        </g>
      );

    case 'enc_castle':
      // 《魔法古堡長廊》: 南瓜燈、巫師帽與孟買黑貓 (T-pentomino)
      return (
        <g transform={`translate(${cx}, ${cy}) scale(${s * 1.15})`}>
          {/* Glowing Jack-o'-lantern pumpkin */}
          <ellipse cx="15" cy="10" rx="8" ry="6.5" fill="#F97316" stroke="#9A3412" strokeWidth="1.2" />
          <rect x="14" y="2" width="2.2" height="3" fill="#15803D" />
          <polygon points="12,9 14,9 13,7.5" fill="#FEF08A" />
          <polygon points="16,9 18,9 17,7.5" fill="#FEF08A" />
          <path d="M12 12 Q15 14 18 12" fill="none" stroke="#FEF08A" strokeWidth="1.2" />
          {/* Magic stars */}
          <circle cx="-16" cy="-12" r="1.8" fill="#FDE047" />
          <circle cx="17" cy="-10" r="1.5" fill="#FDE047" />
          {/* Bombay Black Cat (孟買黑貓) with Wizard Hat! */}
          <ellipse cx="-3" cy="11" rx="10" ry="7.5" fill="#18181B" stroke="#09090B" strokeWidth="1.3" />
          <circle cx="-3" cy="0" r="9" fill="#18181B" stroke="#09090B" strokeWidth="1.3" />
          <polygon points="-11,-4 -10,-12 -5,-7" fill="#18181B" />
          <polygon points="5,-4 4,-12 -1,-7" fill="#18181B" />
          {/* Purple Wizard Hat */}
          <ellipse cx="-3" cy="-8" rx="12" ry="3" fill="#7C3AED" stroke="#4C1D95" strokeWidth="1.2" />
          <polygon points="-9,-8 -3,-23 4,-8" fill="#7C3AED" stroke="#4C1D95" strokeWidth="1.2" />
          <rect x="-7.5" y="-11" width="9" height="2.4" fill="#FACC15" />
          {/* Iconic copper-gold Bombay eyes! */}
          <circle cx="-6.5" cy="-0.5" r="2.1" fill="#FACC15" />
          <circle cx="0.5" cy="-0.5" r="2.1" fill="#FACC15" />
          <ellipse cx="-6.5" cy="-0.5" rx="0.6" ry="1.6" fill="#09090B" />
          <ellipse cx="0.5" cy="-0.5" rx="0.6" ry="1.6" fill="#09090B" />
        </g>
      );

    case 'enc_egypt':
      // 《埃及金字塔沙丘區》: 迷你金字塔與神秘優雅的斯芬克斯無毛貓 (V-pentomino)
      return (
        <g transform={`translate(${cx}, ${cy}) scale(${s * 1.1})`}>
          {/* Golden Mini Pyramids */}
          <polygon points="-24,14 -12,-14 0,14" fill="#EAB308" stroke="#A16207" strokeWidth="1.3" />
          <polygon points="-12,-14 -4,14 0,14" fill="#CA8A04" />
          <polygon points="6,14 15,-4 24,14" fill="#FACC15" stroke="#A16207" strokeWidth="1.2" />
          {/* Sphynx Hairless Cat (斯芬克斯無毛貓 - Pink-peach skin, huge ears, golden Egyptian collar) */}
          <ellipse cx="2" cy="10" rx="9" ry="7.5" fill="#FBCFE8" stroke="#BE185D" strokeWidth="1.3" />
          {/* Golden Egyptian necklace */}
          <path d="M-4 6 Q2 12 8 6" fill="none" stroke="#EAB308" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="2" cy="10" r="1.8" fill="#38BDF8" />
          {/* Slender Sphynx head */}
          <ellipse cx="2" cy="-2" rx="7.8" ry="8.5" fill="#FCE7F3" stroke="#BE185D" strokeWidth="1.3" />
          {/* Huge Sphynx ears */}
          <polygon points="-5,-6 -13,-18 -1,-10" fill="#FBCFE8" stroke="#BE185D" strokeWidth="1.3" />
          <polygon points="9,-6 17,-18 5,-10" fill="#FBCFE8" stroke="#BE185D" strokeWidth="1.3" />
          {/* Signature cute forehead wrinkles */}
          <path d="M-1 -8 Q2 -9.5 5 -8 M-0.5 -6 Q2 -7.2 4.5 -6" fill="none" stroke="#DB2777" strokeWidth="0.9" />
          {/* Mysterious lemon-gold eyes */}
          <ellipse cx="-1.5" cy="-2" rx="2" ry="1.5" fill="#FACC15" stroke="#854D0E" strokeWidth="0.8" />
          <ellipse cx="5.5" cy="-2" rx="2" ry="1.5" fill="#FACC15" stroke="#854D0E" strokeWidth="0.8" />
          <circle cx="-1.5" cy="-2" r="0.7" fill="#0F172A" />
          <circle cx="5.5" cy="-2" r="0.7" fill="#0F172A" />
        </g>
      );

    case 'enc_versailles':
      // 《凡爾賽鏡廳貓長廊》: 華麗水晶吊燈與優雅銀藍毛色的俄羅斯藍貓 (I-pentomino)
      return (
        <g transform={`translate(${cx}, ${cy}) scale(${s * 1.08})`}>
          {/* Golden mirror arch & chandelier */}
          <path d="M-24 14 L-24 -6 C-24 -16, 24 -16, 24 -6 L24 14" fill="none" stroke="#EAB308" strokeWidth="1.6" opacity="0.7" />
          <line x1="0" y1="-16" x2="0" y2="-10" stroke="#CA8A04" strokeWidth="1.4" />
          <circle cx="-5" cy="-10" r="2" fill="#FEF08A" />
          <circle cx="0" cy="-9" r="2.3" fill="#FDE047" />
          <circle cx="5" cy="-10" r="2" fill="#FEF08A" />
          {/* Russian Blue Cat (俄羅斯藍貓 - Silvery blue-grey coat & vivid emerald eyes) */}
          <ellipse cx="0" cy="10" rx="11" ry="7" fill="#64748B" stroke="#334155" strokeWidth="1.4" />
          <circle cx="0" cy="0" r="8.8" fill="#94A3B8" stroke="#334155" strokeWidth="1.4" />
          <polygon points="-8,-5 -9,-15 -2,-8" fill="#64748B" stroke="#334155" strokeWidth="1.2" />
          <polygon points="8,-5 9,-15 2,-8" fill="#64748B" stroke="#334155" strokeWidth="1.2" />
          {/* Emerald eyes */}
          <circle cx="-3.6" cy="-0.5" r="1.8" fill="#10B981" />
          <circle cx="3.6" cy="-0.5" r="1.8" fill="#10B981" />
          <circle cx="-3.6" cy="-0.5" r="0.7" fill="#0F172A" />
          <circle cx="3.6" cy="-0.5" r="0.7" fill="#0F172A" />
          <polygon points="-1.2,2 1.2,2 0,3.2" fill="#334155" />
        </g>
      );

    case 'enc_kyoto':
      // 《京都竹林茶室》: 翠綠竹林、抹茶碗與日本短尾貓 (F-pentomino)
      return (
        <g transform={`translate(${cx}, ${cy}) scale(${s * 1.12})`}>
          {/* Bamboo stalks */}
          <rect x="-22" y="-16" width="4" height="30" rx="1" fill="#16A34A" stroke="#14532D" strokeWidth="1" />
          <rect x="18" y="-16" width="4" height="30" rx="1" fill="#22C55E" stroke="#14532D" strokeWidth="1" />
          {/* Matcha tea bowl */}
          <path d="M10 10 C10 16, 22 16, 22 10 Z" fill="#78350F" stroke="#451A03" strokeWidth="1.1" />
          <ellipse cx="16" cy="10" rx="6" ry="2" fill="#84CC16" />
          {/* Japanese Bobtail Cat (日本短尾貓 - White with red/black markings & cute pom-pom bobtail!) */}
          <circle cx="10" cy="7" r="3.5" fill="#FFFFFF" stroke="#44403C" strokeWidth="1.2" />
          <ellipse cx="-2" cy="10" rx="10" ry="7.5" fill="#FFFFFF" stroke="#44403C" strokeWidth="1.4" />
          <circle cx="-2" cy="-1" r="9" fill="#FFFFFF" stroke="#44403C" strokeWidth="1.4" />
          <path d="M-11,-3 C-11,-10 -4,-11 -3,-5 C-5,-2 -9,-1 -11,-3 Z" fill="#EF4444" />
          <polygon points="-10,-6 -9,-14 -4,-9" fill="#EF4444" stroke="#44403C" strokeWidth="1.2" />
          <polygon points="6,-6 5,-14 0,-9" fill="#FFFFFF" stroke="#44403C" strokeWidth="1.2" />
          <circle cx="-5.5" cy="-1" r="1.6" fill="#1C1917" />
          <circle cx="1.5" cy="-1" r="1.6" fill="#1C1917" />
          <polygon points="-3,1.5 -1,1.5 -2,2.8" fill="#FDA4AF" />
        </g>
      );

    case 'enc_alps':
      // 《阿爾卑斯木屋牧場》: 雪山木屋與西伯利亞森林貓 (Y-pentomino)
      return (
        <g transform={`translate(${cx}, ${cy}) scale(${s * 1.12})`}>
          {/* Alpine chalet roof */}
          <polygon points="-24,-2 -10,-16 4,-2" fill="#92400E" stroke="#451A03" strokeWidth="1.3" />
          <rect x="-20" y="-2" width="20" height="15" fill="#FEF3C7" stroke="#78350F" strokeWidth="1.2" />
          {/* Fluffy Siberian Cat (西伯利亞貓) */}
          <ellipse cx="6" cy="10" rx="12" ry="8" fill="#D6D3D1" stroke="#44403C" strokeWidth="1.4" />
          <circle cx="6" cy="-1" r="9.5" fill="#F5F5F4" stroke="#44403C" strokeWidth="1.4" />
          <polygon points="-2,-6 -2,-15 4,-9" fill="#A8A29E" stroke="#44403C" strokeWidth="1.2" />
          <polygon points="14,-6 14,-15 8,-9" fill="#A8A29E" stroke="#44403C" strokeWidth="1.2" />
          <circle cx="2.5" cy="-1.5" r="1.7" fill="#0EA5E9" />
          <circle cx="9.5" cy="-1.5" r="1.7" fill="#0EA5E9" />
          <circle cx="2.5" cy="-1.5" r="0.7" fill="#0F172A" />
          <circle cx="9.5" cy="-1.5" r="0.7" fill="#0F172A" />
          <polygon points="4.8,1 7.2,1 6,2.3" fill="#FCA5A5" />
        </g>
      );

    case 'enc_sahara':
      // 《摩洛哥藍城綠洲》: 棕櫚綠洲與銀斑埃及貓 (N-pentomino)
      return (
        <g transform={`translate(${cx}, ${cy}) scale(${s * 1.12})`}>
          {/* Oasis palm & blue arch */}
          <path d="M-20 14 L-20 -4 C-20 -13, -4 -13, -4 -4 L-4 14 Z" fill="#60A5FA" stroke="#1D4ED8" strokeWidth="1.2" opacity="0.7" />
          <ellipse cx="14" cy="12" rx="10" ry="4" fill="#38BDF8" />
          {/* Egyptian Mau (埃及貓 - Silver spotted coat & gooseberry green eyes) */}
          <ellipse cx="2" cy="10" rx="10" ry="7" fill="#E2E8F0" stroke="#475569" strokeWidth="1.4" />
          <circle cx="-2" cy="9" r="1.6" fill="#475569" />
          <circle cx="3" cy="11" r="1.6" fill="#475569" />
          <circle cx="7" cy="9" r="1.5" fill="#475569" />
          <circle cx="2" cy="-1" r="8.8" fill="#F1F5F9" stroke="#475569" strokeWidth="1.4" />
          <polygon points="-6,-6 -7,-15 -1,-9" fill="#CBD5E1" stroke="#475569" strokeWidth="1.2" />
          <polygon points="10,-6 11,-15 5,-9" fill="#CBD5E1" stroke="#475569" strokeWidth="1.2" />
          <circle cx="-1.5" cy="-1.5" r="1.8" fill="#84CC16" />
          <circle cx="5.5" cy="-1.5" r="1.8" fill="#84CC16" />
          <circle cx="-1.5" cy="-1.5" r="0.7" fill="#0F172A" />
          <circle cx="5.5" cy="-1.5" r="0.7" fill="#0F172A" />
          <polygon points="0.8,1.2 3.2,1.2 2,2.5" fill="#FB7185" />
        </g>
      );

    // --------------------------------------------------------
    // EXTENSION PACK: BIG CAT HABITATS (7-cell Heptominoes)
    // --------------------------------------------------------
    case 'bigcat_lion':
      // 《非洲獅王大草原》: 獅子王與大草原巨岩
      return (
        <g transform={`translate(${cx}, ${cy}) scale(${s * 1.25})`}>
          {/* Pride rock & savannah sun */}
          <circle cx="-18" cy="-14" r="7" fill="#FDE047" opacity="0.85" />
          <path d="M-24 16 L-12 4 L18 4 L24 16 Z" fill="#D97706" opacity="0.35" />
          {/* Fluffy golden-brown Lion mane */}
          <circle cx="0" cy="-1" r="14.5" fill="#B45309" stroke="#78350F" strokeWidth="1.5" />
          {/* Ears peeking from mane */}
          <circle cx="-9" cy="-11" r="3.2" fill="#F59E0B" stroke="#78350F" strokeWidth="1.2" />
          <circle cx="9" cy="-11" r="3.2" fill="#F59E0B" stroke="#78350F" strokeWidth="1.2" />
          {/* Lion face */}
          <circle cx="0" cy="0" r="9.5" fill="#FCD34D" stroke="#92400E" strokeWidth="1.3" />
          <circle cx="-3.8" cy="-1.5" r="1.7" fill="#1C1917" />
          <circle cx="3.8" cy="-1.5" r="1.7" fill="#1C1917" />
          <polygon points="-2.2,1 2.2,1 0,3.4" fill="#92400E" />
          <path d="M-2.5 4.2 Q0 6.2 2.5 4.2" fill="none" stroke="#78350F" strokeWidth="1.3" strokeLinecap="round" />
          {/* Tiny golden crown */}
          <polygon points="-4,-13 -5,-18 -1.5,-15.5 0,-19 1.5,-15.5 5,-18 4,-13" fill="#FACC15" stroke="#92400E" strokeWidth="1" />
        </g>
      );

    case 'bigcat_tiger':
      // 《西伯利亞雪虎谷》: 銀白雪虎與雪松
      return (
        <g transform={`translate(${cx}, ${cy}) scale(${s * 1.25})`}>
          <polygon points="-22,14 -16,-14 -10,14" fill="#0369A1" opacity="0.55" />
          <polygon points="10,14 16,-14 22,14" fill="#0284C7" opacity="0.55" />
          {/* White Siberian Tiger */}
          <ellipse cx="0" cy="11" rx="12" ry="8" fill="#F8FAFC" stroke="#334155" strokeWidth="1.4" />
          <circle cx="0" cy="-1" r="10.5" fill="#FFFFFF" stroke="#334155" strokeWidth="1.4" />
          <circle cx="-8.5" cy="-8.5" r="3.2" fill="#FFFFFF" stroke="#334155" strokeWidth="1.3" />
          <circle cx="8.5" cy="-8.5" r="3.2" fill="#FFFFFF" stroke="#334155" strokeWidth="1.3" />
          {/* Iconic black tiger stripes */}
          <path d="M-4 -10 L-3 -6 M0 -11 L0 -6 M4 -10 L3 -6" stroke="#0F172A" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M-10 -1 L-6.5 -1 M10 -1 L6.5 -1 M-9.5 2 L-6.5 2 M9.5 2 L6.5 2" stroke="#0F172A" strokeWidth="1.4" strokeLinecap="round" />
          {/* Ice-blue eyes */}
          <circle cx="-3.8" cy="-1.5" r="1.9" fill="#38BDF8" />
          <circle cx="3.8" cy="-1.5" r="1.9" fill="#38BDF8" />
          <circle cx="-3.8" cy="-1.5" r="0.8" fill="#0F172A" />
          <circle cx="3.8" cy="-1.5" r="0.8" fill="#0F172A" />
          <polygon points="-1.8,1.2 1.8,1.2 0,3" fill="#FDA4AF" />
        </g>
      );

    case 'bigcat_snowleopard':
      // 《喜馬拉雅雪豹峰》: 雪豹與雪山
      return (
        <g transform={`translate(${cx}, ${cy}) scale(${s * 1.25})`}>
          <polygon points="-24,14 -10,-16 4,14" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.2" />
          <polygon points="-10,-16 -15,-4 -5,-4" fill="#FFFFFF" />
          {/* Fluffy spotted tail */}
          <path d="M8 12 Q22 10 19 -4" fill="none" stroke="#E2E8F0" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M8 12 Q22 10 19 -4" fill="none" stroke="#64748B" strokeWidth="1.3" strokeDasharray="2 3" />
          {/* Snow Leopard */}
          <circle cx="2" cy="0" r="10" fill="#E2E8F0" stroke="#475569" strokeWidth="1.4" />
          <circle cx="-6" cy="-8" r="3" fill="#CBD5E1" stroke="#475569" strokeWidth="1.2" />
          <circle cx="10" cy="-8" r="3" fill="#CBD5E1" stroke="#475569" strokeWidth="1.2" />
          {/* Rosette spots */}
          <circle cx="-3" cy="-6" r="1.4" fill="#475569" />
          <circle cx="6" cy="-5" r="1.4" fill="#475569" />
          <circle cx="2" cy="-7" r="1.2" fill="#475569" />
          <circle cx="-1.5" cy="-1" r="1.7" fill="#10B981" />
          <circle cx="5.5" cy="-1" r="1.7" fill="#10B981" />
          <circle cx="-1.5" cy="-1" r="0.7" fill="#0F172A" />
          <circle cx="5.5" cy="-1" r="0.7" fill="#0F172A" />
          <polygon points="0.5,1.8 3.5,1.8 2,3.4" fill="#94A3B8" />
        </g>
      );

    case 'bigcat_jaguar':
      // 《美洲豹秘境瀑布》: 瀑布與美洲豹
      return (
        <g transform={`translate(${cx}, ${cy}) scale(${s * 1.25})`}>
          <rect x="-20" y="-14" width="11" height="28" rx="4" fill="#38BDF8" opacity="0.65" />
          <ellipse cx="-14" cy="14" rx="10" ry="3.5" fill="#BAE6FD" />
          {/* Golden Jaguar with bold rosettes */}
          <ellipse cx="4" cy="11" rx="11" ry="7.5" fill="#F59E0B" stroke="#78350F" strokeWidth="1.4" />
          <circle cx="4" cy="-1" r="9.5" fill="#FBBF24" stroke="#78350F" strokeWidth="1.4" />
          <circle cx="-4" cy="-8.5" r="3" fill="#D97706" stroke="#78350F" strokeWidth="1.2" />
          <circle cx="12" cy="-8.5" r="3" fill="#D97706" stroke="#78350F" strokeWidth="1.2" />
          <circle cx="-1" cy="10" r="2" fill="#78350F" />
          <circle cx="8" cy="11" r="2" fill="#78350F" />
          <circle cx="1" cy="-6" r="1.3" fill="#78350F" />
          <circle cx="7" cy="-6" r="1.3" fill="#78350F" />
          <circle cx="0.5" cy="-1.5" r="1.7" fill="#22C55E" />
          <circle cx="7.5" cy="-1.5" r="1.7" fill="#22C55E" />
          <circle cx="0.5" cy="-1.5" r="0.7" fill="#0F172A" />
          <circle cx="7.5" cy="-1.5" r="0.7" fill="#0F172A" />
          <polygon points="2.5,1.5 5.5,1.5 4,3.2" fill="#78350F" />
        </g>
      );

    case 'bigcat_cheetah':
      // 《獵豹極速沙原》: 淚痕極速獵豹
      return (
        <g transform={`translate(${cx}, ${cy}) scale(${s * 1.25})`}>
          {/* Speed lines */}
          <path d="M-24 -6 L-12 -6 M-26 2 L-14 2 M-22 10 L-12 10" stroke="#FB923C" strokeWidth="2" strokeLinecap="round" opacity="0.75" />
          {/* Sleek Cheetah */}
          <ellipse cx="4" cy="10" rx="12" ry="7" fill="#FDBA74" stroke="#9A3412" strokeWidth="1.4" />
          <circle cx="4" cy="-1" r="9" fill="#FDE68A" stroke="#9A3412" strokeWidth="1.4" />
          <circle cx="-3.5" cy="-8" r="2.8" fill="#FDBA74" stroke="#9A3412" strokeWidth="1.2" />
          <circle cx="11.5" cy="-8" r="2.8" fill="#FDBA74" stroke="#9A3412" strokeWidth="1.2" />
          {/* Iconic black Cheetah tear marks! */}
          <path d="M1 -0.5 Q0.5 3 2 4.5 M7 -0.5 Q7.5 3 6 4.5" fill="none" stroke="#1C1917" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="1" cy="-2" r="1.5" fill="#1C1917" />
          <circle cx="7" cy="-2" r="1.5" fill="#1C1917" />
          <circle cx="0" cy="9" r="1.4" fill="#1C1917" />
          <circle cx="6" cy="11" r="1.4" fill="#1C1917" />
          <circle cx="11" cy="8.5" r="1.4" fill="#1C1917" />
        </g>
      );

    case 'bigcat_clouded':
      // 《雲豹古木樹冠區》: 台灣雲豹與古木
      return (
        <g transform={`translate(${cx}, ${cy}) scale(${s * 1.25})`}>
          <path d="M-24 14 Q0 4 24 14" fill="none" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" />
          {/* Clouded Leopard */}
          <ellipse cx="0" cy="6" rx="12" ry="7.5" fill="#DDD6FE" stroke="#5B21B6" strokeWidth="1.4" />
          {/* Cloud-shaped patches */}
          <ellipse cx="-5" cy="6" rx="3.2" ry="2" fill="#7C3AED" opacity="0.6" />
          <ellipse cx="5" cy="7" rx="3.2" ry="2" fill="#7C3AED" opacity="0.6" />
          <circle cx="0" cy="-3" r="9.2" fill="#EDE9FE" stroke="#5B21B6" strokeWidth="1.4" />
          <circle cx="-7.5" cy="-10" r="2.8" fill="#C4B5FD" stroke="#5B21B6" strokeWidth="1.2" />
          <circle cx="7.5" cy="-10" r="2.8" fill="#C4B5FD" stroke="#5B21B6" strokeWidth="1.2" />
          <circle cx="-3.5" cy="-3.5" r="1.7" fill="#F59E0B" />
          <circle cx="3.5" cy="-3.5" r="1.7" fill="#F59E0B" />
          <circle cx="-3.5" cy="-3.5" r="0.7" fill="#1E1B4B" />
          <circle cx="3.5" cy="-3.5" r="0.7" fill="#1E1B4B" />
          <polygon points="-1.5,-0.5 1.5,-0.5 0,1" fill="#7C3AED" />
        </g>
      );

    default:
      return null;
  }
}

// ============================================================
// MAIN POLYOMINO TILE COMPONENT WITH Q-VERSION CAT ARTWORK
// ============================================================
interface TileArtSVGProps {
  defId: string;
  cells: Coord[];
  cellSize: number;
  points?: number;
  className?: string;
  showBadge?: boolean;
}

export const TileArtSVG: React.FC<TileArtSVGProps> = ({
  defId,
  cells,
  cellSize,
  points,
  className = '',
  showBadge = true,
}) => {
  const clipId = useId();
  const def = TILE_MAP[defId];
  if (!def) return null;

  const { width, height } = getBoundingBox(cells);
  const svgW = width * cellSize;
  const svgH = height * cellSize;

  // Compute visual center of the polyomino (snap to the cell closest to centroid so art never lands on an empty cutout!)
  let sumX = 0;
  let sumY = 0;
  for (const [cx, cy] of cells) {
    sumX += cx + 0.5;
    sumY += cy + 0.5;
  }
  const avgX = sumX / cells.length;
  const avgY = sumY / cells.length;

  let bestCell = cells[0];
  let bestDist = Infinity;
  for (const c of cells) {
    const d = Math.hypot(c[0] + 0.5 - avgX, c[1] + 0.5 - avgY);
    if (d < bestDist) {
      bestDist = d;
      bestCell = c;
    }
  }

  // Blend centroid toward bestCell so illustrations stay clearly inside the tile shape
  const artX = ((avgX * 0.45 + (bestCell[0] + 0.5) * 0.55) * cellSize);
  const artY = ((avgY * 0.45 + (bestCell[1] + 0.5) * 0.55) * cellSize);
  const artScale = Math.max(0.42, (cellSize / 56) * (cells.length >= 4 ? 1.05 : 0.92));

  // Badge cell: top-leftmost occupied cell
  const badgeCell = cells[0];
  const displayPoints =
    points ??
    (def.category === 'enclosure' || def.category === 'big_cat' ? def.basePoints ?? 0 : 0);

  // Build quick lookup for seamless internal cell borders
  const cellSet = new Set(cells.map(([x, y]) => `${x},${y}`));

  return (
    <svg
      width={svgW}
      height={svgH}
      viewBox={`0 0 ${svgW} ${svgH}`}
      className={`select-none overflow-visible ${className}`}
    >
      <defs>
        <clipPath id={clipId}>
          {cells.map(([cx, cy], idx) => (
            <rect
              key={idx}
              x={cx * cellSize + 1}
              y={cy * cellSize + 1}
              width={cellSize - 2}
              height={cellSize - 2}
              rx={Math.max(4, cellSize * 0.14)}
            />
          ))}
        </clipPath>
      </defs>

      {/* Clipped tile background & subtle grass/floor texture */}
      <g clipPath={`url(#${clipId})`}>
        <rect x={0} y={0} width={svgW} height={svgH} fill={def.bgColor} />
        {/* Subtle per-cell soft tile pattern */}
        {cells.map(([cx, cy], idx) => (
          <g key={idx}>
            <rect
              x={cx * cellSize + 2}
              y={cy * cellSize + 2}
              width={cellSize - 4}
              height={cellSize - 4}
              rx={Math.max(3, cellSize * 0.12)}
              fill={def.bgColor}
              stroke={def.accentColor}
              strokeOpacity="0.18"
              strokeWidth="1"
            />
            {/* Decorative tiny paw print watermark on secondary cells */}
            {(cx !== bestCell[0] || cy !== bestCell[1]) && (
              <circle
                cx={(cx + 0.5) * cellSize}
                cy={(cy + 0.5) * cellSize}
                r={cellSize * 0.08}
                fill={def.accentColor}
                opacity="0.16"
              />
            )}
          </g>
        ))}

        {/* Continuous Flowing River Stream for L-shaped `green_fountain` (flows cleanly end-to-end in any rotation!) */}
        {defId === 'green_fountain' && cells.length === 3 && (() => {
          let cornerIdx = -1;
          for (let i = 0; i < 3; i++) {
            let n = 0;
            for (let j = 0; j < 3; j++) {
              if (i !== j && Math.abs(cells[i][0] - cells[j][0]) + Math.abs(cells[i][1] - cells[j][1]) === 1) n++;
            }
            if (n === 2) {
              cornerIdx = i;
              break;
            }
          }
          if (cornerIdx === -1) return null;
          const corner = cells[cornerIdx];
          const ends = cells.filter((_, idx) => idx !== cornerIdx);
          const e1 = ends[0];
          const e2 = ends[1];
          // Start & end right at the outer edges of the two open river mouths so adjacent tiles connect seamlessly!
          const xStart = (e1[0] + 0.5 + (e1[0] - corner[0]) * 0.5) * cellSize;
          const yStart = (e1[1] + 0.5 + (e1[1] - corner[1]) * 0.5) * cellSize;
          const xCorner = (corner[0] + 0.5) * cellSize;
          const yCorner = (corner[1] + 0.5) * cellSize;
          const xEnd = (e2[0] + 0.5 + (e2[0] - corner[0]) * 0.5) * cellSize;
          const yEnd = (e2[1] + 0.5 + (e2[1] - corner[1]) * 0.5) * cellSize;
          const d = `M ${xStart} ${yStart} Q ${xCorner} ${yCorner} ${xEnd} ${yEnd}`;
          return (
            <g>
              <path
                d={d}
                fill="none"
                stroke="#0284C7"
                strokeWidth={cellSize * 0.44}
                strokeLinecap="butt"
                strokeLinejoin="round"
                opacity="0.32"
              />
              <path
                d={d}
                fill="none"
                stroke="#38BDF8"
                strokeWidth={cellSize * 0.34}
                strokeLinecap="butt"
                strokeLinejoin="round"
              />
              <path
                d={d}
                fill="none"
                stroke="#E0F2FE"
                strokeWidth={cellSize * 0.08}
                strokeDasharray={`${cellSize * 0.14} ${cellSize * 0.14}`}
                strokeLinecap="round"
              />
            </g>
          );
        })()}

        {/* Q-version Cat Breed & Environment Illustration */}
        {renderTileScene(defId, artX, artY, artScale)}
      </g>

      {/* Outer silhouette outline for crisp polyomino readability */}
      {cells.map(([cx, cy], idx) => {
        const x = cx * cellSize + 1.5;
        const y = cy * cellSize + 1.5;
        const w = cellSize - 3;
        const h = cellSize - 3;
        const hasTop = cellSet.has(`${cx},${cy - 1}`);
        const hasBottom = cellSet.has(`${cx},${cy + 1}`);
        const hasLeft = cellSet.has(`${cx - 1},${cy}`);
        const hasRight = cellSet.has(`${cx + 1},${cy}`);
        return (
          <g key={idx} stroke={def.accentColor} strokeWidth="2.2" strokeLinecap="round">
            {!hasTop && <line x1={x} y1={y} x2={x + w} y2={y} />}
            {!hasBottom && <line x1={x} y1={y + h} x2={x + w} y2={y + h} />}
            {!hasLeft && <line x1={x} y1={y} x2={x} y2={y + h} />}
            {!hasRight && <line x1={x + w} y1={y} x2={x + w} y2={y + h} />}
          </g>
        );
      })}

      {/* Point value medallion (Houses = white badge with family border, Enclosures = colored family badge) */}
      {showBadge && displayPoints > 0 && (
        <g
          transform={`translate(${badgeCell[0] * cellSize + cellSize * 0.24}, ${
            badgeCell[1] * cellSize + cellSize * 0.24
          })`}
        >
          <circle
            cx={0}
            cy={0}
            r={Math.max(8, cellSize * 0.21)}
            fill={
              def.category === 'big_cat'
                ? '#B45309'
                : def.category === 'enclosure'
                  ? def.family
                    ? CAT_FAMILIES[def.family].color
                    : '#EA580C'
                  : '#FFFFFF'
            }
            stroke={
              def.category === 'enclosure' || def.category === 'big_cat'
                ? '#FEF08A'
                : def.family
                  ? CAT_FAMILIES[def.family].color
                  : def.accentColor
            }
            strokeWidth="2"
          />
          <text
            x={0}
            y={Math.max(3.5, cellSize * 0.08)}
            textAnchor="middle"
            fontSize={Math.max(10, cellSize * 0.24)}
            fontWeight="900"
            fill={
              def.category === 'enclosure' || def.category === 'big_cat' ? '#FFFFFF' : '#1E293B'
            }
            fontFamily="Fredoka, sans-serif"
          >
            {displayPoints}
          </text>
        </g>
      )}
    </svg>
  );
};
