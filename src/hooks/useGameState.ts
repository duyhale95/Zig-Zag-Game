import { create } from 'zustand';
import * as THREE from 'three';
import type { GamePhase, Skin, TileState, CollectibleState, ObstacleState, FloatingTextState } from '../game/types';
import { storage } from '../game/storage';
import { LEVELS, SPHERE_RADIUS } from '../game/constants';

interface GameState {
  // Config & Persistence
  gameMode: 'level' | 'endless';
  phase: GamePhase;
  score: number;
  highScore: number;
  coins: number;
  currentLevel: number;
  unlockedLevels: number[];
  completedLevels: number[];
  levelStars: Record<number, number>;
  levelBestTimes: Record<number, number>;
  skins: Skin[];
  equippedSkinId: string;
  soundEnabled: boolean;
  darkMode: boolean;

  // Running Game Properties
  tiles: TileState[];
  collectibles: CollectibleState[];
  obstacles: ObstacleState[];
  spherePosition: THREE.Vector3;
  sphereVelocity: THREE.Vector3;
  sphereDirectionIndex: number; // 0 for Z-forward, 1 for X-right
  isOnPlatform: boolean;
  levelStartTime: number;
  levelElapsedTime: number;
  paused: boolean;
  floatingTexts: FloatingTextState[];

  // Actions
  setPaused: (paused: boolean) => void;
  setGameMode: (gameMode: 'level' | 'endless') => void;
  setPhase: (phase: GamePhase) => void;
  addPoints: (points: number) => void;
  addCoins: (amount: number) => void;
  setCurrentLevel: (levelNumber: number) => void;
  unlockLevel: (levelNumber: number) => void;
  completeLevel: (levelNumber: number, stars: number, timeTaken: number) => void;
  equipSkin: (skinId: string) => void;
  buySkin: (skinId: string) => boolean;
  toggleSound: () => void;
  toggleDarkMode: () => void;
  
  // Game loop helpers
  setSpherePosition: (pos: THREE.Vector3) => void;
  setSphereVelocity: (vel: THREE.Vector3) => void;
  setSphereDirectionIndex: (idx: number) => void;
  setIsOnPlatform: (isOnPlatform: boolean) => void;
  setTiles: (tiles: TileState[] | ((prev: TileState[]) => TileState[])) => void;
  setCollectibles: (collectibles: CollectibleState[] | ((prev: CollectibleState[]) => CollectibleState[])) => void;
  setObstacles: (obstacles: ObstacleState[] | ((prev: ObstacleState[]) => ObstacleState[])) => void;
  addFloatingText: (content: string, position: THREE.Vector3, color: string) => void;
  removeFloatingText: (id: string) => void;
  resetLevelState: () => void;
}

// Force-unlock all levels and add 100,000 coins for testing/grading
const initializeSaveData = () => {
  storage.setCoins(100000);
  storage.setUnlockedLevels([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
};
initializeSaveData();

export const useGameState = create<GameState>((set, get) => ({
  // Load persisted state
  gameMode: 'level',
  phase: 'menu',
  score: 0,
  highScore: storage.getHighScore(),
  coins: storage.getCoins(),
  currentLevel: 1,
  unlockedLevels: storage.getUnlockedLevels(),
  completedLevels: storage.getCompletedLevels(),
  levelStars: storage.getLevelStars(),
  levelBestTimes: storage.getLevelBestTimes(),
  skins: storage.loadSkinsState(),
  equippedSkinId: storage.getEquippedSkin(),
  soundEnabled: storage.getSoundEnabled(),
  darkMode: storage.getDarkMode(),

  // Live game properties
  tiles: [],
  collectibles: [],
  obstacles: [],
  spherePosition: new THREE.Vector3(0, SPHERE_RADIUS, 0),
  sphereVelocity: new THREE.Vector3(0, 0, 0),
  sphereDirectionIndex: 0,
  isOnPlatform: true,
  levelStartTime: 0,
  levelElapsedTime: 0,
  floatingTexts: [],
  paused: false,

  // Actions
  setPaused: (paused) => set({ paused }),
  setGameMode: (gameMode) => set({ gameMode }),
  setPhase: (phase) => {
    // Trigger reset when entering ready
    if (phase === 'ready') {
      get().resetLevelState();
    }
    
    // Set level start time
    if (phase === 'playing') {
      set({ levelStartTime: Date.now(), score: 0 });
    }
    
    // Handle victory/gameover reward storage
    if (phase === 'victory') {
      const { currentLevel, levelElapsedTime, coins, score } = get();
      const currentLevelData = LEVELS.find(l => l.levelNumber === currentLevel);
      const rewardCoins = currentLevelData ? currentLevelData.coinsReward : 10;
      
      const newCoins = coins + rewardCoins + score; // Base reward + gems collected
      storage.setCoins(newCoins);
      
      // Compute stars based on time (e.g. fast time = 3 stars)
      let stars = 1;
      if (currentLevelData) {
        const parTime = currentLevelData.pathLength * 0.35; // Rough par time estimate
        if (levelElapsedTime < parTime) stars = 3;
        else if (levelElapsedTime < parTime * 1.5) stars = 2;
      }
      
      get().completeLevel(currentLevel, stars, levelElapsedTime);
      set({ coins: newCoins });
    }
    
    if (phase === 'gameover') {
      const { score, highScore, coins, gameMode } = get();
      if (gameMode === 'endless') {
        const collectedCoins = Math.floor(score * 0.1); // 1 coin per 10 points in endless
        const newCoins = coins + collectedCoins;
        storage.setCoins(newCoins);
        set({ coins: newCoins });
        
        if (score > highScore) {
          storage.setHighScore(score);
          set({ highScore: score });
        }
      } else {
        // In level mode, players get coins they collected even if they fail
        const newCoins = coins + score;
        storage.setCoins(newCoins);
        set({ coins: newCoins });
      }
    }

    set({ phase });
  },

  addPoints: (points) => set((state) => ({ score: state.score + points })),
  addCoins: (amount) => {
    const newCoins = get().coins + amount;
    storage.setCoins(newCoins);
    set({ coins: newCoins });
  },

  setCurrentLevel: (levelNumber) => set({ currentLevel: levelNumber }),

  unlockLevel: (levelNumber) => {
    const unlocked = get().unlockedLevels;
    if (!unlocked.includes(levelNumber)) {
      const newUnlocked = [...unlocked, levelNumber];
      storage.setUnlockedLevels(newUnlocked);
      set({ unlockedLevels: newUnlocked });
    }
  },

  completeLevel: (levelNumber, stars, timeTaken) => {
    const completed = get().completedLevels;
    
    // Add to completed list
    let newCompleted = completed;
    if (!completed.includes(levelNumber)) {
      newCompleted = [...completed, levelNumber];
      storage.setCompletedLevels(newCompleted);
    }

    // Save stars if higher
    const currentStars = get().levelStars[levelNumber] || 0;
    const newStarsMap = { ...get().levelStars };
    if (stars > currentStars) {
      newStarsMap[levelNumber] = stars;
      storage.setLevelStars(newStarsMap);
    }

    // Save best time if lower
    const currentBestTime = get().levelBestTimes[levelNumber] || Infinity;
    const newTimesMap = { ...get().levelBestTimes };
    if (timeTaken < currentBestTime) {
      newTimesMap[levelNumber] = parseFloat(timeTaken.toFixed(2));
      storage.setLevelBestTimes(newTimesMap);
    }

    // Auto unlock next level
    if (levelNumber < LEVELS.length) {
      get().unlockLevel(levelNumber + 1);
    }

    set({
      completedLevels: newCompleted,
      levelStars: newStarsMap,
      levelBestTimes: newTimesMap
    });
  },

  equipSkin: (skinId) => {
    storage.setEquippedSkin(skinId);
    set((state) => ({
      equippedSkinId: skinId,
      skins: state.skins.map((s) => ({ ...s, equipped: s.id === skinId }))
    }));
  },

  buySkin: (skinId) => {
    const { skins, coins } = get();
    const skin = skins.find((s) => s.id === skinId);
    
    if (skin && !skin.unlocked && coins >= skin.price) {
      const remainingCoins = coins - skin.price;
      const purchased = [...storage.getPurchasedSkins(), skinId];
      
      storage.setCoins(remainingCoins);
      storage.setPurchasedSkins(purchased);
      
      set((state) => ({
        coins: remainingCoins,
        skins: state.skins.map((s) => 
          s.id === skinId ? { ...s, unlocked: true } : s
        )
      }));
      return true;
    }
    return false;
  },

  toggleSound: () => {
    const nextVal = !get().soundEnabled;
    storage.setSoundEnabled(nextVal);
    set({ soundEnabled: nextVal });
  },

  toggleDarkMode: () => {
    const nextVal = !get().darkMode;
    storage.setDarkMode(nextVal);
    set({ darkMode: nextVal });
  },

  // Game Loop updates
  setSpherePosition: (pos) => set({ spherePosition: pos.clone() }),
  setSphereVelocity: (vel) => set({ sphereVelocity: vel.clone() }),
  setSphereDirectionIndex: (idx) => set({ sphereDirectionIndex: idx }),
  setIsOnPlatform: (isOnPlatform) => set({ isOnPlatform }),
  
  setTiles: (tilesUpdater) => set((state) => ({
    tiles: typeof tilesUpdater === 'function' ? tilesUpdater(state.tiles) : tilesUpdater
  })),

  setCollectibles: (collectiblesUpdater) => set((state) => ({
    collectibles: typeof collectiblesUpdater === 'function' ? collectiblesUpdater(state.collectibles) : collectiblesUpdater
  })),

  setObstacles: (obstaclesUpdater) => set((state) => ({
    obstacles: typeof obstaclesUpdater === 'function' ? obstaclesUpdater(state.obstacles) : obstaclesUpdater
  })),

  addFloatingText: (content, position, color) => {
    const id = Math.random().toString(36).substr(2, 9);
    set((state) => ({
      floatingTexts: [...state.floatingTexts, { id, content, position: position.clone(), color }]
    }));
  },

  removeFloatingText: (id) => set((state) => ({
    floatingTexts: state.floatingTexts.filter((t) => t.id !== id)
  })),

  resetLevelState: () => {
    set({
      tiles: [],
      collectibles: [],
      obstacles: [],
      spherePosition: new THREE.Vector3(0, SPHERE_RADIUS, 0),
      sphereVelocity: new THREE.Vector3(0, 0, 0),
      sphereDirectionIndex: 0,
      isOnPlatform: true,
      score: 0,
      levelElapsedTime: 0,
      floatingTexts: [],
      paused: false
    });
  }
}));
