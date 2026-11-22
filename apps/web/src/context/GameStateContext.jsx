import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { toast } from 'sonner';
import pb from '@/lib/pocketbaseClient';
import { createInitialGrid } from '@/utils/game/InventorySystem';
import { GameProgressManager } from '@/utils/game/GameProgressManager';
import { getOrientation, setOrientation as setGlobalOrientation, subscribeToOrientationChange } from '@/utils/game/OrientationManager';
import { inventoryService } from '@/services/inventoryService';

const GameStateContext = createContext(null);

const generateInitialBrokenCells = () => {
  const cells = [];
  while(cells.length < 3) {
    const x = Math.floor(Math.random() * 4);
    const y = Math.floor(Math.random() * 3);
    const key = `${String(x)},${String(y)}`;
    if(!cells.includes(key)) cells.push(key);
  }
  return cells;
};

const INITIAL_ACHIEVEMENTS = [
  { id: 'defeat_stage_1', name: 'Defeat Stage 1', description: 'Defeat the Stage 1 boss', icon: '🏆', completed: false },
  { id: 'defeat_stage_2', name: 'Defeat Stage 2', description: 'Defeat the Stage 2 boss', icon: '🏆', completed: false },
  { id: 'defeat_stage_3', name: 'Defeat Stage 3', description: 'Defeat the Stage 3 boss', icon: '🏆', completed: false }
];

const ACHIEVEMENT_UNLOCKS = {
  defeat_stage_1: { characters: ['pharmacist', 'pharmacist_f'], weapons: ['book', 'tube'] },
  defeat_stage_2: { characters: ['mouse', 'serpent'], weapons: ['darts', 'shotgun'] },
  defeat_stage_3: { characters: ['dragon', 'legend'], weapons: ['plasma'] }
};

const DEFAULT_STATE = {
  selected_character: 'duck',
  equipped_weapon: 'flask',
  coins: 0,
  total_playtime: 0,
  times_played: 0,
  defeated_monsters: 0,
  defeated_monsters_stats: {},
  unlocked_characters: ['duck'],
  unlocked_weapons: ['flask'],
  unlocked_powerups: [],
  redeemed_codes: [],
  character_levels: { duck: 1 },
  weapon_levels: { flask: 1 },
  tetris_grid: createInitialGrid(),
  tetris_pieces: [],
  capsule_storage: Array(8).fill(null),
  stitches: 0, 
  broken_cells: generateInitialBrokenCells(),
  player_level: 1,
  player_exp: 0,
  current_stage: 1,
  active_stage: 1,
  current_wave: 1,
  achievements_completed: INITIAL_ACHIEVEMENTS,
  weapons_config: {},
  characters_config: {},
  monsters_config: {},
  powerups_config: {},
  capsules_config: {},
  capsule_counters: { common: 0, uncommon: 0, rare: 0, unique: 0, special: 0, legendary: 0, total: 0 },
  base_configs: { weapons: {}, characters: {}, monsters: {}, capsules: {} },
  button_clicks_count: 0,
  mega_duck_opens_count: 0,
  system_override_opens_count: 0
};

let cachedGameState = null;
let cachedRecordId = null;

const getInitialState = () => {
  if (cachedGameState) return cachedGameState;
  const localData = GameProgressManager.loadLocalData();
  if (localData) {
    const combined = { ...DEFAULT_STATE, ...localData };
    if (!combined.achievements_completed || combined.achievements_completed.length === 0) {
      combined.achievements_completed = INITIAL_ACHIEVEMENTS;
    }
    if (!combined.capsule_counters) {
      combined.capsule_counters = DEFAULT_STATE.capsule_counters;
    }
    if (combined.button_clicks_count === undefined) combined.button_clicks_count = 0;
    if (combined.mega_duck_opens_count === undefined) combined.mega_duck_opens_count = 0;
    if (combined.system_override_opens_count === undefined) combined.system_override_opens_count = 0;
    
    cachedGameState = combined;
    return combined;
  }
  return DEFAULT_STATE;
};

export const GameStateProvider = ({ children }) => {
  const [gameState, setGameState] = useState(getInitialState);
  const [isLoading, setIsLoading] = useState(!cachedGameState);
  const [progressRecordId, setProgressRecordId] = useState(cachedRecordId);
  const [orientation, setOrientationState] = useState(getOrientation());
  const [activeGameSession, setActiveGameSession] = useState(null);

  // Sync unlocks if external achievements impact game logic
  useEffect(() => {
    const handleAchievementUnlocked = (e) => {
      if (e.detail && e.detail.id) {
        // If an achievement relates to the game context, it syncs here automatically.
        // E.g. game completion logic.
        unlockAchievement(e.detail.id);
      }
    };
    window.addEventListener('achievementUnlocked', handleAchievementUnlocked);
    return () => window.removeEventListener('achievementUnlocked', handleAchievementUnlocked);
  }, []);

  useEffect(() => {
    const handleUnload = () => {
      saveGameState(cachedGameState || gameState);
    };
    window.addEventListener('beforeunload', handleUnload);
    window.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        handleUnload();
      }
    });
    return () => {
      window.removeEventListener('beforeunload', handleUnload);
      window.removeEventListener('visibilitychange', handleUnload);
    };
  }, [gameState]);

  useEffect(() => {
    return subscribeToOrientationChange(setOrientationState);
  }, []);

  const setGameOrientation = useCallback((mode) => {
    setGlobalOrientation(mode);
  }, []);

  const loadData = useCallback(async () => {
    let loadedState = { ...getInitialState() };

    if (pb.authStore.isValid) {
      try {
        const records = await pb.collection('game_progress').getFullList({
          filter: `userId = "${pb.authStore.model.id}"`,
          $autoCancel: false
        });

        if (records.length > 0) {
          loadedState = { ...loadedState, ...records[0] };
          cachedRecordId = records[0].id;
          setProgressRecordId(cachedRecordId);
        } else {
          const newRecord = await pb.collection('game_progress').create({
            userId: pb.authStore.model.id,
            ...loadedState
          }, { $autoCancel: false });
          cachedRecordId = newRecord.id;
          setProgressRecordId(cachedRecordId);
        }
      } catch (error) {
        console.error('Failed to load game data from PB:', error?.message || String(error));
      }
    }

    loadedState.base_configs = {
      weapons: { ...(loadedState.weapons_config || {}) },
      characters: { ...(loadedState.characters_config || {}) },
      monsters: { ...(loadedState.monsters_config || {}) },
      capsules: { ...(loadedState.capsules_config || {}) }
    };

    try {
      const overrides = JSON.parse(localStorage.getItem('balanceEditorData'));
      if (overrides) {
        if (overrides.weapons) {
          loadedState.weapons_config = { ...loadedState.weapons_config };
          Object.keys(overrides.weapons).forEach(k => {
            loadedState.weapons_config[k] = { ...(loadedState.weapons_config[k] || {}), ...overrides.weapons[k] };
          });
        }
        if (overrides.characters) {
          loadedState.characters_config = { ...loadedState.characters_config };
          Object.keys(overrides.characters).forEach(k => {
            loadedState.characters_config[k] = { ...(loadedState.characters_config[k] || {}), ...overrides.characters[k] };
          });
        }
        if (overrides.monsters) {
          loadedState.monsters_config = { ...loadedState.monsters_config };
          Object.keys(overrides.monsters).forEach(k => {
            loadedState.monsters_config[k] = { ...(loadedState.monsters_config[k] || {}), ...overrides.monsters[k] };
          });
        }
        if (overrides.capsules) {
          loadedState.capsules_config = { ...loadedState.capsules_config };
          Object.keys(overrides.capsules).forEach(k => {
            loadedState.capsules_config[k] = { ...(loadedState.capsules_config[k] || {}), ...overrides.capsules[k] };
          });
        }
      }
    } catch (e) {
      console.error("Failed to apply local balance overrides", e);
    }

    if (!loadedState.tetris_grid || !loadedState.tetris_grid.length) loadedState.tetris_grid = createInitialGrid();
    if (!loadedState.tetris_pieces) loadedState.tetris_pieces = [];
    if (!loadedState.capsule_storage || loadedState.capsule_storage.length < 8) {
      const oldStorage = loadedState.capsule_storage || [];
      loadedState.capsule_storage = [...oldStorage, ...Array(8 - oldStorage.length).fill(null)];
    }
    if (loadedState.stitches === undefined) loadedState.stitches = 0;
    if (!loadedState.broken_cells || loadedState.broken_cells.length === 0) {
      loadedState.broken_cells = generateInitialBrokenCells();
    }
    if (!loadedState.redeemed_codes) loadedState.redeemed_codes = [];
    if (!loadedState.player_level) loadedState.player_level = 1;
    if (!loadedState.player_exp) loadedState.player_exp = 0;
    if (!loadedState.current_stage) loadedState.current_stage = 1;
    if (!loadedState.active_stage) loadedState.active_stage = 1;
    if (!loadedState.current_wave) loadedState.current_wave = 1;
    if (!loadedState.achievements_completed || loadedState.achievements_completed.length === 0) {
      loadedState.achievements_completed = INITIAL_ACHIEVEMENTS;
    }
    if (!loadedState.capsule_counters) {
      loadedState.capsule_counters = DEFAULT_STATE.capsule_counters;
    }
    if (loadedState.button_clicks_count === undefined) loadedState.button_clicks_count = 0;
    if (loadedState.mega_duck_opens_count === undefined) loadedState.mega_duck_opens_count = 0;
    if (loadedState.system_override_opens_count === undefined) loadedState.system_override_opens_count = 0;

    cachedGameState = loadedState;
    setGameState(loadedState);
    saveGameState(loadedState);
    setIsLoading(false);
  }, []);

  const saveGameState = useCallback((stateData) => {
    GameProgressManager.saveLocalData(stateData);
  }, []);

  const forceSaveToDatabase = useCallback(async () => {
    if (pb.authStore.isValid && progressRecordId && cachedGameState) {
      try {
        await pb.collection('game_progress').update(progressRecordId, cachedGameState, { $autoCancel: false });
      } catch (error) {
        console.error('Manual save failed:', error);
      }
    }
  }, [progressRecordId]);

  const saveGameProgress = useCallback(async (showToast = false) => {
    saveGameState(cachedGameState || gameState);
    await forceSaveToDatabase();
    if (showToast) {
      toast.success('Game Progress Saved Successfully! 💾');
    }
  }, [forceSaveToDatabase, gameState, saveGameState]);

  useEffect(() => {
    loadData();
    const interval = setInterval(() => {
      setGameState(prev => {
        const newState = { ...prev, total_playtime: prev.total_playtime + 1 };
        cachedGameState = newState;
        saveGameState(newState);
        return newState;
      });
    }, 60000);
    return () => clearInterval(interval);
  }, [loadData, saveGameState]);

  const saveProgress = useCallback(async (updates) => {
    let finalState;
    let appliedUpdates;
    setGameState(prev => {
      appliedUpdates = typeof updates === 'function' ? updates(prev) : updates;
      finalState = { ...prev, ...appliedUpdates };
      cachedGameState = finalState;
      saveGameState(finalState);
      return finalState;
    });
    
    if (pb.authStore.isValid && progressRecordId && finalState) {
      try {
        await pb.collection('game_progress').update(progressRecordId, appliedUpdates, { $autoCancel: false });
      } catch (error) {
        console.error('Failed to save progress to PB:', error?.message || String(error));
      }
    }
  }, [progressRecordId, saveGameState]);

  const resetGameProgress = useCallback(async () => {
    const resetState = {
      ...DEFAULT_STATE,
      tetris_grid: createInitialGrid(),
      tetris_pieces: [],
      capsule_storage: Array(24).fill(null),
      broken_cells: generateInitialBrokenCells(),
      coins: 300,
      stitches: 0,
      unlocked_characters: ['duck'],
      unlocked_weapons: ['flask'],
      selected_character: 'duck',
      equipped_weapon: 'flask',
      current_stage: 1,
      current_wave: 1,
      redeemed_codes: [],
      character_levels: { duck: 1 },
      weapon_levels: { flask: 1 },
      capsule_counters: { common: 0, uncommon: 0, rare: 0, unique: 0, special: 0, legendary: 0, total: 0 },
      button_clicks_count: 0,
      mega_duck_opens_count: 0,
      system_override_opens_count: 0
    };
    
    setGameState(resetState);
    cachedGameState = resetState;
    saveGameState(resetState);
    
    if (pb.authStore.isValid && progressRecordId) {
      try {
        await pb.collection('game_progress').update(progressRecordId, resetState, { $autoCancel: false });
      } catch (error) {
        console.error('Failed to reset progress in PB:', error);
      }
    }
    
    toast.success('Game progress has been reset!');
    setTimeout(() => window.location.reload(), 1000);
  }, [progressRecordId, saveGameState]);

  const unlockAchievement = useCallback(async (achievementId) => {
    const currentAchievements = gameState.achievements_completed || INITIAL_ACHIEVEMENTS;
    const targetIndex = currentAchievements.findIndex(a => a.id === achievementId);
    
    if (targetIndex !== -1 && !currentAchievements[targetIndex].completed) {
      const updatedAchievements = [...currentAchievements];
      updatedAchievements[targetIndex].completed = true;
      
      await saveProgress({ achievements_completed: updatedAchievements });
      toast.success(`Achievement Unlocked: ${updatedAchievements[targetIndex].name} 🏆`);
    }
  }, [gameState.achievements_completed, saveProgress]);

  const getUnlockedItemsByAchievement = useCallback((achievementId) => {
    return ACHIEVEMENT_UNLOCKS[achievementId] || { characters: [], weapons: [] };
  }, []);

  const getItemLockAchievement = useCallback((itemName, itemType) => {
    if (itemName === 'duck' || itemName === 'flask') return null; 
    for (const [achId, unlocks] of Object.entries(ACHIEVEMENT_UNLOCKS)) {
      if (itemType === 'character' && unlocks.characters.includes(itemName)) {
        return achId;
      }
      if (itemType === 'weapon' && unlocks.weapons.includes(itemName)) {
        return achId;
      }
    }
    return null;
  }, []);

  const isItemUnlocked = useCallback((itemName, itemType) => {
    const requiredAchievementId = getItemLockAchievement(itemName, itemType);
    if (!requiredAchievementId) return true; 
    
    const achievements = gameState.achievements_completed || INITIAL_ACHIEVEMENTS;
    const ach = achievements.find(a => a.id === requiredAchievementId);
    return ach ? ach.completed : false;
  }, [gameState.achievements_completed, getItemLockAchievement]);

  const buyItem = useCallback(async (type, item, cost) => {
    if (gameState.coins < cost) {
      toast.error('Not enough coins!');
      return false;
    }

    const updates = { coins: gameState.coins - cost };
    
    if (type === 'character') {
      updates.unlocked_characters = [...gameState.unlocked_characters, item.id];
      updates.character_levels = { ...gameState.character_levels, [item.id]: 1 };
      toast.success(`Purchased ${typeof item.name === 'object' ? JSON.stringify(item.name) : String(item.name)}!`);
    } else if (type === 'weapon') {
      updates.unlocked_weapons = [...gameState.unlocked_weapons, item.id];
      updates.weapon_levels = { ...gameState.weapon_levels, [item.id]: 1 };
      toast.success(`Purchased ${typeof item.name === 'object' ? JSON.stringify(item.name) : String(item.name)}!`);
    }

    await saveProgress(updates);
    return true;
  }, [gameState.coins, gameState.unlocked_characters, gameState.character_levels, gameState.unlocked_weapons, gameState.weapon_levels, saveProgress]);

  const buyStitch = useCallback(async () => {
    if (gameState.coins >= 1000) {
      await saveProgress({ 
        coins: gameState.coins - 1000, 
        stitches: gameState.stitches + 1 
      });
      toast.success('Purchased 1 Stitch!');
      return true;
    }
    toast.error('Not enough coins!');
    return false;
  }, [gameState.coins, gameState.stitches, saveProgress]);

  const equipItem = useCallback(async (type, id) => {
    if (type === 'character') {
      await saveProgress({ selected_character: String(id) });
    } else if (type === 'weapon') {
      await saveProgress({ equipped_weapon: String(id) });
    }
  }, [saveProgress]);

  const upgradeWeapon = useCallback(async (weaponId) => {
    const currentLevel = gameState.weapon_levels?.[weaponId] || 1;
    const cost = currentLevel * 150;
    if (gameState.coins >= cost) {
      const newLevels = { ...gameState.weapon_levels, [weaponId]: currentLevel + 1 };
      await saveProgress({
        coins: gameState.coins - cost,
        weapon_levels: newLevels
      });
      toast.success(`Upgraded weapon to level ${currentLevel + 1}!`);
      return true;
    }
    toast.error('Not enough coins to upgrade!');
    return false;
  }, [gameState.coins, gameState.weapon_levels, saveProgress]);

  const upgradeCharacter = useCallback(async (characterId) => {
    const currentLevel = gameState.character_levels?.[characterId] || 1;
    const cost = currentLevel * 100;
    if (gameState.coins >= cost) {
      const newLevels = { ...gameState.character_levels, [characterId]: currentLevel + 1 };
      await saveProgress({
        coins: gameState.coins - cost,
        character_levels: newLevels
      });
      toast.success(`Upgraded character to level ${currentLevel + 1}!`);
      return true;
    }
    toast.error('Not enough coins to upgrade!');
    return false;
  }, [gameState.coins, gameState.character_levels, saveProgress]);

  const redeemCode = useCallback(async (code) => {
    const upperCode = String(code).trim().toUpperCase();
    if (gameState.redeemed_codes.includes(upperCode)) {
      toast.error('Code already redeemed!');
      return false;
    }

    if (upperCode === 'MEMECOIN') {
      await saveProgress({
        coins: gameState.coins + 10000,
        redeemed_codes: [...gameState.redeemed_codes, upperCode]
      });
      toast.success('SYSTEM OVERRIDE: 10,000 Coins Granted!');
      return true;
    }

    toast.error('Invalid code.');
    return false;
  }, [gameState.redeemed_codes, gameState.coins, saveProgress]);

  const markCellAsBroken = useCallback(async (x, y) => {
    const cellKey = `${String(x)},${String(y)}`;
    if (!gameState.broken_cells.includes(cellKey)) {
      const newBrokenCells = [...gameState.broken_cells, cellKey];
      await saveProgress({ broken_cells: newBrokenCells });
    }
  }, [gameState.broken_cells, saveProgress]);

  const repairCell = useCallback(async (x, y) => {
    const cellKey = `${String(x)},${String(y)}`;
    if (!gameState.broken_cells.includes(cellKey)) return false;

    if (gameState.stitches <= 0) {
      toast.error('Not enough stitches to repair!');
      return false;
    }

    const newBrokenCells = gameState.broken_cells.filter(c => c !== cellKey);
    await saveProgress({ 
      broken_cells: newBrokenCells,
      stitches: gameState.stitches - 1
    });
    toast.success('Cell repaired successfully!');
    return true;
  }, [gameState.broken_cells, gameState.stitches, saveProgress]);

  const addExperience = useCallback(async (amount) => {
    let newExp = gameState.player_exp + amount;
    let newLevel = gameState.player_level;
    let maxExp = newLevel * 100;
    
    let leveledUp = false;
    while (newExp >= maxExp) {
      newExp -= maxExp;
      newLevel += 1;
      maxExp = newLevel * 100;
      leveledUp = true;
    }

    await saveProgress({ player_exp: newExp, player_level: newLevel });
    if (leveledUp) {
      toast.success(`Level Up! You are now Level ${String(newLevel)}. +1% to Stats!`);
    }
  }, [gameState.player_exp, gameState.player_level, saveProgress]);

  const trackCapsuleOpen = useCallback(async (rarity) => {
    const key = String(rarity).toLowerCase();
    const currentCounters = gameState.capsule_counters || { common: 0, uncommon: 0, rare: 0, unique: 0, special: 0, legendary: 0, total: 0 };
    
    const newCounters = {
      ...currentCounters,
      [key]: (currentCounters[key] || 0) + 1,
      total: (currentCounters.total || 0) + 1
    };
    
    await saveProgress({ capsule_counters: newCounters });
  }, [gameState.capsule_counters, saveProgress]);

  const value = useMemo(() => ({
    gameState,
    isLoading,
    orientation,
    setGameOrientation,
    saveProgress,
    saveGameState,
    forceSaveToDatabase,
    saveGameProgress,
    resetGameProgress,
    unlockAchievement,
    isItemUnlocked,
    getItemLockAchievement,
    getUnlockedItemsByAchievement,
    buyItem,
    buyStitch,
    equipItem,
    upgradeWeapon,
    upgradeCharacter,
    redeemCode,
    markCellAsBroken,
    repairCell,
    addExperience,
    trackCapsuleOpen,
    activeGameSession,
    setActiveGameSession
  }), [
    gameState, 
    isLoading, 
    orientation,
    setGameOrientation,
    saveProgress,
    saveGameState,
    forceSaveToDatabase,
    saveGameProgress,
    resetGameProgress,
    unlockAchievement,
    isItemUnlocked,
    getItemLockAchievement,
    getUnlockedItemsByAchievement,
    buyItem, 
    buyStitch, 
    equipItem, 
    upgradeWeapon,
    upgradeCharacter,
    redeemCode, 
    markCellAsBroken, 
    repairCell, 
    addExperience,
    trackCapsuleOpen,
    activeGameSession
  ]);

  return (
    <GameStateContext.Provider value={value}>
      {children}
    </GameStateContext.Provider>
  );
};

export const useGameState = () => useContext(GameStateContext);