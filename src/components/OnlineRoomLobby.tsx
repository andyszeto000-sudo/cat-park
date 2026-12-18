import React, { useState } from 'react';
import { Copy, Check, Bot, Trash2, LogOut, Play } from 'lucide-react';
import { RoomSnapshot } from '../multiplayer/socketAdapter';

interface OnlineRoomLobbyProps {
  room: RoomSnapshot;
  myClientId: string;
  onAddAI: () => void;
  onRemoveSeat: (seatId: string) => void;
  onToggleAchievements: (enabled: boolean) => void;
  onToggleExtension: (enabled: boolean) => void;
  onStartGame: () => Promise<void>;
  onLeaveRoom: () => void;
}

export const OnlineRoomLobby: React.FC<OnlineRoomLobbyProps> = ({
  room,
  myClientId,
  onAddAI,
  onRemoveSeat,
  onToggleAchievements,
  onToggleExtension,
  onStartGame,
  onLeaveRoom,
}) => {
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);

  const isHost = room.hostClientId === myClientId;
  const inviteUrl = `${window.location.origin}/?room=${room.roomId}`;

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('複製以下邀請連結傳給朋友：', inviteUrl);
    }
  };

  const handleStart = async () => {
    setErrorMsg(null);
    setStarting(true);
    try {
      await onStartGame();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '開始失敗');
    } finally {
      setStarting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-2xl w-full bg-white/95 backdrop-blur-md rounded-3xl border-2 border-[#E4CFA8] shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#FFF3D6] via-[#FDE6C4] to-[#E6F7DF] px-6 py-5 border-b-2 border-[#E8D3AE] flex items-center justify-between gap-3 flex-wrap">
          <div>
            <div className="text-xs font-extrabold text-amber-800">🌐 線上多人開房大廳</div>
            <h1 className="text-2xl font-black text-[#3E2718] flex items-center gap-2 mt-0.5">
              <span>房間代碼：</span>
              <span className="px-3 py-0.5 rounded-xl bg-white border-2 border-amber-400 text-amber-700 tracking-widest font-mono">
                {room.roomId}
              </span>
            </h1>
          </div>
          <button
            type="button"
            onClick={onLeaveRoom}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/90 hover:bg-rose-50 text-stone-600 hover:text-rose-700 border border-[#E4CFA8] text-xs font-bold cursor-pointer"
          >
            <LogOut size={14} />
            <span>離開房間</span>
          </button>
        </div>

        {/* Invite Banner */}
        <div className="p-6 flex flex-col gap-5">
          <div className="bg-amber-50/90 rounded-2xl p-3.5 border border-amber-300 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-xs font-black text-amber-950">
                📨 邀請朋友加入（直接傳送連結即可自動帶入房號）
              </div>
              <div className="text-xs text-amber-800/80 font-mono truncate mt-0.5">
                {inviteUrl}
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopyInvite}
              className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold shadow cursor-pointer"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? '已複製邀請連結！' : '複製邀請連結'}</span>
            </button>
          </div>

          {/* Seats List */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-extrabold text-[#5C3A21]">
                目前座位（{room.seats.length} / {room.maxPlayers} 位園長）
              </span>
              {isHost && room.seats.length < room.maxPlayers && (
                <button
                  type="button"
                  onClick={onAddAI}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-900 border border-sky-300 text-xs font-extrabold cursor-pointer"
                >
                  <Bot size={14} />
                  <span>＋ 新增 AI 機器人補位</span>
                </button>
              )}
            </div>

            <div className="space-y-2">
              {room.seats.map((seat, idx) => {
                const isSeatHost = seat.clientId === room.hostClientId;
                const isMe = seat.clientId === myClientId;
                return (
                  <div
                    key={seat.id}
                    className={`flex items-center justify-between gap-3 p-3 rounded-2xl border-2 ${
                      isMe
                        ? 'bg-amber-50/70 border-amber-400'
                        : 'bg-[#FDF9F1] border-[#E8D6B5]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        style={{ backgroundColor: seat.avatarColor }}
                        className="w-9 h-9 rounded-full text-white flex items-center justify-center text-lg shrink-0 shadow-xs"
                      >
                        {seat.catEmoji}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-black text-[#3E2E23] flex items-center gap-1.5 flex-wrap">
                          <span className="truncate">{seat.name}</span>
                          {isSeatHost && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-500 text-white font-bold">
                              房主
                            </span>
                          )}
                          {isMe && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold">
                              你
                            </span>
                          )}
                          {seat.isAI && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-sky-100 text-sky-800 font-bold">
                              AI 機器人
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-stone-500">
                          第 {idx + 1} 順位 · {seat.connected ? '🟢 已連線就緒' : '⚪ 斷線中'}
                        </div>
                      </div>
                    </div>

                    {isHost && !isSeatHost && (
                      <button
                        type="button"
                        onClick={() => onRemoveSeat(seat.id)}
                        className="p-2 rounded-xl text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="移除此座位"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                );
              })}

              {/* Empty waiting slots */}
              {Array.from({ length: Math.max(0, room.maxPlayers - room.seats.length) }).map(
                (_, i) => (
                  <div
                    key={`empty-${i}`}
                    className="p-3 rounded-2xl border-2 border-dashed border-[#E2CDA8] bg-[#FFFDF8] text-xs text-stone-400 text-center"
                  >
                    等待朋友輸入房號「{room.roomId}」加入，或由房主點擊新增 AI 機器人...
                  </div>
                )
              )}
            </div>
          </div>

          {/* Achievements Toggle */}
          <label
            className={`flex items-center justify-between gap-3 p-3 rounded-xl border ${
              isHost
                ? 'bg-amber-50/70 border-amber-300 cursor-pointer'
                : 'bg-stone-50 border-stone-200 opacity-85 cursor-default'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="text-xl">🏆</span>
              <div>
                <div className="text-xs font-black text-[#3E2718]">
                  進階成就系統（每局隨機 3 張成就卡）
                </div>
                <div className="text-[10px] text-stone-500">
                  {isHost ? '房主可於開局前自由切換' : '由房主決定是否啟用'}
                </div>
              </div>
            </div>
            <input
              type="checkbox"
              disabled={!isHost}
              checked={room.achievementsEnabled}
              onChange={(e) => isHost && onToggleAchievements(e.target.checked)}
              className="w-5 h-5 accent-amber-500 rounded"
            />
          </label>

          {/* Extension Pack Toggle */}
          <label
            className={`flex items-center justify-between gap-3 p-3 rounded-xl border ${
              isHost
                ? 'bg-orange-50/75 border-orange-300 cursor-pointer'
                : 'bg-stone-50 border-stone-200 opacity-85 cursor-default'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="text-xl">🦁</span>
              <div>
                <div className="text-xs font-black text-orange-950">
                  「大貓與單軌列車」擴充包（Extension Pack）
                </div>
                <div className="text-[10px] text-orange-800/80">
                  7 格巨型大貓區＋高空單軌列車＋第 5 塊土地＋8 分豪華貓舍
                </div>
              </div>
            </div>
            <input
              type="checkbox"
              disabled={!isHost}
              checked={room.extensionEnabled}
              onChange={(e) => isHost && onToggleExtension(e.target.checked)}
              className="w-5 h-5 accent-orange-500 rounded"
            />
          </label>

          {errorMsg && (
            <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-300 text-rose-700 text-xs font-bold">
              ⚠️ {errorMsg}
            </div>
          )}

          {/* Start Button (Host) or Waiting Indicator (Guest) */}
          {isHost ? (
            <button
              type="button"
              disabled={starting || room.seats.length < 2}
              onClick={handleStart}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 disabled:opacity-45 text-white font-black text-base shadow-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play size={18} />
              <span>
                {room.seats.length < 2
                  ? '至少需要 2 位玩家（等待朋友或新增 AI）'
                  : starting
                    ? '開局中...'
                    : `🐾 開始 ${room.seats.length} 人線上貓貓公園！`}
              </span>
            </button>
          ) : (
            <div className="w-full py-3.5 rounded-2xl bg-amber-100/80 border border-amber-300 text-amber-900 font-extrabold text-sm text-center">
              ⏳ 已就緒！等待房主點擊開始遊戲...
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
