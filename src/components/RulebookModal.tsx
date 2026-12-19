import React from 'react';
import { BookOpen, X } from 'lucide-react';
import { ACHIEVEMENT_CATALOG, CAT_FAMILY_LIST, ICON_META } from '../game/catalog';
import { BoardIconSVG, ManekiNekoStatueSVG } from './CatIllustrations';

interface RulebookModalProps {
  onClose: () => void;
}

export const RulebookModal: React.FC<RulebookModalProps> = ({ onClose }) => {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="bg-[#FFFDF8] rounded-3xl border-2 border-amber-300 shadow-2xl max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#FFF3D6] via-[#FDE6C4] to-[#E6F7DF] px-5 py-4 border-b border-amber-200 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-xs">
              <BookOpen size={20} />
            </div>
            <div>
              <h2 className="text-lg font-black text-[#3E2718] leading-tight">
                貓貓公園 Cat Park — 詳細遊戲說明書
              </h2>
              <p className="text-[11px] text-[#7C5D41]">
                隨時點擊上方「📖 說明書」即可查看規則與圖示說明
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/90 hover:bg-amber-100 text-stone-600 flex items-center justify-center border border-amber-200 cursor-pointer"
            aria-label="關閉說明書"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 overflow-y-auto space-y-5 text-xs sm:text-sm text-[#4A3525] leading-relaxed">
          {/* 1. 遊戲目標 */}
          <section className="bg-amber-50/70 rounded-2xl p-4 border border-amber-200">
            <h3 className="text-sm sm:text-base font-black text-[#3E2718] mb-1.5 flex items-center gap-1.5">
              <span>🎯</span>
              <span>一、遊戲目標與結束條件</span>
            </h3>
            <p>
              每位玩家扮演貓貓公園園長，輪流將手牌中的設施板塊拼接到自己的 4×4 公園土地上。
              當<strong>任一位玩家率先填滿全部 4 塊土地（共 60 格，不含 4 個雕像坑洞）</strong>時，進入最終輪，其餘每位玩家各再進行 1 回合後即結束遊戲！
            </p>
            <p className="mt-1.5 font-bold text-amber-900">
              最終總分 ＝ 二級貓舍分數 ＋ 三級生態區分數 ＋ 黃金招財貓雕像分數 ＋ 進階成就分數（最高分者獲勝！）
            </p>
          </section>

          {/* 2. 回合流程與放置規則 */}
          <section>
            <h3 className="text-sm sm:text-base font-black text-[#3E2718] mb-2 flex items-center gap-1.5">
              <span>🧩</span>
              <span>二、回合流程與放置規則</span>
            </h3>
            <ul className="space-y-1.5 list-disc pl-5">
              <li>
                <strong>放置 1 張手牌板塊：</strong>可自由旋轉（90°/180°/270°）與翻轉。第 1 張設施可放在起始土地任意空白格；<strong>之後每張設施都必須與已建造的設施上下左右相鄰</strong>（斜角不算）。
              </li>
              <li>
                <strong>不可覆蓋雕像坑洞：</strong>每塊 4×4 土地都有 1 格「雕像坑洞」，任何設施都不能蓋上去；一旦該塊土地其餘 15 格全數填滿，系統會自動頒發目前最高分的<strong>黃金招財貓雕像</strong>放入坑洞！
              </li>
              <li>
                <strong>觸發獎勵（可自由決定順序！）：</strong>若放下的設施同時蓋住多個土地圖示，可<strong>一次獲得所有圖示獎勵</strong>，並且<strong>可自由決定先領哪一個</strong>（例如同時蓋到貓砂盆與貓薄荷盆栽，先拿二級貓舍後仍保有三級額度可再拿三級生態區！）。
              </li>
              <li>
                <strong>向下兼容原則：</strong>高級圖示可領取低級板塊（貓薄荷盆栽可領三／二／一級；貓砂盆可領二／一級；貓抓板領一級）。
              </li>
              <li>
                <strong>無牌可出防卡死：</strong>若手上沒有任何板塊能合法放置，點擊「無牌跳過」即可跳過本回合並免費領取 1 張 1×1《貓草小花圃》。
              </li>
            </ul>
          </section>

          {/* 3. 五大土地圖示圖解 */}
          <section>
            <h3 className="text-sm sm:text-base font-black text-[#3E2718] mb-2 flex items-center gap-1.5">
              <span>🗺️</span>
              <span>三、公園土地圖示圖解（蓋住即觸發！）</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(
                [
                  'scratching_post',
                  'litter_box',
                  'catnip_pot',
                  'construction_fence',
                  'pit',
                ] as const
              ).map((icon) => {
                const meta = ICON_META[icon];
                return (
                  <div
                    key={icon}
                    className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#FDF9F1] border border-[#E6D3B1]"
                  >
                    <div className="shrink-0 mt-0.5">
                      <BoardIconSVG icon={icon} size={34} />
                    </div>
                    <div>
                      <div className="font-black text-[#3E2718] flex items-center gap-1.5">
                        <span>{meta.name}</span>
                        <span
                          style={{ backgroundColor: meta.bg, color: meta.color }}
                          className="text-[10px] px-1.5 py-0.5 rounded-full font-bold"
                        >
                          {meta.tierLabel}
                        </span>
                      </div>
                      <p className="text-xs text-[#6B4E37] mt-0.5">{meta.detailDesc}</p>
                    </div>
                  </div>
                );
              })}

              {/* Golden Maneki-neko Statue card */}
              <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-amber-50/80 border border-amber-300">
                <div className="shrink-0 mt-0.5">
                  <ManekiNekoStatueSVG points={16} size={34} />
                </div>
                <div>
                  <div className="font-black text-[#3E2718] flex items-center gap-1.5">
                    <span>黃金招財貓雕像</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold bg-amber-200 text-amber-950">
                      完地獎勵
                    </span>
                  </div>
                  <p className="text-xs text-[#6B4E37] mt-0.5">
                    越早填滿 4×4 土地（其餘 15 格全滿），越能搶先拿走最高分的招財貓雕像！
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 4. 設施等級與四大貓咪派系 */}
          <section>
            <h3 className="text-sm sm:text-base font-black text-[#3E2718] mb-2 flex items-center gap-1.5">
              <span>🏡</span>
              <span>四、設施等級與四大貓咪派系</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-2.5">
              <div className="p-2.5 rounded-xl bg-lime-50 border border-lime-200">
                <div className="font-black text-lime-900">🌿 一級綠化（1～3格 · 0分）</div>
                <div className="text-xs text-lime-800/90 mt-0.5">
                  貓草小花圃、陽光木棧道、櫻花散步小徑、轉角噴泉飲水機。用來填補縫隙與達成綠化成就！
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-200">
                <div className="font-black text-sky-900">🏠 二級貓舍（4格 · 遞減計分）</div>
                <div className="text-xs text-sky-800/90 mt-0.5">
                  共 4 種四格造型（對應 4 大派系），同款牌堆分數由高到低遞減，早拿分數越高！
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-orange-50 border border-orange-200">
                <div className="font-black text-orange-900">🏟️ 三級生態區（5格 · 6～8分）</div>
                <div className="text-xs text-orange-800/90 mt-0.5">
                  共 12 座獨一無二的五格奇景（4 大派系各 3 座），搶完就沒了！
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CAT_FAMILY_LIST.map((fam) => (
                <span
                  key={fam.id}
                  style={{
                    backgroundColor: fam.lightBg,
                    color: fam.color,
                    borderColor: fam.borderColor,
                  }}
                  className="text-xs font-extrabold px-2.5 py-1 rounded-full border"
                >
                  {fam.badgeEmoji} {fam.name}（1 種貓舍＋3 種生態區）
                </span>
              ))}
            </div>
          </section>

          {/* 5. 進階成就系統（清楚區分一般模式與擴充包專屬成就卡） */}
          <section className="space-y-3">
            <div>
              <h3 className="text-sm sm:text-base font-black text-[#3E2718] mb-1.5 flex items-center gap-1.5">
                <span>🏆</span>
                <span>五、進階成就系統（每局隨機抽出 3 張）</span>
              </h3>
              <p className="text-xs text-[#6B4E37]">
                開啟成就模式後，每局隨機抽出 3 張作為共用目標，先達成條件者可立即領取最上層最高分徽章（每人每張限領 1 次）：
              </p>
            </div>

            {/* 一般模式成就卡 */}
            <div className="bg-[#FDF9F1] rounded-2xl p-3 border border-[#E6D3B1]">
              <div className="text-xs font-black text-[#5C3A21] mb-2 flex items-center gap-1.5">
                <span>🏅</span>
                <span>一般模式成就卡（10 張）</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {ACHIEVEMENT_CATALOG.filter((a) => !a.extensionOnly).map((ach) => (
                  <div
                    key={ach.id}
                    className="flex items-start gap-2 px-2.5 py-1.5 rounded-xl bg-white border border-[#E8D9BE] text-xs"
                  >
                    <span className="text-base shrink-0 mt-0.5">{ach.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-extrabold text-[#3E2718]">{ach.name}</span>
                        <span className="text-[10px] font-bold text-amber-700 shrink-0">
                          {ach.points34P.join('/')}分
                        </span>
                      </div>
                      <div className="text-[11px] text-stone-600 leading-snug">
                        {ach.description}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 擴充包專屬成就卡 */}
            <div className="bg-orange-50/80 rounded-2xl p-3 border border-orange-300">
              <div className="text-xs font-black text-orange-950 mb-2 flex items-center gap-1.5">
                <span>🦁</span>
                <span>擴充包專屬成就卡（4 張 · 啟用「大貓與單軌列車擴充包」時加入）</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {ACHIEVEMENT_CATALOG.filter((a) => a.extensionOnly).map((ach) => (
                  <div
                    key={ach.id}
                    className="flex items-start gap-2 px-2.5 py-1.5 rounded-xl bg-white border border-orange-200 text-xs"
                  >
                    <span className="text-base shrink-0 mt-0.5">{ach.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-extrabold text-orange-950">{ach.name}</span>
                        <span className="text-[10px] font-bold text-orange-700 shrink-0">
                          {ach.points34P.join('/')}分
                        </span>
                      </div>
                      <div className="text-[11px] text-stone-600 leading-snug">
                        {ach.description}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 6. 大貓與單軌列車擴充包規則 */}
          <section className="bg-orange-50/80 rounded-2xl p-4 border border-orange-200">
            <h3 className="text-sm sm:text-base font-black text-orange-950 mb-2 flex items-center gap-1.5">
              <span>🦁</span>
              <span>六、大貓與單軌列車擴充包（Extension Pack，開局前可自由勾選）</span>
            </h3>
            <ul className="space-y-1.5 list-disc pl-5 text-xs text-orange-950/90">
              <li>
                <strong>第 5 塊土地解鎖 & 8 分豪華貓舍：</strong>
                啟用擴充包後，必須先將<strong>前 4 塊土地全部填滿（皆獲得招財貓雕像）</strong>，才會立刻解鎖並擴建<strong>第 5 塊 4×4 土地</strong>（填滿全部 5 塊觸發終局）！此外每疊二級貓舍頂部額外增加 1 張 <strong>8 分豪華貓舍</strong>。
              </li>
              <li>
                <strong>7 格巨型大貓棲息地（9～11 分）：</strong>
                共有非洲獅、白虎、雪豹、美洲豹、獵豹、雲豹 6 座巨型板塊。輪到你且尚未放牌時，只要手牌同時有「<strong>1 張一級綠化 ＋ 1 張二級貓舍</strong>」，即可直接點擊供應區的大貓板塊<strong>棄牌換取</strong>，並可於同一回合立刻放置！
              </li>
              <li>
                <strong>🚝 貓咪高空單軌列車（自由立塔、連通得分、不可循環）：</strong>
                <strong>每放置 1 張「一級綠化設施」</strong>，都可以自由選擇在該綠化板塊的任意一格架設 1 座單軌支柱塔（或略過不立塔）。
                當新塔與公園內任一座既有支柱塔在<strong>同一橫排或同一直列且相距恰好 3 格</strong>，且不會形成循環線或穿過既有軌道時，系統立即自動架設 1 節高空貓咪單軌列車並領取最高分列車分數（10 分起跳遞減）！
              </li>
              <li>
                <strong>4 張擴充新成就卡：</strong>
                額外加入「萬獸之王樂園」、「空中單軌環園鐵道」、「四大派系大滿貫」、「綠化全圖鑑達人」4 張成就進入隨機成就池！
              </li>
            </ul>
          </section>

          {/* 7. 操作指南 */}
          <section className="bg-[#FAF4E6] rounded-2xl p-3.5 border border-[#E5D3B3]">
            <h3 className="text-sm font-black text-[#3E2718] mb-1.5">🎮 操作方式</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#5C4532]">
              <div>
                <strong>💻 電腦版：</strong>
                點選手牌後移動滑鼠預覽、點擊或拖放放置；快捷鍵{' '}
                <kbd className="px-1 bg-white rounded border border-amber-300 font-bold">R</kbd> 旋轉、
                <kbd className="px-1 bg-white rounded border border-amber-300 font-bold">F</kbd> 翻轉、
                <kbd className="px-1 bg-white rounded border border-amber-300 font-bold">Z</kbd> 縮小全覽。滑鼠指向任何圖示或設施都會顯示說明小卡！
              </div>
              <div>
                <strong>📱 手機／iPad：</strong>
                預設開啟「🛡️ 確認才放」防誤觸模式！點擊或滑動棋盤只會預覽，可用下方方向微調鍵調整位置，確認後按綠色「✅ 確認放置」按鈕才放下。
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-amber-200 bg-[#FFFBF2] flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-black text-sm shadow cursor-pointer"
          >
            我知道了，開始建造！🐾
          </button>
        </div>
      </div>
    </div>
  );
};
