import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  CRAFT_MS_PER_EQ,
  INITIAL_WORKSHOP_SLOTS,
  MAX_WORKSHOP_SLOTS,
  autoPickGemIndices,
  canFulfillOffer,
  computeCraftDurationMs,
  createDefaultWorkshopSave,
  gemEquivalent,
  generateGemRecipeForRange,
  getSlotExpandChance,
  matchRecipeToPlayerGems,
  normalizeWorkshopSave,
  resolveWorkshopCraftReward,
  rollWorkshopShelf,
  sumRecipeEquivalent,
  tryExpandWorkshopSlot,
  type WorkshopJunkCandidate,
  type WorkshopSingCandidate
} from './gemWorkshopLogic';

const MOCK_JUNK: WorkshopJunkCandidate[] = [
  { id: 'j_n', name: '普通矿渣', icon: '🪨', rarity: 'normal' },
  { id: 'j_r', name: '蓝晶碎块', icon: '🔷', rarity: 'rare' },
  { id: 'j_e', name: '紫晶碎片', icon: '🟣', rarity: 'epic' },
  { id: 'j_l', name: '金珀残片', icon: '🟠', rarity: 'legend' },
  { id: 'j_a', name: '古神遗骸', icon: '🔴', rarity: 'artifact' }
];

const MOCK_SING: WorkshopSingCandidate[] = [
  { key: 'double', name: '倍倍加', icon: '✌️', cost: 1 },
  { key: 'supreme', name: '至高无上', icon: '👑', cost: 9 },
  { key: 'satellite', name: '卫星电话', icon: '📡', cost: 2 }
];

test('gemEquivalent follows exact 2^(lv-1) scaling', () => {
  assert.equal(gemEquivalent(1), 1);
  assert.equal(gemEquivalent(2), 2);
  assert.equal(gemEquivalent(3), 4);
  assert.equal(gemEquivalent(5), 16);
  assert.equal(gemEquivalent(10), 512);
});

test('craft duration is strictly 2 minutes per gem equivalent consumed', () => {
  assert.equal(CRAFT_MS_PER_EQ, 2 * 60 * 1000);
  assert.equal(computeCraftDurationMs(1), 2 * 60 * 1000);
  assert.equal(computeCraftDurationMs(360), 12 * 60 * 60 * 1000);
});

test('slot expansion odds halve from 50% down to 6.25% and cap at 6 slots', () => {
  assert.equal(getSlotExpandChance(2), 0.5);
  assert.equal(getSlotExpandChance(3), 0.25);
  assert.equal(getSlotExpandChance(4), 0.125);
  assert.equal(getSlotExpandChance(5), 0.0625);
  assert.equal(getSlotExpandChance(6), 0);

  assert.deepEqual(tryExpandWorkshopSlot(2, () => 0.49), { expanded: true, newMaxSlots: 3, chance: 0.5 });
  assert.deepEqual(tryExpandWorkshopSlot(2, () => 0.51), { expanded: false, newMaxSlots: 2, chance: 0.5 });
  assert.deepEqual(tryExpandWorkshopSlot(5, () => 0.06), { expanded: true, newMaxSlots: 6, chance: 0.0625 });
  assert.deepEqual(tryExpandWorkshopSlot(6, () => 0.0), { expanded: false, newMaxSlots: 6, chance: 0 });
});

test('rollWorkshopShelf enforces 4 slots: slot 0 invite, slot 1 junk, valid cost bands', () => {
  let seed = 1234567;
  const rng = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 60; i++) {
    const shelf = rollWorkshopShelf({ junkPool: MOCK_JUNK, singPool: MOCK_SING, rng });
    assert.equal(shelf.length, 4);
    assert.equal(shelf[0].kind, 'invite');
    assert.equal(shelf[1].kind, 'junk');

    for (const offer of shelf) {
      if (offer.kind === 'invite') {
        assert.ok(offer.qty >= 1 && offer.qty <= 3);
        assert.equal(offer.minEq, 12 * offer.qty);
        assert.equal(offer.maxEq, 18 * offer.qty);
      } else if (offer.kind === 'junk') {
        assert.ok(offer.qty >= 1 && offer.qty <= 3);
        const multMap = { normal: 1, rare: 2, epic: 4, legend: 8, artifact: 16 };
        const base = multMap[offer.junkRarity!];
        assert.equal(offer.minEq, base * offer.qty);
        assert.equal(offer.maxEq, base * offer.qty);
      } else if (offer.kind === 'relic') {
        assert.equal(offer.qty, 1);
        assert.equal(offer.minEq, 350);
        assert.equal(offer.maxEq, 400);
        assert.equal(offer.successRate, 0.75);
      } else if (offer.kind === 'sing') {
        const k = offer.singCost!;
        assert.equal(offer.qty, 1);
        assert.equal(offer.minEq, Math.max(1, 7 * k - 2));
        assert.equal(offer.maxEq, 7 * k + 2);
      }
    }
  }
});

test('slot 2 and 3 distribution matches 10% invite / 20% junk / 30% relic / 40% sing', () => {
  const counts = { invite: 0, junk: 0, relic: 0, sing: 0 };
  const N = 2000;
  let seed = 42;
  const rng = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < N; i++) {
    const shelf = rollWorkshopShelf({ junkPool: MOCK_JUNK, singPool: MOCK_SING, rng });
    counts[shelf[2].kind]++;
    counts[shelf[3].kind]++;
  }
  const total = N * 2;
  assert.ok(Math.abs(counts.invite / total - 0.1) < 0.03);
  assert.ok(Math.abs(counts.junk / total - 0.2) < 0.03);
  assert.ok(Math.abs(counts.relic / total - 0.3) < 0.03);
  assert.ok(Math.abs(counts.sing / total - 0.4) < 0.03);
});

test('relic craft reward yields 75% relic / 25% 4-8 dust', () => {
  const job = {
    id: 'j1',
    kind: 'relic' as const,
    qty: 1,
    label: '1级随机圣物',
    icon: '🏺',
    rarity: 'unique',
    eqSpent: 360,
    durationMs: computeCraftDurationMs(360),
    startedAt: 0,
    endsAt: 1,
    successRate: 0.75
  };
  const win = resolveWorkshopCraftReward(job, () => 0.74);
  assert.equal(win.kind, 'relic');
  assert.equal(win.success, true);

  const failLow = resolveWorkshopCraftReward(job, () => 0.75);
  assert.equal(failLow.kind, 'relic');
  assert.equal(failLow.success, false);
  assert.ok((failLow.dustGain || 0) >= 4 && (failLow.dustGain || 0) <= 8);

  const failHigh = resolveWorkshopCraftReward(job, () => 0.999);
  assert.equal(failHigh.kind, 'relic');
  assert.equal(failHigh.success, false);
  assert.ok((failHigh.dustGain || 0) >= 4 && (failHigh.dustGain || 0) <= 8);
});

test('autoPickGemIndices finds valid subset inside [minEq, maxEq] minimizing excess', () => {
  const gems = [
    { idx: 0, lv: 1 }, // 1
    { idx: 1, lv: 2 }, // 2
    { idx: 2, lv: 3 }, // 4
    { idx: 3, lv: 4 }, // 8
    { idx: 4, lv: 5 }  // 16
  ];
  const picked = autoPickGemIndices(gems, 12, 18);
  assert.ok(picked !== null);
  const eq = picked!.reduce((s, i) => s + gemEquivalent(gems[i].lv), 0);
  assert.ok(eq >= 12 && eq <= 18);
  assert.equal(canFulfillOffer({ minEq: 12, maxEq: 18, purchased: false }, eq), true);
  assert.equal(canFulfillOffer({ minEq: 12, maxEq: 18, purchased: false }, 11), false);
  assert.equal(canFulfillOffer({ minEq: 12, maxEq: 18, purchased: false }, 19), false);
});

test('normalizeWorkshopSave clamps maxSlots safely and preserves stats', () => {
  const raw = {
    version: 1,
    refreshAt: 1000,
    maxSlots: 99,
    shelf: [],
    jobs: [],
    stats: {
      totalCrafts: 12,
      completedCrafts: 8,
      relicSuccesses: 2,
      relicFailures: 1,
      invitesCrafted: 5,
      totalEqSpent: 1200
    }
  };
  const norm = normalizeWorkshopSave(raw);
  assert.equal(norm.maxSlots, MAX_WORKSHOP_SLOTS);
  assert.equal(norm.stats.completedCrafts, 8);
  assert.equal(createDefaultWorkshopSave(0).maxSlots, INITIAL_WORKSHOP_SLOTS);
});

test('game-core.js static wiring checks for SAVE_V, GAME_VER, gemWorkshop, inspire, achievements', () => {
  const core = fs.readFileSync(path.resolve(process.cwd(), 'public/js/game-core.js'), 'utf8');
  assert.match(core, /SAVE_V\s*=\s*22\b/);
  assert.match(core, /GAME_VER\s*=\s*'20'/);
  assert.match(core, /gemWorkshop\s*:\s*null/);
  assert.match(core, /__gemWorkshopSyncFromState/);
  assert.match(core, /__gemWorkshopResetForLogout/);
  assert.match(core, /__gemWorkshopTryExpandSlot/);
  assert.match(core, /id:'gw_craft_1'[\s\S]*?completedCrafts/);
  assert.match(core, /id:'gw_slot_6'/);
  assert.match(core, /id:'vm_res_5'/);
  assert.doesNotMatch(core, /craftsCompleted/);
});

test('generateGemRecipeForRange produces concrete recipes strictly inside [minEq, maxEq]', () => {
  let seed = 98765;
  const rng = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (const [lo, hi] of [[1, 1], [4, 4], [12, 18], [36, 54], [350, 400]]) {
    for (let i = 0; i < 25; i++) {
      const recipe = generateGemRecipeForRange(lo, hi, rng);
      assert.ok(recipe.length >= 1);
      const total = sumRecipeEquivalent(recipe);
      assert.ok(total >= lo && total <= hi, `expected ${total} in [${lo}, ${hi}]`);
      for (const item of recipe) {
        assert.ok(item.lv >= 1 && item.lv <= 8);
        assert.ok(item.count >= 1);
      }
    }
  }
});

test('matchRecipeToPlayerGems picks lowest-luster gems first and detects shortfalls', () => {
  const recipe = [
    { color: 'r' as const, lv: 3, count: 2 },
    { color: 'b' as const, lv: 2, count: 1 }
  ];
  const playerGems = [
    { idx: 0, c: 'r', lv: 3, lu: 95 },
    { idx: 1, c: 'r', lv: 3, lu: 12 },
    { idx: 2, c: 'r', lv: 3, lu: 40 },
    { idx: 3, c: 'b', lv: 2, lu: 60 }
  ];
  const okRes = matchRecipeToPlayerGems(recipe, playerGems);
  assert.equal(okRes.satisfied, true);
  assert.deepEqual(okRes.matchedIndices, [1, 2, 3]);
  assert.equal(okRes.rows[0].have, 3);
  assert.equal(okRes.rows[0].ok, true);

  const shortRes = matchRecipeToPlayerGems(recipe, playerGems.slice(0, 3));
  assert.equal(shortRes.satisfied, false);
  assert.equal(shortRes.rows[1].have, 0);
  assert.equal(shortRes.rows[1].ok, false);
});

test('normalizeWorkshopSave synthesizes a valid recipe for legacy offers lacking recipe', () => {
  const norm = normalizeWorkshopSave({
    version: 1,
    refreshAt: 1000,
    maxSlots: 2,
    shelf: [
      {
        slotIndex: 0,
        kind: 'invite',
        qty: 1,
        minEq: 12,
        maxEq: 18,
        label: '星酌邀约',
        icon: '🎫',
        sub: 'legacy',
        rarity: 'unique',
        successRate: 1,
        purchased: false
      }
    ],
    jobs: [],
    stats: {}
  });
  assert.equal(norm.shelf.length, 1);
  assert.ok(Array.isArray(norm.shelf[0].recipe) && norm.shelf[0].recipe.length > 0);
  const eq = sumRecipeEquivalent(norm.shelf[0].recipe);
  assert.ok(eq >= 12 && eq <= 18);
});

