import { loadSaveData, writeSaveData, clearSaveData } from './storage.js';

/**
 * Central gameplay state store shared across HUD, present hunt,
 * snowball fight, Christmas shopping, inventory, settings, and localStorage.
 */
export function createGameState(totalPresents = 20) {
  const listeners = new Set();

  const makeDefault = () => ({
    coins: 25,
    presentsFound: 0,
    collectedPresentIds: [],
    totalPresents,
    snowballs: 5,
    maxSnowballs: 6,
    snowballHits: 0,
    snowballChallengeGoal: 5,
    snowballChallengeDone: false,
    presentBonusDone: false,
    newYearUnlocked: false,
    activity: 'Regent Street, W1',
    paused: true,
    inSleigh: false,
    isSkating: false,
    inventory: new Set(['coat-burgundy', 'hat-navy', 'scarf-cream']),
    equipped: {
      coat: 'coat-burgundy',
      hat: 'hat-navy',
      scarf: 'scarf-cream',
    },
    settings: {
      sfx: true,
      quality: 'high',
    },
  });

  const state = makeDefault();

  const persist = () => {
    writeSaveData({
      coins: state.coins,
      presentsFound: state.presentsFound,
      collectedPresentIds: state.collectedPresentIds,
      snowballHits: state.snowballHits,
      snowballChallengeDone: state.snowballChallengeDone,
      presentBonusDone: state.presentBonusDone,
      newYearUnlocked: state.newYearUnlocked,
      inventory: [...state.inventory],
      equipped: { ...state.equipped },
      settings: { ...state.settings },
    });
  };

  const emit = () => {
    for (const cb of listeners) {
      cb(state);
    }
  };

  return {
    state,
    subscribe(cb) {
      listeners.add(cb);
      cb(state);
      return () => listeners.delete(cb);
    },
    hasSave() {
      return Boolean(loadSaveData());
    },
    loadFromStorage() {
      const saved = loadSaveData();
      if (!saved) return false;
      state.coins = typeof saved.coins === 'number' ? saved.coins : 25;
      state.collectedPresentIds = Array.isArray(saved.collectedPresentIds) ? saved.collectedPresentIds : [];
      state.presentsFound = state.collectedPresentIds.length;
      state.snowballHits = typeof saved.snowballHits === 'number' ? saved.snowballHits : 0;
      state.snowballChallengeDone = Boolean(saved.snowballChallengeDone);
      state.presentBonusDone = Boolean(saved.presentBonusDone);
      state.newYearUnlocked = Boolean(saved.newYearUnlocked || state.presentsFound >= state.totalPresents);
      if (Array.isArray(saved.inventory)) {
        state.inventory = new Set(saved.inventory);
      }
      if (saved.equipped) {
        state.equipped = { ...state.equipped, ...saved.equipped };
      }
      if (saved.settings) {
        state.settings = { ...state.settings, ...saved.settings };
      }
      emit();
      return true;
    },
    resetAll() {
      clearSaveData();
      const fresh = makeDefault();
      Object.assign(state, fresh);
      state.paused = false;
      emit();
    },
    updateSetting(key, val) {
      state.settings[key] = val;
      persist();
      emit();
    },
    addCoins(amount) {
      state.coins += amount;
      persist();
      emit();
    },
    spendCoins(amount) {
      if (state.coins < amount) return false;
      state.coins -= amount;
      persist();
      emit();
      return true;
    },
    collectPresent(presentId) {
      if (typeof presentId === 'number' && !state.collectedPresentIds.includes(presentId)) {
        state.collectedPresentIds.push(presentId);
      }
      state.presentsFound = Math.max(state.presentsFound + 1, state.collectedPresentIds.length);
      state.coins += 10;
      let bonus = false;
      if (state.presentsFound >= state.totalPresents && !state.presentBonusDone) {
        state.presentBonusDone = true;
        state.newYearUnlocked = true;
        state.coins += 50;
        bonus = true;
      }
      persist();
      emit();
      return bonus;
    },
    useSnowball() {
      if (state.snowballs <= 0) return false;
      state.snowballs -= 1;
      emit();
      return true;
    },
    scoopSnowballs(amount = 3) {
      const next = Math.min(state.maxSnowballs, state.snowballs + amount);
      const added = next - state.snowballs;
      state.snowballs = next;
      emit();
      return added;
    },
    recordSnowballHit() {
      state.snowballHits += 1;
      state.coins += 5;
      let challengeComplete = false;
      if (
        state.snowballHits >= state.snowballChallengeGoal &&
        !state.snowballChallengeDone
      ) {
        state.snowballChallengeDone = true;
        state.coins += 25;
        challengeComplete = true;
      }
      emit();
      return challengeComplete;
    },
    addItem(itemId) {
      state.inventory.add(itemId);
      emit();
    },
    equip(slot, itemId) {
      if (!slot || !state.inventory.has(itemId)) return false;
      state.equipped[slot] = itemId;
      emit();
      return true;
    },
    setActivity(label) {
      if (state.activity !== label) {
        state.activity = label;
        emit();
      }
    },
    setPaused(paused) {
      state.paused = paused;
      emit();
    },
    setSleigh(inSleigh) {
      state.inSleigh = inSleigh;
      emit();
    },
    setSkating(isSkating) {
      if (state.isSkating !== isSkating) {
        state.isSkating = isSkating;
        emit();
      }
    },
  };
}
