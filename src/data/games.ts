import type { Game } from '../types/part'

// ================================================================
// 🎮 全热门游戏数据库 — 2026年6月
// 层级: 1=核显/低端, 2=入门独显, 3=中端, 4=中高端, 5=高端, 6=旗舰
// ================================================================

export const games: Game[] = [

  // ===== ⚡ 电竞 (Esports) =====
  { id: 'lol', name: '⚡ 英雄联盟', nameEn: 'League of Legends', category: '电竞', minCpuTier: 1, minGpuTier: 1, recCpuTier: 2, recGpuTier: 1 },
  { id: 'valorant', name: '⚡ 无畏契约', nameEn: 'VALORANT', category: '电竞', minCpuTier: 1, minGpuTier: 1, recCpuTier: 2, recGpuTier: 2 },
  { id: 'cs2', name: '⚡ CS2', nameEn: 'Counter-Strike 2', category: '电竞', minCpuTier: 2, minGpuTier: 1, recCpuTier: 3, recGpuTier: 2 },
  { id: 'apex', name: '⚡ Apex英雄', nameEn: 'Apex Legends', category: '电竞', minCpuTier: 2, minGpuTier: 2, recCpuTier: 3, recGpuTier: 3 },
  { id: 'pubg', name: '⚡ 绝地求生', nameEn: 'PUBG', category: '电竞', minCpuTier: 2, minGpuTier: 2, recCpuTier: 3, recGpuTier: 3 },
  { id: 'dota2', name: '⚡ DOTA 2', nameEn: 'DOTA 2', category: '电竞', minCpuTier: 1, minGpuTier: 1, recCpuTier: 2, recGpuTier: 2 },
  { id: 'overwatch2', name: '⚡ 守望先锋2', nameEn: 'Overwatch 2', category: '电竞', minCpuTier: 2, minGpuTier: 2, recCpuTier: 3, recGpuTier: 2 },
  { id: 'r6s', name: '⚡ 彩虹六号：围攻', nameEn: 'Rainbow Six Siege', category: '电竞', minCpuTier: 2, minGpuTier: 2, recCpuTier: 3, recGpuTier: 2 },
  { id: 'fortnite', name: '⚡ 堡垒之夜', nameEn: 'Fortnite', category: '电竞', minCpuTier: 2, minGpuTier: 2, recCpuTier: 3, recGpuTier: 3 },
  { id: 'cod-warzone', name: '⚡ 使命召唤：战区', nameEn: 'Call of Duty: Warzone', category: '射击', minCpuTier: 3, minGpuTier: 3, recCpuTier: 4, recGpuTier: 4 },

  // ===== 🔫 射击 (FPS/TPS) =====
  { id: 'deltaforce', name: '🔫 三角洲行动', nameEn: 'Delta Force', category: '射击', minCpuTier: 3, minGpuTier: 2, recCpuTier: 4, recGpuTier: 3 },
  { id: 'bf2042', name: '🔫 战地2042', nameEn: 'Battlefield 2042', category: '射击', minCpuTier: 3, minGpuTier: 3, recCpuTier: 4, recGpuTier: 4 },
  { id: 'tarkov', name: '🔫 逃离塔科夫', nameEn: 'Escape from Tarkov', category: '射击', minCpuTier: 3, minGpuTier: 3, recCpuTier: 4, recGpuTier: 4 },
  { id: 'helldivers2', name: '🔫 地狱潜者2', nameEn: 'Helldivers 2', category: '射击', minCpuTier: 3, minGpuTier: 3, recCpuTier: 4, recGpuTier: 3 },
  { id: 'thefinals', name: '🔫 最终决战', nameEn: 'THE FINALS', category: '射击', minCpuTier: 3, minGpuTier: 3, recCpuTier: 4, recGpuTier: 3 },
  { id: 'marvel-rivals', name: '🔫 漫威争锋', nameEn: 'Marvel Rivals', category: '射击', minCpuTier: 3, minGpuTier: 3, recCpuTier: 4, recGpuTier: 4 },

  // ===== 🗡️ 动作/格斗 =====
  { id: 'naraka', name: '🗡️ 永劫无间', nameEn: 'Naraka: Bladepoint', category: '动作', minCpuTier: 3, minGpuTier: 2, recCpuTier: 4, recGpuTier: 3 },
  { id: 'monster-hunter', name: '🗡️ 怪物猎人：荒野', nameEn: 'Monster Hunter Wilds', category: '动作', minCpuTier: 3, minGpuTier: 4, recCpuTier: 5, recGpuTier: 5 },
  { id: 'dmc5', name: '🗡️ 鬼泣5', nameEn: 'Devil May Cry 5', category: '动作', minCpuTier: 2, minGpuTier: 2, recCpuTier: 3, recGpuTier: 3 },
  { id: 'sekiro', name: '🗡️ 只狼', nameEn: 'Sekiro', category: '动作', minCpuTier: 2, minGpuTier: 2, recCpuTier: 3, recGpuTier: 3 },

  // ===== 🏰 3A大作 =====
  { id: 'wukong', name: '🏰 黑神话：悟空', nameEn: 'Black Myth: Wukong', category: '3A大作', minCpuTier: 3, minGpuTier: 3, recCpuTier: 4, recGpuTier: 5 },
  { id: 'cyberpunk2077', name: '🏰 赛博朋克2077', nameEn: 'Cyberpunk 2077', category: '3A大作', minCpuTier: 2, minGpuTier: 3, recCpuTier: 4, recGpuTier: 5 },
  { id: 'rdr2', name: '🏰 荒野大镖客2', nameEn: 'Red Dead Redemption 2', category: '3A大作', minCpuTier: 2, minGpuTier: 3, recCpuTier: 4, recGpuTier: 4 },
  { id: 'eldenring', name: '🏰 艾尔登法环', nameEn: 'Elden Ring', category: '3A大作', minCpuTier: 2, minGpuTier: 3, recCpuTier: 4, recGpuTier: 4 },
  { id: 'starfield', name: '🏰 星空', nameEn: 'Starfield', category: '3A大作', minCpuTier: 3, minGpuTier: 3, recCpuTier: 4, recGpuTier: 4 },
  { id: 'gta6', name: '🏰 GTA6', nameEn: 'Grand Theft Auto VI', category: '3A大作', minCpuTier: 3, minGpuTier: 4, recCpuTier: 5, recGpuTier: 5 },
  { id: 'asscreed-red', name: '🏰 刺客信条：影', nameEn: 'Assassins Creed Shadows', category: '3A大作', minCpuTier: 3, minGpuTier: 3, recCpuTier: 4, recGpuTier: 4 },
  { id: 'ff16', name: '🏰 最终幻想16', nameEn: 'Final Fantasy XVI', category: '3A大作', minCpuTier: 3, minGpuTier: 3, recCpuTier: 4, recGpuTier: 4 },
  { id: 'alanwake2', name: '🏰 心灵杀手2', nameEn: 'Alan Wake 2', category: '3A大作', minCpuTier: 3, minGpuTier: 4, recCpuTier: 4, recGpuTier: 5 },
  { id: 'hogwarts', name: '🏰 霍格沃茨之遗', nameEn: 'Hogwarts Legacy', category: '3A大作', minCpuTier: 3, minGpuTier: 3, recCpuTier: 4, recGpuTier: 4 },

  // ===== 👑 MMO =====
  { id: 'wow', name: '👑 魔兽世界', nameEn: 'World of Warcraft', category: 'MMO', minCpuTier: 1, minGpuTier: 1, recCpuTier: 3, recGpuTier: 3 },
  { id: 'ff14', name: '👑 最终幻想14', nameEn: 'Final Fantasy XIV', category: 'MMO', minCpuTier: 2, minGpuTier: 2, recCpuTier: 3, recGpuTier: 3 },
  { id: 'lostark', name: '👑 命运方舟', nameEn: 'Lost Ark', category: 'MMO', minCpuTier: 2, minGpuTier: 2, recCpuTier: 3, recGpuTier: 3 },
  { id: 'throne-and-liberty', name: '👑 王权与自由', nameEn: 'Throne and Liberty', category: 'MMO', minCpuTier: 3, minGpuTier: 3, recCpuTier: 4, recGpuTier: 3 },
  { id: 'wow-classic', name: '👑 魔兽世界怀旧服', nameEn: 'WoW Classic', category: 'MMO', minCpuTier: 1, minGpuTier: 1, recCpuTier: 2, recGpuTier: 1 },
  { id: 'jxsj3', name: '👑 剑网3', nameEn: 'JX Online 3', category: 'MMO', minCpuTier: 2, minGpuTier: 2, recCpuTier: 3, recGpuTier: 3 },

  // ===== 🌸 二次元 =====
  { id: 'genshin', name: '🌸 原神', nameEn: 'Genshin Impact', category: '二次元', minCpuTier: 2, minGpuTier: 2, recCpuTier: 3, recGpuTier: 3 },
  { id: 'wuwa', name: '🌸 鸣潮', nameEn: 'Wuthering Waves', category: '二次元', minCpuTier: 3, minGpuTier: 3, recCpuTier: 4, recGpuTier: 3 },
  { id: 'hsr', name: '🌸 崩坏：星穹铁道', nameEn: 'Honkai: Star Rail', category: '二次元', minCpuTier: 2, minGpuTier: 2, recCpuTier: 3, recGpuTier: 2 },
  { id: 'zzz', name: '🌸 绝区零', nameEn: 'Zenless Zone Zero', category: '二次元', minCpuTier: 2, minGpuTier: 2, recCpuTier: 3, recGpuTier: 3 },
  { id: 'bluearchive', name: '🌸 蔚蓝档案', nameEn: 'Blue Archive', category: '二次元', minCpuTier: 1, minGpuTier: 1, recCpuTier: 2, recGpuTier: 1 },
  { id: 'arknights-endfield', name: '🌸 明日方舟：终末地', nameEn: 'Arknights Endfield', category: '二次元', minCpuTier: 3, minGpuTier: 3, recCpuTier: 4, recGpuTier: 3 },
  { id: 'azur-lane', name: '🌸 碧蓝航线', nameEn: 'Azur Lane', category: '二次元', minCpuTier: 1, minGpuTier: 1, recCpuTier: 2, recGpuTier: 1 },

  // ===== ⚔️ ARPG =====
  { id: 'diablo4', name: '⚔️ 暗黑破坏神4', nameEn: 'Diablo IV', category: 'ARPG', minCpuTier: 2, minGpuTier: 3, recCpuTier: 3, recGpuTier: 3 },
  { id: 'poe2', name: '⚔️ 流放之路2', nameEn: 'Path of Exile 2', category: 'ARPG', minCpuTier: 3, minGpuTier: 3, recCpuTier: 4, recGpuTier: 3 },
  { id: 'last-epoch', name: '⚔️ 最后纪元', nameEn: 'Last Epoch', category: 'ARPG', minCpuTier: 2, minGpuTier: 2, recCpuTier: 3, recGpuTier: 3 },
  { id: 'titanquest2', name: '⚔️ 泰坦之旅2', nameEn: 'Titan Quest 2', category: 'ARPG', minCpuTier: 2, minGpuTier: 2, recCpuTier: 3, recGpuTier: 3 },

  // ===== 🏝️ 生存/沙盒 =====
  { id: 'palworld', name: '🏝️ 幻兽帕鲁', nameEn: 'Palworld', category: '生存', minCpuTier: 2, minGpuTier: 3, recCpuTier: 3, recGpuTier: 3 },
  { id: 'minecraft', name: '🏝️ 我的世界', nameEn: 'Minecraft', category: '沙盒', minCpuTier: 1, minGpuTier: 1, recCpuTier: 2, recGpuTier: 1 },
  { id: 'rust', name: '🏝️ 腐蚀', nameEn: 'Rust', category: '生存', minCpuTier: 2, minGpuTier: 3, recCpuTier: 3, recGpuTier: 3 },
  { id: 'valheim', name: '🏝️ 英灵神殿', nameEn: 'Valheim', category: '生存', minCpuTier: 2, minGpuTier: 2, recCpuTier: 3, recGpuTier: 2 },
  { id: 'dayz', name: '🏝️ DayZ', nameEn: 'DayZ', category: '生存', minCpuTier: 2, minGpuTier: 3, recCpuTier: 3, recGpuTier: 3 },
  { id: 'subnautica2', name: '🏝️ 深海迷航2', nameEn: 'Subnautica 2', category: '生存', minCpuTier: 3, minGpuTier: 3, recCpuTier: 4, recGpuTier: 3 },

  // ===== 🏗️ 模拟/策略 =====
  { id: 'cities2', name: '🏗️ 城市天际线2', nameEn: 'Cities: Skylines 2', category: '模拟', minCpuTier: 3, minGpuTier: 3, recCpuTier: 4, recGpuTier: 3 },
  { id: 'civilization7', name: '🏗️ 文明7', nameEn: 'Civilization VII', category: '策略', minCpuTier: 2, minGpuTier: 2, recCpuTier: 3, recGpuTier: 3 },
  { id: 'totalwar-warhammer3', name: '🏗️ 全面战争：战锤3', nameEn: 'Total War: Warhammer 3', category: '策略', minCpuTier: 2, minGpuTier: 3, recCpuTier: 4, recGpuTier: 4 },
  { id: 'satisfactory', name: '🏗️ 幸福工厂', nameEn: 'Satisfactory', category: '模拟', minCpuTier: 2, minGpuTier: 2, recCpuTier: 3, recGpuTier: 3 },

  // ===== 🏎️ 竞速/体育 =====
  { id: 'forza-horizon5', name: '🏎️ 极限竞速：地平线5', nameEn: 'Forza Horizon 5', category: '竞速', minCpuTier: 2, minGpuTier: 3, recCpuTier: 3, recGpuTier: 3 },
  { id: 'ea-fc26', name: '🏎️ EA SPORTS FC 26', nameEn: 'EA SPORTS FC 26', category: '体育', minCpuTier: 2, minGpuTier: 2, recCpuTier: 3, recGpuTier: 3 },
  { id: 'nba2k26', name: '🏎️ NBA 2K26', nameEn: 'NBA 2K26', category: '体育', minCpuTier: 2, minGpuTier: 2, recCpuTier: 3, recGpuTier: 3 },
]

export function getGameById(id: string): Game | undefined { return games.find(g => g.id === id) }
export function getGamesByIds(ids: string[]): Game[] { return ids.map(id => games.find(g => g.id === id)).filter(Boolean) as Game[] }
