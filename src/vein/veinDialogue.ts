/**
 * Rich non-repeating interactive dialogue library for the home-screen Vein Master (探脉长).
 * Covers 5 distinct categories:
 *  1. Mining & exploration proverbs / golden quotes
 *  2. Live miner team, income, depth, capacity & stats status reports
 *  3. Absurd humor, playful philosophy & whimsical questions
 *  4. Live 「信吗」 (Bet) prophecy commentary (playfully guessing 是 / 不是 while disclaiming randomness)
 *  5. Cozy daily life, fourth-wall easter eggs & gentle player care
 */

export type DialogueCategory = 'proverb' | 'status' | 'absurd' | 'bet' | 'daily';

export interface VeinDialogueLine {
  category: DialogueCategory;
  tag: string;
  text: string;
}

const RECENT_MEMORY = 26;
const recentTexts: string[] = [];

const PROVERBS: string[] = [
  '深井之下无捷径，唯有镐声最诚实。',
  '矿脉从不催促赶路人，它只在耐心敲下第一千镐时发光。',
  '越往地心走，灯火越显得金贵，人心里的话也越亮堂。',
  '石头不会撒谎，你敲它多少下，它就记你多少功。',
  '好装备靠运气，长久的收获靠把背包留出空位。',
  '每一次下潜都不是离地面更远，而是离未知更近一步。',
  '真正的老矿工，看一眼岩缝的颜色，就知道今天该笑还是该叹气。',
  '地底风冷，记得常来炉边烤烤手，再去翻下一层。',
  '挂机不是偷懒，是让时间替你把碎石磨成金砂。',
  '如果一条矿脉沉默太久，那它多半是在酝酿一块大家伙。',
  '镐子磨锋利容易，把心磨沉稳难得。',
  '山海之间没有白走的路，捡回的每一块杂物都曾经是风景。',
  '别小看普通矿石，万丈金库也是一块一块堆起来的。',
  '愿你下潜有灯，返程有风，行囊永不空手而归。',
  '星辉落在矿井口，照见的是昨天未完的坚持。',
  '圣物是大地藏了千年的情书，拆封时别忘了屏住呼吸。',
  '好运像地底的泉眼，急着挖反而容易浊，慢慢等它自己涌出来。',
  '探险不是比谁跑得快，是比谁能带着笑回到营地。',
  '每一枚瞬光珀里，都封印着一段差一点就错过的闪光时刻。',
  '矿层的尽头不是岩壁，是你下一次决定转生的起点。',
  '风往哪里吹不重要，罗盘针抖一抖，自有新的远方。',
  '黑夜里的晶石之所以夺目，是因为它熬过了最沉的黑暗。',
  '能从深井里带出来的，除了金子，还有越来越大的野心。',
  '手气差的时候先喝口茶，岩层也会挑心情好的时候吐宝贝。',
  '声望是别人记下的名字，而镐声是你自己走过的年轮。',
  '不要害怕满包自动分解，腾空的手才能接住更亮的传说。',
  '工坊炉火不急不躁，好宝石和好收成一样，都需要留点时间发酵。',
  '真正的财富不是矿袋有多满，而是你转身时知道还能往更深处去。',
  '同前缀凑成五件套的那一刻，连岩壁上的回音都会多敬你三分。',
  '每一颗低光泽宝石也有它的去处，正如每一段弯路都会通向高处。',
  '矿野的风吹散疲惫，矿井的灯照亮野心，两者缺一不可。',
  '与其焦虑下一发是不是保底，不如听听此刻镐刃敲出节奏。',
  '把普通的日子敲出火星，迟早能点亮属于你的奇点。',
  '地底深处藏着旧时代的回声，只有肯蹲下来看细节的人才能听懂。',
  '愿你的每一次洗练不碎裂，每一次合成都闪光，每一次返程都平安。',
  '顺境里稳住背包，逆境里稳住心态，老矿工靠的就是这份定力。',
  '山海无涯，可只要脚步没停，图鉴上的空白总会一格一格填满。'
];

const ABSURD_LINES: string[] = [
  '你说，地底的石头被挖了这么多年，会不会也在偷偷开会投诉我们？',
  '我刚才认真想了三秒：矿镐到底是武器，还是大号剔牙签？',
  '如果把我的头盔摘下来扣在地上，它算不算一座微型洞穴？',
  '为什么金币掉在地上总是滚到最难捡的角落？这符合地脉力学吗？',
  '我怀疑背包其实是四维空间——不然怎么塞得下这么多头盔和靴子！',
  '假如矿石也有梦想，它的梦想大概是被做成一颗闪闪发光的戒指吧。',
  '今天风有点大，我把罗盘拿出来看了看，结果它转得比我还晕。',
  '你说，我站在这儿眨一次眼，世界会不会悄悄多出一粒沙？',
  '如果我现在打个喷嚏，会不会震掉一层岩壁上的灰？……阿嚏！没掉。',
  '认真发问：无上装备这么稀有，它平时自己待在矿脉里会不会很孤单？',
  '我在想，如果给矿工们每人发一把勺子，他们多久能挖穿地球？',
  '宇宙那么大，为什么我今天还是只关心下一件装备是蓝是紫？',
  '据说盯着熔炉看超过十秒，就能听见它在小声抱怨：“又拿普通的来糊弄我？”',
  '如果两只靴子同时装进背包，它们会趁我不注意偷偷散步吗？',
  '时间是什么？时间就是我数完这堆石头后，天突然亮了。',
  '今天适合思考一个深奥的问题：宵夜吃烤红薯还是热汤面？',
  '你有没有觉得，矿洞里的回声听起来像是在学我说话？哼，幼稚。',
  '假如有一天我忘了带镐子出门，我能靠讲笑话把石头笑裂吗？',
  '其实我一直很佩服自己的发量，在这么深的矿洞里依然坚挺。',
  '突然有点好奇：石头硬，还是打工人的嘴硬？',
  '如果幸运值能吃的话，我觉得它应该像跳跳糖一样噼里啪啦的。',
  '刚才有一颗碎石滚过我脚边，我礼貌地给它让了路，它连谢谢都没说。',
  '要是能把“睡一觉自动变强”写进技能树就好了，可惜没有。',
  '人生就像盲盒破启，你永远不知道下一秒是圣物，还是——又一件普通靴子。',
  '刚算了一下，我站在这儿已经眨了好几百次眼，居然还没干，真是天赋异禀。',
  '如果把红、蓝、绿、黄、紫、黑六色宝石熬成一锅汤，喝了会不会直接飞升？……算了还是别试。',
  '你说，奇点商店的老板平时下班后，是不是也在另一头逛我们的背包？',
  '刚刚听到宝石工坊的钟响了，我差点以为到饭点了！结果只是又到了一轮刷新。',
  '我有个大胆的猜想：瞬光珀之所以闪光，是因为它憋着一句话没来得及说。',
  '要是把「自动出售」装到我的衣柜上，是不是就不会再找不到想穿的那件外套了？',
  '每次看到有人把装备锁起来，我都觉得像是在给心爱的小饼干贴上“别吃我”。',
  '你说圣物自己待在匣子里，会不会互相攀比谁的前缀更好听？',
  '认真思考：下潜的时候重力帮忙加速，那我们回地面是不是得靠信念往上飘？',
  '听说山海杂记越读越厚，我翻了两页发现——嗯，原来我是个适合看图的类型。',
  '如果运气也能存进矿骨市集卖个好价钱，我大概能提前退休去海边钓晶石。'
];

const DAILY_LINES: string[] = [
  '哟，你来啦！站这么久，肩膀酸不酸？记得伸个懒腰再看矿洞。',
  '我刚刚帮你清点了一下风向，今天很适合点一下「敲击」听听脆响。',
  '喝口水吧，屏幕亮着也别一直盯着看，眨眨眼对眼睛好。',
  '刚才有只萤火虫飘过去，我还以为是传说掉落，白激动一场。',
  '你给我搭的新造型还挺帅气的吧？随时点「探脉长」还能再微调。',
  '要是累了就挂一会儿，矿工们靠谱着呢，不会趁你离开偷懒的。',
  '偷偷告诉你，我其实挺喜欢站在这里陪你看火光跳动的。',
  '今晚的矿洞有点暖和，连灯油都好像比平时烧得慢了些。',
  '有没有发现我的眼睛会自己眨？哼，这叫灵魂注入。',
  '如果觉得右上角太安静，点开成就看看，说不定你早就是传奇啦。',
  '今天心情怎么样？不管好不好，能点我聊一句就说明还不赖。',
  '我刚刚对着岩壁哼了半首小曲，好像把一只躲起来的矿鼠唱睡着了。',
  '记得经常去矿野瞧瞧，外面的海风和森林也很治愈。',
  '要是你把圣物都升满级了，别忘了回来向我炫耀一下！',
  '偶尔什么都不点，就这样发一会儿呆，也挺奢侈的。',
  '我把最顺手的工具擦得亮晶晶的，随时准备陪你去下一层。',
  '刚才差点打瞌睡，幸好你点了过来——咳咳，我一直很清醒！',
  '你知道吗，连续点击我，我也不会嫌烦的，顶多换个故事讲给你听。',
  '矿灯快见底了？没关系，只要你还在，这地方就不算黑。',
  '要是看到好玩的杂物，别急着卖，留着看看说明也挺有意思的。',
  '天气凉的时候，手别一直搭在冰凉的桌子上呀。',
  '不管明天爆不爆无上，今天开心就已经赚到了！',
  '有空记得去「宝石工坊」瞧瞧，说不定这轮刚好刷出你心仪的星酌邀约。',
  '要是有哪件无上装备特别顺眼，别忘了先上锁，免得手滑当材料融掉。',
  '我把你的每一条高光战报都偷偷记在心底啦，哪天闲下来可以翻出来下酒。',
  '你刚点了我的吧？我可是有认真摆好姿势、整理过衣领才开口说话的！',
  '工坊制作队列跑得挺快，要是实在等不及，花 1 枚瞬光珀也能立刻敲响成品钟。',
  '窗外要是下雨了，听着雨声挂矿还挺配的，有种安心的小确幸。',
  '要是今天卡在某一层不动了，不妨去矿野转一圈，换换风景灵感就来啦。',
  '刚才我数了数你攒下的闪光时刻，嗯，已经比这洞里的萤火虫还多了。',
  '记得适时活动一下手腕呀，最厉害的探脉长也是需要好好休息的。',
  '偶尔点开「设置」换换手感，或者给我换一套新发色，心情也会跟着焕然一新。',
  '不管走到第几层、转生第几次，我都会一直站在这儿替你守灯。'
];

function fmtVal(n: number): string {
  const w = window as any;
  if (typeof w.fmtText === 'function') {
    try {
      return w.fmtText(n);
    } catch {
      /* fallback */
    }
  }
  if (!isFinite(n)) return '0';
  if (n >= 1e8) return `${(n / 1e8).toFixed(2)}亿`;
  if (n >= 1e4) return `${(n / 1e4).toFixed(1)}万`;
  return String(Math.floor(n));
}

function buildStatusLines(): string[] {
  const w = window as any;
  const st = w.state;
  const dr = w.derived;
  if (!st || !dr) {
    return ['我正在熟悉矿洞的地形，等账本算出来就给你汇报详细情报！'];
  }
  const miners = Array.isArray(st.miners) ? st.miners.length : 0;
  const maxLv = dr.maxMinerLv || 1;
  const depth = st.depth || 1;
  const depths = Array.isArray(w.DEPTHS) ? w.DEPTHS : [];
  const dName = depths[depth - 1]?.name || `第 ${depth} 层`;
  const gps = w.singNoGoldActive?.() ? 0 : Number(dr.goldPerSec) || 0;
  const ore = Number(st.ore) || 0;
  const cap = Math.max(1, Number(dr.capacity) || 4);
  const orePct = Math.round((ore / cap) * 100);
  const luck = Number(dr.luck) || 0;
  const critPct = ((Number(dr.rawCritChance ?? dr.critChance ?? 0.05)) * 100).toFixed(1);
  const speed = Number(dr.swingSpeed) || 1;
  const autoCrewOn = !!st.sing?.autoCrew;

  const lines: string[] = [
    `汇报！当前「${dName}」在岗 ${miners}/16 名矿工，最高 Lv.${maxLv}，每秒约入账 ${fmtVal(gps)} 金币。`,
    `矿洞背包目前装了 ${orePct}%（${fmtVal(ore)} / ${fmtVal(cap)}）${st.autoSell ? '，自动出售稳稳运转中。' : '，别忘了及时清仓呀。'}`,
    `队里的综合挥镐速度倍率已到 ×${speed.toFixed(2)}，暴击率约 ${critPct}%，听声音就知道大家干劲十足！`,
    `现在的幸运总值是 ${fmtVal(luck)}。${luck >= 1000 ? '啧啧，这幸运值，矿脉见了你都得主动裂开。' : '慢慢堆起来，迟早会迎来爆光不断的一天。'}`,
    `队伍编制 ${miners}/16 格${autoCrewOn ? '，自动填充也在替你勤快招人合成呢。' : '，有空可以打开「团队」看看能不能合成更高级的矿工。'}`,
    `我们在第 ${depth} 层扎稳了脚跟，当前全局倍率 ×${Number(dr.globalMult || 1).toFixed(2)}，稳步向上涨！`
  ];

  if (maxLv >= 40) {
    lines.push(`哇，团队最高已经练到 Lv.${maxLv} 了！这批老将挖矿的动静都快赶上地震了。`);
  } else if (maxLv >= 15) {
    lines.push(`Lv.${maxLv} 的领头矿工干得不错，离更高的矿层越来越近啦。`);
  }
  if (!st.autoSell && orePct >= 85) {
    lines.push(`哎呀提醒一下！背包已经 ${orePct}% 了，再不点出售矿石就要堆到我脚面啦。`);
  }
  if (st.depth < st.maxDepth) {
    lines.push(`你其实已经解锁到第 ${st.maxDepth} 层了哦，想往更深处去的话随时点「下潜」。`);
  }
  const amber = Math.floor(Number(st.momentAmber) || 0);
  if (amber > 0) {
    lines.push(`口袋里揣着 ${amber} 枚瞬光珀呢，工坊急着出炉时正好派得上用场。`);
  }
  const vmInvites = Math.floor(Number(st.wild?.invites ?? 0));
  if (vmInvites >= 10) {
    lines.push(`星酌邀约都攒了 ${vmInvites} 张啦，足够来一发痛快的十连破启！`);
  } else if (vmInvites > 0) {
    lines.push(`手头还有 ${vmInvites} 张星酌邀约，什么时候想听大地开盲盒告诉我一声。`);
  }
  const gwJobs = Array.isArray(st.workshop?.jobs) ? st.workshop.jobs.length : 0;
  if (gwJobs > 0) {
    const readyCnt = st.workshop.jobs.filter((j: any) => Date.now() >= (j?.endsAt || Infinity)).length;
    if (readyCnt > 0) {
      lines.push(`叮咚！宝石工坊有 ${readyCnt} 件委托已经出炉了，快去领成果吧！`);
    } else {
      lines.push(`宝石工坊现在有 ${gwJobs} 条炉子在稳步锻造中，离线期间也会照常倒计时。`);
    }
  }
  const vmBag = Array.isArray(st.veinMaster?.bag) ? st.veinMaster.bag : [];
  if (vmBag.length >= 5) {
    lines.push(`圣物匣里已经收藏了 ${vmBag.length} 件宝贝啦，凑齐同套同前缀全 6 级倍率可是会起飞的！`);
  }
  const prestige = Number(st.prestige) || 0;
  if (prestige >= 999999999) {
    lines.push(`声望已经登顶变红啦！奇点商店的珍稀货随时为你敞开大门。`);
  }
  return lines;
}

function buildBetLines(): string[] {
  const w = window as any;
  const st = w.state;
  const betUnlocked = typeof w.betUnlocked === 'function' ? w.betUnlocked() : (st?.maxDepth || 1) >= 4;
  if (!st || !betUnlocked) {
    return ['听说更深处有叫「信吗」的预言玩法，等解锁了我们一起来瞎猜几局，反正不保真～'];
  }

  const winStreak = Number(st.betWin) || 0;
  const loseStreak = Number(st.betLose) || 0;
  const proph = st.parlay?.proph || st.proph;

  if (!proph) {
    const idle = [
      '「信吗」这会儿还没新预言呢。等下次爆装有了盘口，我给你出个纯属娱乐的瞎猜建议！',
      '盘口空着呢，趁现在积攒一下手感——顺便提醒，我的直觉和丢硬币差不多准。'
    ];
    if (winStreak >= 2) idle.push(`你最近「信吗」已经连对 ${winStreak} 次了！厉害厉害，下次开盘记得稳住节奏。`);
    if (loseStreak >= 2) idle.push(`虽然连错 ${loseStreak} 次有点扎心，不过矿工暴怒挥镐加速也不亏呀！`);
    return idle;
  }

  const pText = String(proph.text || proph.desc || '这一条预言').replace(/\s+/g, ' ').trim();
  const shortProph = pText.length > 26 ? pText.slice(0, 26) + '…' : pText;
  const pickYes = Math.random() < 0.5;
  const pickStr = pickYes ? '「是」' : '「不是」';

  return [
    `关于「信吗」当前这条「${shortProph}」——我掐指乱算了一通，瞎猜一个${pickStr}！（纯属闲聊，完全不影响开奖哈）`,
    `瞄了一眼「信吗」的盘口，我个人直觉偏${pickStr}，不过你千万别全信我，我猜反的次数也不少。`,
    `「信吗」现在是「${shortProph}」，按矿洞玄学来看……嗯，抛个石头决定：${pickStr}！仅供参考，概不负责～`,
    `刚给罗盘晃了三下，指针抖啊抖停在了${pickStr}那边。不过嘛，玄学这种东西听个响就行！`,
    `如果一定要我押一边，那「${shortProph}」我就随缘站队${pickStr}，赢了分我一颗糖，输了就当交学费～`,
    winStreak >= 3
      ? `哇你都连对 ${winStreak} 次啦！这条预言要我猜的话我选${pickStr}，你听个乐就行，跟着自己手感走！`
      : loseStreak >= 3
      ? `连错 ${loseStreak} 次了，矿工们估计正憋着劲加速挥镐呢。要不试试反着来，赌一手${pickStr}？`
      : `我看「信吗」这题蛮有意思的，瞎押个${pickStr}当气氛组，真正下不下注还是你拍板！`
  ];
}

function pickNonRepeating(pool: string[]): string {
  const fresh = pool.filter((t) => !recentTexts.includes(t));
  const target = fresh.length ? fresh : pool;
  const picked = target[Math.floor(Math.random() * target.length)];
  recentTexts.push(picked);
  if (recentTexts.length > RECENT_MEMORY) recentTexts.shift();
  return picked;
}

const CATEGORY_META: Record<DialogueCategory, string> = {
  proverb: '谚语',
  status: '战报',
  absurd: '闲谈',
  bet: '信吗',
  daily: '日常'
};

export function pickVeinDialogue(): VeinDialogueLine {
  const statusLines = buildStatusLines();
  const betLines = buildBetLines();

  // Weighted category pick so status & bet feel lively without drowning proverbs/humor/daily
  const r = Math.random();
  let cat: DialogueCategory;
  if (r < 0.24) cat = 'proverb';
  else if (r < 0.46) cat = 'status';
  else if (r < 0.66) cat = 'absurd';
  else if (r < 0.82) cat = 'bet';
  else cat = 'daily';

  const pool =
    cat === 'proverb'
      ? PROVERBS
      : cat === 'status'
      ? statusLines
      : cat === 'absurd'
      ? ABSURD_LINES
      : cat === 'bet'
      ? betLines
      : DAILY_LINES;

  return {
    category: cat,
    tag: CATEGORY_META[cat],
    text: pickNonRepeating(pool)
  };
}
