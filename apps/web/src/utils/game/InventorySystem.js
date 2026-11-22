export const createInitialGrid = () => {
  // Max 5x5 grid. Default starting unlocked area is top-left 3x4.
  const grid = Array(5).fill(null).map(() => Array(5).fill('LOCKED_EXPANSION'));
  
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      grid[r][c] = null;
    }
  }
  
  return grid;
};

export const canPlacePiece = (grid, shape, startX, startY, ignorePieceId = null, brokenCells = []) => {
  const shapeH = shape.length;
  const shapeW = shape[0].length;
  
  for (let y = 0; y < shapeH; y++) {
    for (let x = 0; x < shapeW; x++) {
      if (shape[y][x]) {
        const targetX = startX + x;
        const targetY = startY + y;
        
        // Check bounds only for solid blocks of the shape
        if (targetX < 0 || targetY < 0 || targetX >= grid[0].length || targetY >= grid.length) {
          return false;
        }
        
        const targetCell = grid[targetY][targetX];
        
        // Check if cell is broken
        if (brokenCells.includes(`${targetX},${targetY}`)) return false;
        
        if (targetCell === 'LOCKED_EXPANSION' || targetCell === 'BLOCKED') return false;
        if (targetCell !== null && targetCell !== ignorePieceId) return false;
      }
    }
  }
  
  return true;
};

export const placePieceInGrid = (grid, piece, startX, startY) => {
  const newGrid = JSON.parse(JSON.stringify(grid));
  const shape = piece.shape;
  
  for (let y = 0; y < shape.length; y++) {
    for (let x = 0; x < shape[0].length; x++) {
      if (shape[y][x]) {
        newGrid[startY + y][startX + x] = piece.id;
      }
    }
  }
  return newGrid;
};

export const removePieceFromGrid = (grid, pieceId) => {
  const newGrid = JSON.parse(JSON.stringify(grid));
  for (let y = 0; y < newGrid.length; y++) {
    for (let x = 0; x < newGrid[0].length; x++) {
      if (newGrid[y][x] === pieceId) {
        newGrid[y][x] = null;
      }
    }
  }
  return newGrid;
};

export const calculateSellValue = (rarity, size = 4) => {
  const base = {
    'Common': 50,
    'Uncommon': 120,
    'Rare': 300,
    'Unique': 800,
    'Special': 2000,
    'Legendary': 5000
  }[rarity] || 10;
  
  return Math.floor(base * (size / 4)); 
};

export const calculateBackpackExpansionCost = (purchasedExpansions = 0) => {
  // Base price for the 1st expansion cell is 750
  // Applies a 20% increase (1.20 multiplier) for each additional cell
  return Math.floor(750 * Math.pow(1.20, purchasedExpansions));
};

// Task 3: Centralized boost calculation with 70% reduction applied
export const calculateActiveBoosts = (pieces) => {
  let totals = { health: 0, damage: 0, speed: 0, defense: 0 };
  const placedPieces = pieces?.filter(p => p.gridX !== undefined) || [];
  
  placedPieces.forEach(piece => {
    piece.properties?.forEach(prop => {
      const val = prop.value;
      const name = String(prop.name).toLowerCase();
      if (name.includes('health') || name.includes('hp')) totals.health += val;
      if (name.includes('damage') || name.includes('attack') || name.includes('str')) totals.damage += val;
      if (name.includes('speed') || name.includes('spd')) totals.speed += val;
      if (name.includes('defense') || name.includes('armor')) totals.defense += val;
    });
  });

  // Apply 70% reduction (multiply by 0.3) to all active boosts
  return {
    health: Math.floor(totals.health * 0.3),
    damage: Math.floor(totals.damage * 0.3),
    speed: Math.floor(totals.speed * 0.3),
    defense: Math.floor(totals.defense * 0.3)
  };
};

export const RARITY_COLORS = {
  Common: 'bg-slate-400 border-slate-500 text-slate-900',
  Uncommon: 'bg-green-400 border-green-500 text-green-900',
  Rare: 'bg-blue-400 border-blue-500 text-blue-900',
  Unique: 'bg-purple-400 border-purple-500 text-purple-900',
  Special: 'bg-yellow-400 border-yellow-500 text-yellow-900',
  Legendary: 'bg-orange-500 border-red-500 text-orange-950'
};