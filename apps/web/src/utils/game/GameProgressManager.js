export const GameProgressManager = {
  saveLocalData: (data) => {
    try {
      if (data.coins !== undefined) localStorage.setItem('gameProgress_coins', data.coins);
      if (data.tetris_grid) localStorage.setItem('backpackGrid', JSON.stringify(data.tetris_grid));
      if (data.capsule_storage) localStorage.setItem('gameCapsules', JSON.stringify(data.capsule_storage));
      if (data.tetris_pieces) localStorage.setItem('gameInventory', JSON.stringify(data.tetris_pieces));
      if (data.stitches !== undefined) localStorage.setItem('repairPoints', data.stitches);
      if (data.unlocked_characters) localStorage.setItem('unlockedCharacters', JSON.stringify(data.unlocked_characters));
      if (data.unlocked_weapons) localStorage.setItem('unlockedWeapons', JSON.stringify(data.unlocked_weapons));
      if (data.achievements_completed) localStorage.setItem('gameAchievements', JSON.stringify(data.achievements_completed));

      localStorage.setItem('megaDuckGameState', JSON.stringify(data));
      return true;
    } catch (e) {
      console.error('Failed to save local state:', e?.message || String(e));
      return false;
    }
  },

  loadLocalData: () => {
    try {
      let data = {};
      const localSave = localStorage.getItem('megaDuckGameState');
      if (localSave) {
        data = JSON.parse(localSave);
      }

      const coins = localStorage.getItem('gameProgress_coins');
      if (coins !== null) data.coins = parseInt(coins, 10);
      
      const grid = localStorage.getItem('backpackGrid');
      if (grid) data.tetris_grid = JSON.parse(grid);
      
      const caps = localStorage.getItem('gameCapsules');
      if (caps) data.capsule_storage = JSON.parse(caps);
      
      const inv = localStorage.getItem('gameInventory');
      if (inv) data.tetris_pieces = JSON.parse(inv);
      
      const rp = localStorage.getItem('repairPoints');
      if (rp !== null) data.stitches = parseInt(rp, 10);
      
      const uc = localStorage.getItem('unlockedCharacters');
      if (uc) data.unlocked_characters = JSON.parse(uc);
      
      const uw = localStorage.getItem('unlockedWeapons');
      if (uw) data.unlocked_weapons = JSON.parse(uw);

      const ach = localStorage.getItem('gameAchievements');
      if (ach) data.achievements_completed = JSON.parse(ach);

      return Object.keys(data).length > 0 ? data : null;
    } catch (e) {
      console.warn('Failed to parse local save', e?.message || String(e));
    }
    return null;
  },

  getUpgrades: () => {
    const allUpgrades = [
      { id: 'heal', name: 'Heal 50%', description: 'Restore 50% of your maximum health.', icon: '💖', type: 'healing', stat: '+50% HP' },
      { id: 'max_hp', name: 'Max HP +20', description: 'Increase maximum health by 20.', icon: '❤️', type: 'stat', stat: '+20 HP' },
      { id: 'speed', name: 'Speed +10%', description: 'Increase movement speed by 10%.', icon: '⚡', type: 'stat', stat: '+10% SPD' },
      { id: 'damage', name: 'Damage +15%', description: 'Increase all damage dealt by 15%.', icon: '⚔️', type: 'stat', stat: '+15% ATK' },
      { id: 'crit_chance', name: 'Crit Chance +5%', description: 'Increase critical hit chance by 5%.', icon: '🎯', type: 'stat', stat: '+5% CRIT' },
      { id: 'crit_damage', name: 'Crit Damage +20%', description: 'Increase critical hit damage by 20%.', icon: '💥', type: 'stat', stat: '+20% CRIT DMG' }
    ];
    
    return allUpgrades.sort(() => 0.5 - Math.random()).slice(0, 3);
  },

  applyUpgrade: (player, upgradeId) => {
    if (!player) return;
    switch(upgradeId) {
      case 'heal':
        player.health = Math.min(player.maxHealth, player.health + player.maxHealth * 0.5);
        break;
      case 'max_hp':
        player.maxHealth += 20;
        player.health += 20;
        break;
      case 'speed':
        player.stats.moveSpeed = Math.floor(player.stats.moveSpeed * 1.1);
        break;
      case 'damage':
        player.damageMultiplier = (player.damageMultiplier || 1) + 0.15;
        break;
      case 'crit_chance':
        player.stats.critChance += 0.05;
        break;
      case 'crit_damage':
        player.stats.critMultiplier += 0.20;
        break;
      default:
        break;
    }
  },

  saveEndGameStats: async (stats, globalState) => {
    try {
      localStorage.setItem('lastGameStats', JSON.stringify(stats));
    } catch (e) {
      console.error('Failed to save end game stats:', e);
    }
  }
};