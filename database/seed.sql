-- MangaArchive Seed Data
-- Run this after schema.sql to populate the database with demo data.
-- NOTE: user_id is set to NULL for demo data. In production, insert with the actual auth user UUID.

INSERT INTO series (
  id, user_id, title, original_title, author, publisher, version_type, status, tags,
  total_volumes, acquired_volumes, spine_color, spine_width, cover_color, cover_image_url,
  total_cost, currency,
  published_date, purchase_date,
  purchase_status, read_status,
  physical_unsealed, physical_has_obi, physical_first_print_bonus, physical_foxing_grade,
  location_shelf, location_layer, location_grid
) VALUES
(
  '11111111-1111-1111-1111-111111111111', NULL,
  '火凤燎原', '火凤燎原', '陈某', '东立', '单行本', '收集中',
  ARRAY['历史', '战争', '三国'],
  78, 32, 'from-amber-900 to-amber-950', 32, 'bg-amber-900', NULL,
  7440, 'TWD',
  NULL, NULL,
  '已到货', '阅读中',
  true, true, '典藏卡', 1,
  '书柜A', '3', '左'
),
(
  '22222222-2222-2222-2222-222222222222', NULL,
  '浪客行', 'バガボンド', '井上雄彦', '尖端', '完全版', '已完结',
  ARRAY['武侠', '剑客', '哲学'],
  37, 37, 'from-stone-800 to-stone-900', 48, 'bg-stone-800', NULL,
  3145, 'HKD',
  NULL, NULL,
  '已到货', '已读完',
  true, false, NULL, 0,
  '书柜A', '2', '中'
),
(
  '33333333-3333-3333-3333-333333333333', NULL,
  '灌篮高手', 'SLAM DUNK', '井上雄彦', '大然', '完全版', '已完结',
  ARRAY['篮球', '运动', '热血'],
  24, 24, 'from-red-900 to-red-950', 52, 'bg-red-900', NULL,
  7200, 'TWD',
  NULL, NULL,
  '已到货', '计划重温',
  true, true, '海报', 2,
  '书柜A', '1', '右'
),
(
  '44444444-4444-4444-4444-444444444444', NULL,
  '怪物', 'MONSTER', '浦泽直树', '东立', '完全版', '已完结',
  ARRAY['悬疑', '心理', '社会'],
  9, 9, 'from-slate-800 to-slate-900', 56, 'bg-slate-800', NULL,
  3060, 'TWD',
  NULL, NULL,
  '已到货', '已读完',
  true, false, NULL, 0,
  '书柜A', '2', '左'
),
(
  '55555555-5555-5555-5555-555555555555', NULL,
  '20世纪少年', '20世纪少年', '浦泽直树', '东立', '完全版', '已完结',
  ARRAY['科幻', '悬疑', '摇滚'],
  12, 10, 'from-orange-900 to-orange-950', 44, 'bg-orange-900', NULL,
  3100, 'TWD',
  NULL, NULL,
  '寻找中', '阅读中',
  true, true, NULL, 1,
  '书柜A', '3', '中'
),
(
  '66666666-6666-6666-6666-666666666666', NULL,
  '孤独的美食家', '孤独的美食家', '久住昌之 / 谷口治郎', '圆神', '单行本', '收集中',
  ARRAY['美食', '日常', '疗愈'],
  32, 18, 'from-emerald-900 to-emerald-950', 28, 'bg-emerald-900', NULL,
  2340, 'TWD',
  NULL, NULL,
  '已到货', '未读',
  false, true, NULL, 0,
  '书柜B', '1', '左'
),
(
  '77777777-7777-7777-7777-777777777777', NULL,
  '竹光侍', '竹光侍', '松本大洋', '青文', '新装版', '已完结',
  ARRAY['武士', '水墨', '艺术'],
  8, 8, 'from-zinc-800 to-zinc-900', 36, 'bg-zinc-800', NULL,
  1440, 'TWD',
  NULL, NULL,
  '已到货', '已读完',
  true, false, NULL, 0,
  '书柜B', '2', '中'
),
(
  '88888888-8888-8888-8888-888888888888', NULL,
  '恶童', '恶童', '松本大洋', '大块', '爱藏版', '已完结',
  ARRAY['青春', '都市', '黑帮'],
  3, 2, 'from-indigo-950 to-black', 64, 'bg-indigo-950', NULL,
  960, 'TWD',
  NULL, NULL,
  '寻找中', '未读',
  false, true, '复制原画', 0,
  '防潮箱01', '上', 'A'
),
(
  '99999999-9999-9999-9999-999999999999', NULL,
  '死亡笔记', 'DEATH NOTE', '大场鸫 / 小畑健', '东立', '文库版', '已完结',
  ARRAY['悬疑', '超自然', '斗智'],
  7, 7, 'from-neutral-900 to-black', 24, 'bg-neutral-900', NULL,
  700, 'TWD',
  NULL, NULL,
  '已到货', '已读完',
  true, false, NULL, 1,
  '书柜B', '1', '右'
),
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', NULL,
  '爆漫王', '爆漫王', '大场鸫 / 小畑健', '东立', '单行本', '已完结',
  ARRAY['漫画家', '青春', '梦想'],
  20, 20, 'from-sky-900 to-sky-950', 30, 'bg-sky-900', NULL,
  2200, 'TWD',
  NULL, NULL,
  '已到货', '已读完',
  true, true, NULL, 2,
  '书柜B', '3', '左'
),
(
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', NULL,
  '幽游白书', '幽游白书', '富坚义博', '东立', '完全版', '已完结',
  ARRAY['灵异', '战斗', '经典'],
  15, 15, 'from-green-900 to-green-950', 50, 'bg-green-900', NULL,
  4500, 'TWD',
  NULL, NULL,
  '已到货', '计划重温',
  true, false, NULL, 1,
  '书柜A', '1', '左'
),
(
  'cccccccc-cccc-cccc-cccc-cccccccccccc', NULL,
  '全职猎人', 'HUNTER×HUNTER', '富坚义博', '东立', '单行本', '收集中',
  ARRAY['冒险', '战斗', '奇幻'],
  37, 36, 'from-blue-900 to-blue-950', 26, 'bg-blue-900', NULL,
  3960, 'TWD',
  NULL, NULL,
  '预订中', '阅读中',
  true, true, NULL, 1,
  '书柜B', '2', '右'
),
(
  'dddddddd-dddd-dddd-dddd-dddddddddddd', NULL,
  '烙印勇士', '烙印勇士', '三浦建太郎', '白泉社', '大漫版', '收集中',
  ARRAY['黑暗奇幻', '史诗', '悲剧'],
  42, 35, 'from-stone-950 to-black', 72, 'bg-stone-950', NULL,
  5075, 'HKD',
  NULL, NULL,
  '已到货', '阅读中',
  true, false, NULL, 3,
  '书柜A', '1', '中'
),
(
  'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', NULL,
  '圣堂教父', '圣堂教父', '史村翔 / 池上辽一', '东立', '完全版', '已完结',
  ARRAY['政治', '黑帮', '写实'],
  12, 12, 'from-rose-950 to-black', 42, 'bg-rose-950', NULL,
  3720, 'TWD',
  NULL, NULL,
  '已到货', '已读完',
  true, false, NULL, 0,
  '书柜B', '3', '中'
),
(
  'ffffffff-ffff-ffff-ffff-ffffffffffff', NULL,
  '乒乓', '乒乓', '松本大洋', '东立', '新装版', '已完结',
  ARRAY['运动', '青春', '艺术'],
  2, 2, 'from-yellow-900 to-yellow-950', 38, 'bg-yellow-900', NULL,
  380, 'TWD',
  NULL, NULL,
  '已到货', '已读完',
  true, false, NULL, 0,
  '书柜B', '2', '左'
),
(
  '00000000-0000-0000-0000-000000000011', NULL,
  '现视研', '现视研', '木尾士目', '东立', '单行本', '已完结',
  ARRAY['御宅', '日常', '大学'],
  9, 9, 'from-teal-900 to-teal-950', 28, 'bg-teal-900', NULL,
  990, 'TWD',
  NULL, NULL,
  '已到货', '已读完',
  true, true, NULL, 1,
  '书柜B', '1', '中'
),
(
  '00000000-0000-0000-0000-000000000012', NULL,
  '迷糊餐厅', '迷糊餐厅', '高津Karino', '青文', '单行本', '已完结',
  ARRAY['职场', '喜剧', '恋爱'],
  13, 11, 'from-pink-900 to-pink-950', 24, 'bg-pink-900', NULL,
  1210, 'TWD',
  NULL, NULL,
  '预订中', '未读',
  false, true, NULL, 0,
  '书柜B', '3', '右'
),
(
  '00000000-0000-0000-0000-000000000013', NULL,
  '魔女宅急便', '魔女宅急便', '角野荣子 / 宫崎骏', '台湾东贩', '文库版', '已完结',
  ARRAY['奇幻', '成长', '吉卜力'],
  6, 6, 'from-violet-900 to-violet-950', 22, 'bg-violet-900', NULL,
  570, 'TWD',
  NULL, NULL,
  '已到货', '已读完',
  true, false, NULL, 0,
  '书柜B', '1', '左'
),
(
  '00000000-0000-0000-0000-000000000014', NULL,
  '来自深渊', '来自深渊', '土笔章人', '青文', '单行本', '收集中',
  ARRAY['冒险', '黑暗', '奇幻'],
  12, 10, 'from-cyan-900 to-cyan-950', 26, 'bg-cyan-900', NULL,
  1200, 'TWD',
  NULL, NULL,
  '已到货', '阅读中',
  true, true, NULL, 1,
  '书柜A', '3', '右'
),
(
  '00000000-0000-0000-0000-000000000015', NULL,
  '电锯人', '电锯人', '藤本树', '东立', '单行本', '收集中',
  ARRAY['黑暗', '战斗', '恶魔'],
  15, 14, 'from-red-950 to-black', 24, 'bg-red-950', NULL,
  350, 'CNY',
  NULL, NULL,
  '已到货', '未读',
  false, true, NULL, 0,
  '父母家', '1', 'A'
);

-- Volumes demo data
INSERT INTO volumes (series_id, user_id, vol_number, isbn, purchase_price, currency, condition_grade, purchase_date) VALUES
('11111111-1111-1111-1111-111111111111', NULL, 1, '9789572615610', 120, 'TWD', 1, '2023-05-12'),
('11111111-1111-1111-1111-111111111111', NULL, 2, '9789572615627', 120, 'TWD', 1, '2023-05-12'),
('11111111-1111-1111-1111-111111111111', NULL, 3, '9789572615634', 120, 'TWD', 2, '2023-06-03'),
('22222222-2222-2222-2222-222222222222', NULL, 1, '9789571010010', 320, 'HKD', 0, '2022-11-20'),
('22222222-2222-2222-2222-222222222222', NULL, 2, '9789571010027', 320, 'HKD', 0, '2022-11-20'),
('33333333-3333-3333-3333-333333333333', NULL, 1, '9789573400010', 300, 'TWD', 2, '2021-08-15');
