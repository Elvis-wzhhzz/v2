import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_LOOK,
  LEGACY_VEIN_MASTER_STORAGE_KEY,
  RELIC_SLOTS,
  VEIN_MASTER_MIGRATED_UID_KEY,
  canPersistVeinMaster,
  cloneVeinMasterSave,
  computeResonanceFromSave,
  computeStatTotalsFromSave,
  createDefaultVeinMasterSave,
  normalizeVeinMasterSave,
  resolveVeinMasterLoad,
  type RelicItem,
  type RelicSlot,
  type VeinMasterSave
} from './veinMasterPersistence';
import {
  equipRelic,
  getRelicResonance,
  getRelicStatTotals,
  getVeinMasterState,
  pullGacha,
  resetVeinMasterForLogout,
  syncVeinMasterFromState,
  unequipRelicSlot
} from './veinMasterSystem';

function makeRelic(
  id: string,
  slot: RelicSlot,
  overrides: Partial<RelicItem> = {}
): RelicItem {
  return {
    id,
    prefix: '神圣的',
    setName: '辉耀',
    slot,
    level: 6,
    affixes: [
      { stat: 'speed', value: 50 },
      { stat: 'gold', value: 60 },
      { stat: 'luck', value: 70 },
      { stat: 'crit', value: 10 }
    ],
    createdAt: 1700000000000,
    ...overrides
  };
}

function makeFullSetSave(): VeinMasterSave {
  const bag: RelicItem[] = [
    makeRelic('r_crown', '之冠', { prefix: '神圣的', level: 6, locked: true }),
    makeRelic('r_cloth', '之衣', { prefix: '神圣的', level: 6 }),
    makeRelic('r_pants', '之裤', { prefix: '神圣的', level: 6 }),
    makeRelic('r_shoes', '之鞋', { prefix: '永恒的', level: 6 }),
    makeRelic('r_belt', '之带', { prefix: '睿智的', level: 6 })
  ];
  return {
    version: 1,
    look: { ...DEFAULT_LOOK, hairColor: '#5ca9e6', toolStyle: 'staff' },
    showOnHome: false,
    homeScale: 1.25,
    pity: 17,
    totalPulls: 42,
    relicDust: 19,
    relicDustEarned: 25,
    relicDustSpent: 6,
    bag,
    equipped: {
      之冠: 'r_crown',
      之衣: 'r_cloth',
      之裤: 'r_pants',
      之鞋: 'r_shoes',
      之带: 'r_belt'
    },
    radianceSec: 1234.5,
    parlayPassKey: '3_500',
    parlayPassesUsed: 2
  };
}

describe('veinMasterPersistence pure helpers', () => {
  it('preserves customized classic looks and round-trips portrait options', () => {
    const legacy = normalizeVeinMasterSave({ lookCustomized: true, look: { hairStyle: 'bob' } });
    assert.equal(legacy.look.portrait, 'classic');
    assert.equal(legacy.look.hairStyle, 'bob');
    assert.equal(normalizeVeinMasterSave({ look: {} }).look.portrait, 'illustrated');
    const next = { ...legacy, look: { ...legacy.look, portrait: 'illustrated', mantle: '#008f84', halo: 'star' } };
    assert.deepEqual(normalizeVeinMasterSave(JSON.parse(JSON.stringify(next))).look, next.look);
  });

  it('normalizes dirty fields and prunes dangling/mismatched equipped slots', () => {
    const validCrown = makeRelic('ok_crown', '之冠', { level: 99, locked: true });
    const validBelt = makeRelic('ok_belt', '之带', { level: -3 });
    const res = normalizeVeinMasterSave({
      pity: 120,
      totalPulls: -5,
      relicDust: 8.9,
      showOnHome: 'bad',
      bag: [
        validCrown,
        validCrown, // duplicate ID ignored
        validBelt,
        { id: 'bad_slot', prefix: '神圣的', setName: '辉耀', slot: '不存在', level: 1, affixes: [] }
      ],
      equipped: {
        之冠: 'ok_crown',
        之衣: 'missing_id',
        之鞋: 'ok_belt' // wrong slot
      },
      radianceSec: -10,
      parlayPassKey: 123,
      parlayPassesUsed: 2.7
    });

    assert.equal(res.pity, 29);
    assert.equal(res.totalPulls, 0);
    assert.equal(res.relicDust, 8);
    assert.equal(res.showOnHome, true);
    assert.equal(res.bag.length, 2);
    assert.equal(res.bag[0].level, 6);
    assert.equal(res.bag[0].locked, true);
    assert.equal(res.bag[1].level, 1);
    assert.deepEqual(res.equipped, { 之冠: 'ok_crown' });
    assert.equal(res.radianceSec, 0);
    assert.equal(res.parlayPassKey, '');
    assert.equal(res.parlayPassesUsed, 2);
  });

  it('clamps homeScale to [0.3, 3.0] and backfills relicDustEarned >= relicDust + relicDustSpent', () => {
    const low = normalizeVeinMasterSave({ homeScale: 0.05, relicDust: 12, relicDustSpent: 5 });
    assert.equal(low.homeScale, 0.3);
    assert.equal(low.relicDustEarned, 17);
    assert.equal(low.relicDustSpent, 5);

    const high = normalizeVeinMasterSave({ homeScale: 9.5, relicDust: 10, relicDustEarned: 40, relicDustSpent: 8 });
    assert.equal(high.homeScale, 3);
    assert.equal(high.relicDustEarned, 40);
    assert.equal(high.relicDustSpent, 8);

    const def = normalizeVeinMasterSave({ homeScale: 'not-a-number' });
    assert.equal(def.homeScale, 1);
  });

  it('cloud save JSON round-trip preserves relics, equipped slots, stats, resonance, pity, dust, and look', () => {
    const original = makeFullSetSave();
    const wire = JSON.stringify({ veinMaster: original });
    const parsed = JSON.parse(wire);
    const restored = normalizeVeinMasterSave(parsed.veinMaster);

    assert.deepEqual(restored, original);
    const totals = computeStatTotalsFromSave(restored);
    assert.equal(totals.speed, 250);
    assert.equal(totals.gold, 300);
    assert.equal(totals.luck, 350);
    assert.equal(totals.crit, 50);

    const res = computeResonanceFromSave(restored);
    assert.equal(res.setName, '辉耀');
    assert.equal(res.minLevel, 6);
    assert.equal(res.allMaxLevel, true);
    assert.equal(res.prefixMaxCount, 3);
    assert.equal(res.topPrefix, '神圣的');
    assert.equal(res.incomeFactorialMult, 1000); // 3 matching prefixes => ×1,000
  });

  it('computes exact prefix mastery multipliers for 1..5 matching prefixes at Lv.6', () => {
    const cases: Array<[number, number]> = [
      [1, 1],
      [2, 10],
      [3, 1000],
      [4, 1_000_000],
      [5, 1_000_000_000_000]
    ];
    for (const [matchCount, expected] of cases) {
      const s = makeFullSetSave();
      const distinctPrefixes = ['神圣的', '无暇的', '永恒的', '美好的', '崇高的'] as const;
      s.bag.forEach((rel, i) => {
        rel.level = 6;
        rel.prefix = i < matchCount ? '神圣的' : distinctPrefixes[i];
      });
      const r = computeResonanceFromSave(s);
      assert.equal(r.allMaxLevel, true);
      assert.equal(r.prefixMaxCount, matchCount);
      assert.equal(r.incomeFactorialMult, expected, `matchCount=${matchCount}`);
    }
  });

  it('main save always wins over legacy localStorage data', () => {
    const main = createDefaultVeinMasterSave();
    main.relicDust = 77;
    const legacy = makeFullSetSave();
    const loaded = resolveVeinMasterLoad({
      uid: 'uid_alice',
      mainSaveVeinMaster: main,
      legacyRaw: JSON.stringify(legacy),
      migratedUid: null
    });

    assert.equal(loaded.source, 'main');
    assert.equal(loaded.claimMigratedUid, null);
    assert.equal(loaded.data.relicDust, 77);
    assert.equal(loaded.data.bag.length, 0);
  });

  it('legacy migration runs once and binds strictly to the first UID', () => {
    const legacy = makeFullSetSave();
    const legacyRaw = JSON.stringify(legacy);

    // First account (Alice) claims legacy data
    const alice = resolveVeinMasterLoad({
      uid: 'uid_alice',
      mainSaveVeinMaster: null,
      legacyRaw,
      migratedUid: null
    });
    assert.equal(alice.source, 'legacy_migrated');
    assert.equal(alice.claimMigratedUid, 'uid_alice');
    assert.equal(alice.data.bag.length, 5);
    assert.equal(alice.data.relicDust, 19);

    // Second account (Bob) on the same browser MUST NOT inherit Alice's legacy data
    const bob = resolveVeinMasterLoad({
      uid: 'uid_bob',
      mainSaveVeinMaster: null,
      legacyRaw,
      migratedUid: 'uid_alice'
    });
    assert.equal(bob.source, 'default');
    assert.equal(bob.claimMigratedUid, null);
    assert.equal(bob.data.bag.length, 0);
    assert.equal(bob.data.relicDust, 0);

    // Alice re-entering with empty cloud before save still matches her own migratedUid
    const aliceRetry = resolveVeinMasterLoad({
      uid: 'uid_alice',
      mainSaveVeinMaster: null,
      legacyRaw,
      migratedUid: 'uid_alice'
    });
    assert.equal(aliceRetry.source, 'legacy_migrated');
    assert.equal(aliceRetry.claimMigratedUid, 'uid_alice');
  });

  it('skips legacy migration when starting a brand-new save and tolerates corrupt JSON', () => {
    const legacyRaw = JSON.stringify(makeFullSetSave());
    const freshNew = resolveVeinMasterLoad({
      uid: 'uid_new',
      mainSaveVeinMaster: null,
      legacyRaw,
      migratedUid: null,
      skipLegacyMigration: true
    });
    assert.equal(freshNew.source, 'default');
    assert.equal(freshNew.data.bag.length, 0);

    const corrupt = resolveVeinMasterLoad({
      uid: 'uid_corrupt',
      mainSaveVeinMaster: null,
      legacyRaw: '{broken json',
      migratedUid: null
    });
    assert.equal(corrupt.source, 'default');
    assert.equal(corrupt.claimMigratedUid, null);
  });

  it('guards writes during pull, blocked, logout, or mismatched UID states', () => {
    const ok = {
      isHydrated: true,
      hydratedUid: 'u1',
      currentUid: 'u1',
      pulling: false,
      saveBlocked: false,
      hasState: true
    };
    assert.equal(canPersistVeinMaster(ok), true);
    assert.equal(canPersistVeinMaster({ ...ok, pulling: true }), false);
    assert.equal(canPersistVeinMaster({ ...ok, saveBlocked: true }), false);
    assert.equal(canPersistVeinMaster({ ...ok, isHydrated: false }), false);
    assert.equal(canPersistVeinMaster({ ...ok, currentUid: null }), false);
    assert.equal(canPersistVeinMaster({ ...ok, currentUid: 'u2' }), false);
    assert.equal(canPersistVeinMaster({ ...ok, hasState: false }), false);
  });
});

describe('veinMasterSystem end-to-end persistence simulation', () => {
  function setupFakeBrowser() {
    const store = new Map<string, string>();
    const savedSnapshots: Array<unknown> = [];
    let derivedCount = 0;

    const fakeStorage = {
      getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
      setItem: (k: string, v: string) => {
        store.set(k, String(v));
      },
      removeItem: (k: string) => {
        store.delete(k);
      }
    };

    const fakeWindow: Record<string, any> = {
      cloudUser: null,
      saveBlocked: false,
      _as: { pulling: false },
      state: { veinMaster: null, wild: { invites: 20 } },
      calcDerived: () => {
        derivedCount += 1;
        return { ok: true };
      },
      render: () => {},
      renderEquip: () => {},
      saveGame: () => {
        savedSnapshots.push(JSON.parse(JSON.stringify(fakeWindow.state.veinMaster)));
      },
      wildState: () => fakeWindow.state.wild
    };

    (globalThis as any).window = fakeWindow;
    (globalThis as any).localStorage = fakeStorage;
    resetVeinMasterForLogout({ skipRecalc: true });

    return {
      store,
      fakeWindow,
      savedSnapshots,
      getDerivedCount: () => derivedCount
    };
  }

  it('migrates legacy once to Account A, saves gacha/equip/unequip inside state.veinMaster, and isolates Account B', () => {
    const env = setupFakeBrowser();
    const legacy = makeFullSetSave();
    env.store.set(LEGACY_VEIN_MASTER_STORAGE_KEY, JSON.stringify(legacy));

    // Account A logs in with empty state.veinMaster -> legacy migrates once
    env.fakeWindow.cloudUser = { id: 'alice' };
    syncVeinMasterFromState({ fromEngine: true });

    assert.equal(env.store.get(VEIN_MASTER_MIGRATED_UID_KEY), 'alice');
    assert.equal(getVeinMasterState().bag.length, 5);
    assert.equal(getRelicResonance().setName, '辉耀');
    assert.equal(getRelicResonance().incomeFactorialMult, 1000);
    assert.equal(env.savedSnapshots.length, 1);

    // Unequip + re-equip triggers state.veinMaster update + saveGame(false) + stat recalc
    const speedBefore = getRelicStatTotals().speed;
    assert.equal(unequipRelicSlot('之冠'), true);
    assert.equal(getRelicStatTotals().speed, speedBefore - 50);
    assert.equal(getRelicResonance().setName, null);
    assert.equal(equipRelic('r_crown'), true);
    assert.equal(getRelicStatTotals().speed, speedBefore);
    assert.equal(getRelicResonance().setName, '辉耀');

    // Gacha pull updates state.veinMaster BEFORE saveGame(false) is invoked
    const beforePulls = getVeinMasterState().totalPulls;
    const pullRes = pullGacha(10);
    assert.equal(pullRes.ok, true);
    const lastSaved = env.savedSnapshots[env.savedSnapshots.length - 1] as VeinMasterSave;
    assert.equal(lastSaved.totalPulls, beforePulls + 10);
    assert.deepEqual(lastSaved, cloneVeinMasterSave(getVeinMasterState()));

    // Simulate cloud refresh for Account A
    const cloudBlob = JSON.parse(JSON.stringify(env.fakeWindow.state));
    resetVeinMasterForLogout({ skipRecalc: true });
    assert.equal(getVeinMasterState().bag.length, 0);
    env.fakeWindow.state = cloudBlob;
    env.fakeWindow.cloudUser = { id: 'alice' };
    syncVeinMasterFromState({ fromEngine: true });
    assert.equal(getVeinMasterState().totalPulls, beforePulls + 10);
    assert.equal(getRelicResonance().setName, '辉耀');

    // Account switch to Account B: zero bleed & does NOT inherit Alice's legacy data
    resetVeinMasterForLogout({ skipRecalc: true });
    env.fakeWindow.cloudUser = { id: 'bob' };
    env.fakeWindow.state = { veinMaster: null, wild: { invites: 0 } };
    syncVeinMasterFromState({ fromEngine: true });

    assert.equal(getVeinMasterState().bag.length, 0);
    assert.equal(getVeinMasterState().totalPulls, 0);
    assert.equal(getVeinMasterState().relicDust, 0);
    assert.equal(getRelicStatTotals().speed, 0);
    assert.equal(getRelicResonance().setName, null);
    for (const slot of RELIC_SLOTS) {
      assert.equal(getVeinMasterState().equipped[slot], undefined);
    }
  });

  it('does not write before cloud pull finishes', () => {
    const env = setupFakeBrowser();
    env.fakeWindow._as.pulling = true;
    env.fakeWindow.cloudUser = { id: 'alice' };
    env.store.set(LEGACY_VEIN_MASTER_STORAGE_KEY, JSON.stringify(makeFullSetSave()));

    // Polled sync while pulling is skipped
    syncVeinMasterFromState();
    assert.equal(env.savedSnapshots.length, 0);
    assert.equal(getVeinMasterState().bag.length, 0);

    // Explicit engine load hydrates immediately but defers save until pulling=false
    syncVeinMasterFromState({ fromEngine: true });
    assert.equal(getVeinMasterState().bag.length, 5);
    assert.equal(env.savedSnapshots.length, 0);

    // Once pulling finishes, next sync flushes the deferred migration save
    env.fakeWindow._as.pulling = false;
    syncVeinMasterFromState();
    assert.equal(env.savedSnapshots.length, 1);
  });
});

describe('public/js/game-core.js static integration checks', () => {
  const corePath = path.resolve(process.cwd(), 'public/js/game-core.js');
  const core = fs.readFileSync(corePath, 'utf8');

  it('requires isolated SAVE_V=22 and uses GAME_VER=\'20\'', () => {
    assert.match(core, /var GAME_VER='20';/);
    assert.match(core, /var SAVE_V=22;/);
  });

  it('declares veinMaster:null in defaultState and guards it in normalizeStateAfterMigration', () => {
    assert.match(core, /veinMaster:null,/);
    assert.match(
      core,
      /if\(s\.veinMaster!==null&&\(typeof s\.veinMaster!=='object'\|\|Array\.isArray\(s\.veinMaster\)\)\)s\.veinMaster=null;/
    );
  });

  it('preserves veinMaster in doKiReset and hooks load/logout paths', () => {
    assert.match(
      core,
      /_n\.veinMaster=_o\.veinMaster\?JSON\.parse\(JSON\.stringify\(_o\.veinMaster\)\):null;/
    );
    const syncMatches = core.match(/__veinMasterSyncFromState/g) || [];
    const resetMatches = core.match(/__veinMasterResetForLogout/g) || [];
    assert.ok(syncMatches.length >= 5, `expected >=5 sync calls, got ${syncMatches.length}`);
    assert.ok(resetMatches.length >= 3, `expected >=3 reset calls, got ${resetMatches.length}`);
  });
});
