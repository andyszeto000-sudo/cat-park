import React, { useEffect, useState } from 'react';
import { BookOpen, Dices } from 'lucide-react';
import { PlayerConfig } from '../game/types';
import { BoardIconSVG, ManekiNekoStatueSVG, TileArtSVG } from './CatIllustrations';
import { BIG_CAT_TILES, ENCLOSURE_TILES, HOUSE_TILES } from '../game/catalog';

interface SetupScreenProps {
  onStartGame: (
    players: PlayerConfig[],
    achievementsEnabled: boolean,
    extensionEnabled: boolean
  ) => void;
  onCreateOnlineRoom: (opts: {
    playerName: string;
    maxPlayers: 2 | 3 | 4;
    achievementsEnabled: boolean;
    extensionEnabled: boolean;
  }) => Promise<void>;
  onJoinOnlineRoom: (opts: { roomId: string; playerName: string }) => Promise<void>;
  onOpenRulebook: () => void;
}

const RANDOM_CAT_NAMES = [
  '奶油橘貓園長',
  '抹茶三花館長',
  '焦糖布丁布偶',
  '芋泥波斯伯爵',
  '黑糖珍珠賓士',
  '芝士奶蓋折耳',
  '可可暹羅店長',
  '蜜桃虎斑探險家',
  '雪球白貓園長',
  '榛果緬因大王',
  '麻糬短腿貓',
  '拿鐵英短紳士',
  '柚子阿比西尼亞',
  '藍莓斯芬克斯',
  '蜂蜜挪威森林',
  '草莓大福白貓',
  '芝麻湯圓黑貓',
  '肉桂捲豹貓',
];

function pickRandomCatName(): string {
  return RANDOM_CAT_NAMES[Math.floor(Math.random() * RANDOM_CAT_NAMES.length)];
}

function createInitialSeats(firstPlayerName: string): PlayerConfig[] {
  return [
    { id: 'p1', name: firstPlayerName, isAI: false, avatarColor: '#F97316', catEmoji: '🐱' },
    { id: 'p2', name: '布偶貓 AI', isAI: true, avatarColor: '#3B82F6', catEmoji: '🤖' },
    { id: 'p3', name: '三花貓 AI', isAI: true, avatarColor: '#EC4899', catEmoji: '🤖' },
    { id: 'p4', name: '緬因貓 AI', isAI: true, avatarColor: '#10B981', catEmoji: '🤖' },
  ];
}

// Cute Q-version Cat Mascot Trio SVG for the Hero Banner
const HeroCatMascotsSVG: React.FC = () => (
  <svg width="168" height="66" viewBox="0 0 168 66" className="drop-shadow-sm">
    {/* Left: Smiling Orange Tabby */}
    <g transform="translate(30, 38)">
      <ellipse cx="0" cy="14" rx="18" ry="12" fill="#FB923C" stroke="#9A3412" strokeWidth="2" />
      <circle cx="0" cy="-2" r="15" fill="#FDBA74" stroke="#9A3412" strokeWidth="2" />
      <polygon points="-13,-10 -12,-23 -3,-15" fill="#FB923C" stroke="#9A3412" strokeWidth="1.8" />
      <polygon points="13,-10 12,-23 3,-15" fill="#FB923C" stroke="#9A3412" strokeWidth="1.8" />
      <path d="M-4 -13 L-3 -9 M0 -14 L0 -9 M4 -13 L3 -9" stroke="#C2410C" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M-7 -2 Q-5 -5 -3 -2" fill="none" stroke="#3E2723" strokeWidth="2" strokeLinecap="round" />
      <path d="M3 -2 Q5 -5 7 -2" fill="none" stroke="#3E2723" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="-9" cy="2" rx="2.6" ry="1.4" fill="#FDA4AF" />
      <ellipse cx="9" cy="2" rx="2.6" ry="1.4" fill="#FDA4AF" />
      <path d="M-2.5 2 Q0 5 2.5 2" fill="none" stroke="#7C2D12" strokeWidth="1.6" strokeLinecap="round" />
    </g>
    {/* Center: Royal Fluffy Ragdoll with tiny crown */}
    <g transform="translate(84, 34)">
      <ellipse cx="0" cy="17" rx="21" ry="14" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
      <circle cx="0" cy="0" r="17" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
      <path d="M-15,-5 L-4,2 L-13,6 C-18,3 -18,-2 -15,-5 Z" fill="#94A3B8" />
      <path d="M15,-5 L4,2 L13,6 C18,3 18,-2 15,-5 Z" fill="#94A3B8" />
      <polygon points="-14,-11 -13,-25 -4,-15" fill="#64748B" stroke="#334155" strokeWidth="1.8" />
      <polygon points="14,-11 13,-25 4,-15" fill="#64748B" stroke="#334155" strokeWidth="1.8" />
      {/* Mini Crown */}
      <polygon points="-6,-16 -7,-25 -2,-21 0,-26 2,-21 7,-25 6,-16" fill="#FACC15" stroke="#A16207" strokeWidth="1.4" />
      <circle cx="-6" cy="0" r="3" fill="#3B82F6" />
      <circle cx="6" cy="0" r="3" fill="#3B82F6" />
      <circle cx="-6.8" cy="-0.8" r="1" fill="#FFFFFF" />
      <circle cx="5.2" cy="-0.8" r="1" fill="#FFFFFF" />
      <polygon points="-2,4 2,4 0,6.2" fill="#FDA4AF" />
      <path d="M-3 7.5 Q0 10 3 7.5" fill="none" stroke="#475569" strokeWidth="1.5" strokeLinecap="round" />
    </g>
    {/* Right: Japanese Calico with leaf */}
    <g transform="translate(138, 38)">
      <ellipse cx="0" cy="14" rx="18" ry="12" fill="#FFFFFF" stroke="#44403C" strokeWidth="2" />
      <circle cx="0" cy="-2" r="15" fill="#FFFFFF" stroke="#44403C" strokeWidth="2" />
      <path d="M-15,-5 C-15,-14 -5,-16 -3,-7 C-6,-3 -11,-2 -15,-5 Z" fill="#FB923C" />
      <path d="M15,-4 C15,-13 5,-15 4,-6 C7,-2 11,-1 15,-4 Z" fill="#1E293B" />
      <polygon points="-13,-10 -12,-23 -3,-15" fill="#FB923C" stroke="#44403C" strokeWidth="1.8" />
      <polygon points="13,-10 12,-23 3,-15" fill="#1E293B" stroke="#44403C" strokeWidth="1.8" />
      <circle cx="-5.5" cy="-2" r="2.2" fill="#1E293B" />
      <circle cx="5.5" cy="-2" r="2.2" fill="#1E293B" />
      <circle cx="-6.1" cy="-2.7" r="0.8" fill="#FFFFFF" />
      <circle cx="4.9" cy="-2.7" r="0.8" fill="#FFFFFF" />
      <ellipse cx="-9.5" cy="1.5" rx="2.5" ry="1.3" fill="#FDA4AF" />
      <ellipse cx="9.5" cy="1.5" rx="2.5" ry="1.3" fill="#FDA4AF" />
      <path d="M-2.5 2 Q0 4.8 2.5 2" fill="none" stroke="#44403C" strokeWidth="1.5" strokeLinecap="round" />
    </g>
  </svg>
);

export const SetupScreen: React.FC<SetupScreenProps> = ({
  onStartGame,
  onCreateOnlineRoom,
  onJoinOnlineRoom,
  onOpenRulebook,
}) => {
  const [modeTab, setModeTab] = useState<'local' | 'online'>('local');
  const [playerCount, setPlayerCount] = useState<2 | 3 | 4>(2);
  const [initialRandomName] = useState<string>(() => pickRandomCatName());
  const [seats, setSeats] = useState<PlayerConfig[]>(() =>
    createInitialSeats(initialRandomName)
  );
  const [achievementsEnabled, setAchievementsEnabled] = useState<boolean>(true);
  const [extensionEnabled, setExtensionEnabled] = useState<boolean>(false);

  // Online room form state (randomly generated name on each refresh!)
  const [onlineName, setOnlineName] = useState<string>(initialRandomName);
  const [onlineMaxPlayers, setOnlineMaxPlayers] = useState<2 | 3 | 4>(4);
  const [joinCode, setJoinCode] = useState<string>('');
  const [onlineBusy, setOnlineBusy] = useState<boolean>(false);
  const [onlineError, setOnlineError] = useState<string | null>(null);

  // Detect ?room=XXXX invite link in URL automatically!
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam) {
      setModeTab('online');
      setJoinCode(roomParam.trim().toUpperCase());
    }
  }, []);

  const handleCreateRoom = async () => {
    setOnlineError(null);
    setOnlineBusy(true);
    try {
      await onCreateOnlineRoom({
        playerName: onlineName,
        maxPlayers: onlineMaxPlayers,
        achievementsEnabled,
        extensionEnabled,
      });
    } catch (err) {
      setOnlineError(err instanceof Error ? err.message : '建立房間失敗');
    } finally {
      setOnlineBusy(false);
    }
  };

  const handleJoinRoom = async () => {
    if (!joinCode.trim()) {
      setOnlineError('請輸入 4 碼房間代碼');
      return;
    }
    setOnlineError(null);
    setOnlineBusy(true);
    try {
      await onJoinOnlineRoom({
        roomId: joinCode.trim().toUpperCase(),
        playerName: onlineName,
      });
    } catch (err) {
      setOnlineError(err instanceof Error ? err.message : '加入房間失敗');
    } finally {
      setOnlineBusy(false);
    }
  };

  const toggleSeatAI = (idx: number) => {
    setSeats((prev) =>
      prev.map((s, i) =>
        i === idx
          ? {
              ...s,
              isAI: !s.isAI,
              catEmoji: !s.isAI ? '🤖' : '🐱',
              name: !s.isAI ? `貓咪 AI ${i + 1}` : `玩家 ${i + 1}`,
            }
          : s
      )
    );
  };

  const updateName = (idx: number, name: string) => {
    setSeats((prev) => prev.map((s, i) => (i === idx ? { ...s, name } : s)));
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-4xl w-full bg-white/95 backdrop-blur-md rounded-3xl border-2 border-[#E4CFA8] shadow-xl overflow-hidden">
        {/* Eye-catching Illustrated Cat Park Hero Banner */}
        <div className="bg-gradient-to-br from-[#FFE8B6] via-[#FFD8A8] to-[#D8F5D0] px-6 py-7 border-b-2 border-[#E4C590] relative overflow-hidden">
          {/* Decorative soft sun & paw watermarks */}
          <div className="pointer-events-none absolute -top-10 -left-10 w-40 h-40 rounded-full bg-amber-300/35 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 right-12 w-48 h-48 rounded-full bg-emerald-300/30 blur-2xl" />
          <div className="pointer-events-none absolute top-3 right-6 text-4xl opacity-15 rotate-12 select-none">🐾</div>
          <div className="pointer-events-none absolute bottom-2 left-8 text-3xl opacity-15 -rotate-12 select-none">🐾</div>

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left flex flex-col items-center md:items-start">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/90 border border-amber-300 text-amber-900 text-xs font-extrabold shadow-xs mb-2.5">
                <span>✨</span>
                <span>治癒系貓咪板塊拼接桌遊 · 單機 AI × 線上開房</span>
              </div>
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <h1 className="text-4xl sm:text-5xl font-black text-[#3B2110] tracking-tight drop-shadow-[0_2px_0_rgba(255,255,255,0.85)]">
                  貓貓公園{' '}
                  <span className="bg-gradient-to-r from-amber-600 to-orange-500 bg-clip-text text-transparent">
                    Cat Park
                  </span>
                </h1>
              </div>
              <p className="text-sm font-medium text-[#5E4028] mt-2 max-w-lg leading-relaxed">
                打造最萌最治癒的專屬貓咪樂園！巧妙拼接貓草花圃、英倫貓別墅、世界奇景生態區與高空單軌列車，搶先填滿公園奪得黃金招財貓雕像！
              </p>
              <div className="mt-3">
                <HeroCatMascotsSVG />
              </div>
            </div>

            {/* Showcase Floating Q-Version Cat SVG Tiles */}
            <div className="grid grid-cols-2 gap-2.5 shrink-0 animate-float-slow">
              <div className="p-2 bg-white/95 rounded-2xl shadow-md border-2 border-purple-200 -rotate-3 flex items-center justify-center">
                <TileArtSVG
                  defId={HOUSE_TILES[0].id}
                  cells={HOUSE_TILES[0].cells}
                  cellSize={28}
                  points={6}
                />
              </div>
              <div className="p-2 bg-white/95 rounded-2xl shadow-md border-2 border-rose-200 rotate-3 flex items-center justify-center">
                <TileArtSVG
                  defId={ENCLOSURE_TILES[2].id}
                  cells={ENCLOSURE_TILES[2].cells}
                  cellSize={22}
                  points={7}
                />
              </div>
              <div className="p-2 bg-white/95 rounded-2xl shadow-md border-2 border-amber-300 rotate-2 flex items-center justify-center">
                <TileArtSVG
                  defId={BIG_CAT_TILES[0].id}
                  cells={BIG_CAT_TILES[0].cells}
                  cellSize={18}
                  points={11}
                />
              </div>
              <div className="p-2 bg-gradient-to-br from-amber-50 to-yellow-100 rounded-2xl shadow-md border-2 border-amber-400 -rotate-2 flex items-center justify-center">
                <ManekiNekoStatueSVG points={16} size={54} />
              </div>
            </div>
          </div>
        </div>

        {/* Setup Controls */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-5 gap-6">
          {/* Left: Mode Switcher + Local or Online Setup */}
          <div className="md:col-span-3 flex flex-col gap-4">
            {/* Mode Tabs */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#F5EBDC] border border-[#E4CFA8]">
              <button
                type="button"
                onClick={() => setModeTab('local')}
                className={`py-2 px-3 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  modeTab === 'local'
                    ? 'bg-white text-[#3E2718] shadow-sm'
                    : 'text-[#7C5D41] hover:text-[#3E2718]'
                }`}
              >
                🏠 單機遊玩（vs AI／同機）
              </button>
              <button
                type="button"
                onClick={() => setModeTab('online')}
                className={`py-2 px-3 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  modeTab === 'online'
                    ? 'bg-amber-500 text-white shadow-sm'
                    : 'text-[#7C5D41] hover:text-[#3E2718]'
                }`}
              >
                🌐 線上多人開房對戰
              </button>
            </div>

            {modeTab === 'online' ? (
              <div className="flex flex-col gap-4">
                <div>
                  <label className="text-xs font-extrabold text-[#5C3A21]">你的園長暱稱</label>
                  <div className="flex gap-2 mt-1.5">
                    <input
                      type="text"
                      value={onlineName}
                      onChange={(e) => setOnlineName(e.target.value)}
                      placeholder="輸入你的名稱..."
                      maxLength={16}
                      className="flex-1 bg-white rounded-xl px-3 py-2 text-sm font-bold text-[#3E2E23] border-2 border-[#E4CFA8] focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                    <button
                      type="button"
                      onClick={() => setOnlineName(pickRandomCatName())}
                      className="px-3 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 flex items-center justify-center cursor-pointer"
                      title="隨機產生可愛貓咪暱稱"
                    >
                      <Dices size={17} />
                    </button>
                  </div>
                </div>

                {/* Join Existing Room Card */}
                <div className="p-3.5 rounded-2xl bg-sky-50/80 border border-sky-200 flex flex-col gap-2">
                  <div className="text-xs font-black text-sky-950">🔑 加入朋友的房間</div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                      placeholder="輸入 4 碼房號（如 MEOW）"
                      maxLength={6}
                      className="flex-1 bg-white rounded-xl px-3 py-2 text-sm font-black tracking-widest uppercase text-[#3E2E23] border border-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-400"
                    />
                    <button
                      type="button"
                      disabled={onlineBusy}
                      onClick={handleJoinRoom}
                      className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white text-xs font-black shadow cursor-pointer shrink-0"
                    >
                      {onlineBusy ? '連線中...' : '加入房間'}
                    </button>
                  </div>
                </div>

                {/* Create New Room Card */}
                <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-300 flex flex-col gap-3">
                  <div className="text-xs font-black text-amber-950">✨ 建立新的線上房間（可邀請朋友＋補 AI）</div>
                  <div className="grid grid-cols-3 gap-2">
                    {([2, 3, 4] as const).map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setOnlineMaxPlayers(cnt)}
                        className={`py-1.5 rounded-xl border text-xs font-extrabold cursor-pointer ${
                          onlineMaxPlayers === cnt
                            ? 'bg-amber-500 text-white border-amber-600'
                            : 'bg-white text-[#5C3A21] border-[#E4CFA8]'
                        }`}
                      >
                        上限 {cnt} 人
                      </button>
                    ))}
                  </div>
                  <label className="flex items-center justify-between text-xs font-bold text-amber-950 cursor-pointer">
                    <span>🏆 啟用進階成就系統（每局 3 張）</span>
                    <input
                      type="checkbox"
                      checked={achievementsEnabled}
                      onChange={(e) => setAchievementsEnabled(e.target.checked)}
                      className="w-4 h-4 accent-amber-500"
                    />
                  </label>
                  <label className="flex items-center justify-between text-xs font-bold text-orange-950 cursor-pointer">
                    <span>🦁 啟用擴充包（7格大貓區＋高空單軌列車＋5塊土地）</span>
                    <input
                      type="checkbox"
                      checked={extensionEnabled}
                      onChange={(e) => setExtensionEnabled(e.target.checked)}
                      className="w-4 h-4 accent-orange-500"
                    />
                  </label>
                  <button
                    type="button"
                    disabled={onlineBusy}
                    onClick={handleCreateRoom}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 disabled:opacity-50 text-white font-black text-sm shadow cursor-pointer"
                  >
                    {onlineBusy ? '正在建立房間...' : '🐾 建立線上房間並取得邀請碼'}
                  </button>
                </div>

                {onlineError && (
                  <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-300 text-rose-700 text-xs font-bold">
                    ⚠️ {onlineError}
                  </div>
                )}
              </div>
            ) : (
              <>
            <div>
              <label className="text-xs font-extrabold text-[#5C3A21] uppercase tracking-wider">
                選擇遊玩人數（依 2 / 3 / 4 人自動配置板塊與招財貓雕像）
              </label>
              <div className="grid grid-cols-3 gap-2.5 mt-2">
                {([2, 3, 4] as const).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setPlayerCount(cnt)}
                    className={`py-2.5 px-3 rounded-xl border-2 font-bold text-sm transition-all cursor-pointer ${
                      playerCount === cnt
                        ? 'bg-amber-500 text-white border-amber-600 shadow-md scale-[1.02]'
                        : 'bg-[#FFFBF2] text-[#5C3A21] border-[#E4CFA8] hover:bg-amber-50'
                    }`}
                  >
                    {cnt} 人對戰
                    <div
                      className={`text-[10px] font-medium mt-0.5 ${
                        playerCount === cnt ? 'text-amber-100' : 'text-stone-500'
                      }`}
                    >
                      {cnt === 2 ? 'MVP 推薦 · 雙人局' : cnt === 3 ? '三人標準局' : '四人完整派對'}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Seat Configuration */}
            <div className="flex flex-col gap-2">
              <div className="text-xs font-extrabold text-[#5C3A21]">
                園長座位設定（可自由切換真人／AI 機器人）
              </div>
              {seats.slice(0, playerCount).map((seat, idx) => (
                <div
                  key={seat.id}
                  className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D6B5]"
                >
                  <div
                    style={{ backgroundColor: seat.avatarColor }}
                    className="w-8 h-8 rounded-full text-white flex items-center justify-center text-base font-bold shrink-0 shadow-xs"
                  >
                    {seat.catEmoji}
                  </div>
                  <input
                    type="text"
                    value={seat.name}
                    onChange={(e) => updateName(idx, e.target.value)}
                    className="flex-1 bg-white rounded-lg px-2.5 py-1.5 text-sm font-bold text-[#3E2E23] border border-[#E4CFA8] focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                  {idx === 0 && (
                    <button
                      type="button"
                      onClick={() => updateName(0, pickRandomCatName())}
                      className="p-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 cursor-pointer"
                      title="隨機換一個可愛暱稱"
                    >
                      <Dices size={15} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleSeatAI(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      seat.isAI
                        ? 'bg-sky-100 text-sky-800 border-sky-300 hover:bg-sky-200'
                        : 'bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-200'
                    }`}
                  >
                    {seat.isAI ? '🤖 AI 對手' : '👤 真人玩家'}
                  </button>
                </div>
              ))}
            </div>

            {/* Achievements Variant Toggle */}
            <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-amber-50/90 border border-amber-300 cursor-pointer select-none">
              <div className="flex items-center gap-2.5">
                <span className="text-xl">🏆</span>
                <div>
                  <div className="text-xs font-black text-amber-950">
                    啟用進階成就系統（每局隨機 3 張）
                  </div>
                  <div className="text-[10px] text-amber-800/80">
                    每局隨機抽出 3 張成就卡，先達成條件者可搶先獲得高分徽章！
                  </div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={achievementsEnabled}
                onChange={(e) => setAchievementsEnabled(e.target.checked)}
                className="w-5 h-5 accent-amber-500 rounded cursor-pointer"
              />
            </label>

            {/* Extension Pack Toggle (Big Cats + Monorail + 5th Park Area) */}
            <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-orange-50/90 border border-orange-300 cursor-pointer select-none">
              <div className="flex items-center gap-2.5">
                <span className="text-xl">🦁</span>
                <div>
                  <div className="text-xs font-black text-orange-950">
                    啟用「大貓與單軌列車」擴充包（Extension Pack）
                  </div>
                  <div className="text-[10px] text-orange-800/85">
                    加入 6 座 7 格巨型大貓區、高空單軌列車、第 5 塊土地、8 分豪華貓舍與 4 張新成就！
                  </div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={extensionEnabled}
                onChange={(e) => setExtensionEnabled(e.target.checked)}
                className="w-5 h-5 accent-orange-500 rounded cursor-pointer"
              />
            </label>

            <button
              type="button"
              onClick={() =>
                onStartGame(seats.slice(0, playerCount), achievementsEnabled, extensionEnabled)
              }
              className="mt-1 w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-black text-base shadow-lg hover:shadow-xl transition-all cursor-pointer active:scale-[0.99]"
            >
              🐾 開始建造貓貓公園！
            </button>
              </>
            )}
          </div>

          {/* Right: Quick Rules & Icon Guide */}
          <div className="md:col-span-2 bg-[#FAF4E6] rounded-2xl p-4 border border-[#E6D3B1] flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="text-sm font-black text-[#4A3525] flex items-center gap-1.5">
                  <span>📖</span>
                  <span>快速規則導覽</span>
                </h3>
                <button
                  type="button"
                  onClick={onOpenRulebook}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-extrabold shadow-xs cursor-pointer"
                >
                  <BookOpen size={13} />
                  <span>開啟完整說明書</span>
                </button>
              </div>
              <ul className="space-y-2 text-xs text-[#5C4532]">
                <li className="flex items-center gap-2">
                  <BoardIconSVG icon="scratching_post" size={26} />
                  <span>
                    <strong>貓抓板：</strong>領取 1 張一級綠化（0分）
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <BoardIconSVG icon="litter_box" size={26} />
                  <span>
                    <strong>貓砂盆：</strong>領取二級貓舍（或向下領綠化）
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <BoardIconSVG icon="catnip_pot" size={26} />
                  <span>
                    <strong>貓薄荷盆栽：</strong>領取三級生態區（或向下領）
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <BoardIconSVG icon="construction_fence" size={26} />
                  <span>
                    <strong>土地擴建：</strong>向上或左右延伸新 4×4 土地（最多 4 塊）
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <BoardIconSVG icon="pit" size={26} />
                  <span>
                    <strong>雕像坑洞：</strong>不可覆蓋；填滿其餘15格領招財貓
                  </span>
                </li>
              </ul>
            </div>

            <div className="bg-white/80 rounded-xl p-2.5 border border-[#E6D3B1] text-[11px] text-[#6B4E37] space-y-1">
              <div className="font-extrabold text-[#4A3525]">🎮 操作快捷鍵</div>
              <div>• 拖放或點擊手牌板塊放置到公園</div>
              <div>
                • 按 <kbd className="px-1 bg-amber-100 rounded border border-amber-300 font-bold">R</kbd> 旋轉 90° ／{' '}
                <kbd className="px-1 bg-amber-100 rounded border border-amber-300 font-bold">F</kbd> 翻轉板塊
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
