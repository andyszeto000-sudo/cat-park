import React from 'react';
import { calculateScore } from '../game/engine';
import { GameState } from '../game/types';
import { ManekiNekoStatueSVG } from './CatIllustrations';

interface GameOverModalProps {
  state: GameState;
  onInspectBoard: () => void;
  onRestart: () => void;
  onBackToSetup: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  state,
  onInspectBoard,
  onRestart,
  onBackToSetup,
}) => {
  const ranked = state.players
    .map((player) => ({
      player,
      score: calculateScore(player),
    }))
    .sort((a, b) => {
      if (b.score.total !== a.score.total) return b.score.total - a.score.total;
      return b.score.handTiebreaker - a.score.handTiebreaker;
    });

  const winner = ranked[0];

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FFFDF8] rounded-3xl border-2 border-amber-300 shadow-2xl max-w-xl w-full overflow-hidden">
        <div className="bg-gradient-to-r from-amber-100 via-yellow-100 to-orange-100 px-6 py-5 text-center border-b border-amber-200">
          <div className="flex justify-center mb-2">
            <ManekiNekoStatueSVG points={winner.score.total} size={64} />
          </div>
          <h2 className="text-2xl font-black text-[#3E2718]">
            🏆 恭喜 {winner.player.name} 榮獲最佳貓貓公園！
          </h2>
          <p className="text-xs text-amber-900/80 mt-1">
            總分 {winner.score.total} 分 · 完成 {winner.score.completedBoards}/{state.maxBoardsPerPlayer} 塊公園土地
          </p>
        </div>

        <div className="p-5">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="text-[11px] text-stone-500 border-b border-amber-200">
                <th className="py-2 text-left">排名 / 園長</th>
                <th className="py-2 text-center">貓舍</th>
                <th className="py-2 text-center">生態區</th>
                {state.extensionEnabled && <th className="py-2 text-center">大貓區</th>}
                {state.extensionEnabled && <th className="py-2 text-center">單軌</th>}
                <th className="py-2 text-center">招財貓</th>
                {state.achievementsEnabled && <th className="py-2 text-center">成就</th>}
                <th className="py-2 text-right">總分</th>
              </tr>
            </thead>
            <tbody>
              {ranked.map(({ player, score }, idx) => (
                <tr
                  key={player.id}
                  className={`border-b border-stone-100 ${
                    idx === 0 ? 'bg-amber-50/80 font-bold' : ''
                  }`}
                >
                  <td className="py-2.5 flex items-center gap-2">
                    <span className="text-base">
                      {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : '🐾'}
                    </span>
                    <span className="text-[#3E2E23]">{player.name}</span>
                  </td>
                  <td className="py-2.5 text-center text-sky-700">{score.houses}</td>
                  <td className="py-2.5 text-center text-orange-700">{score.enclosures}</td>
                  {state.extensionEnabled && (
                    <td className="py-2.5 text-center text-amber-800">{score.bigCats}</td>
                  )}
                  {state.extensionEnabled && (
                    <td className="py-2.5 text-center text-rose-700">{score.monorail}</td>
                  )}
                  <td className="py-2.5 text-center text-amber-700">{score.statues}</td>
                  {state.achievementsEnabled && (
                    <td className="py-2.5 text-center text-purple-700">{score.achievements}</td>
                  )}
                  <td className="py-2.5 text-right font-black text-base text-[#3E2718]">
                    {score.total}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="text-[11px] text-stone-400 mt-2 text-right">
            同分平手決勝：未放置手牌總分較高者勝
          </div>

          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onInspectBoard}
              className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-sm shadow cursor-pointer"
            >
              👀 欣賞完成的貓貓公園（可切換查看每位玩家）
            </button>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={onRestart}
                className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm shadow cursor-pointer"
              >
                🔄 再玩一局
              </button>
              <button
                type="button"
                onClick={onBackToSetup}
                className="flex-1 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-sm cursor-pointer"
              >
                ⚙️ 返回大廳設定
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
