import { create } from 'zustand';
import * as THREE from 'three';
import type { GamePhase, Skin, CosmeticItem, Achievement, TileState, CollectibleState, ObstacleState, FloatingTextState, DecorationData } from '../game/types';
import { storage } from '../game/storage';
import { LEVELS, SPHERE_RADIUS } from '../game/constants';
import { randomId } from '../game/random';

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
  
  // Remastered Cosmetics lists & state
  skins: Skin[];
  equippedSkinId: string;
  trails: CosmeticItem[];
  equippedTrailId: string;
  portals: CosmeticItem[];
  equippedPortalId: string;
  weathers: CosmeticItem[];
  equippedWeatherId: string;
  
  // Customizer colors
  premiumGlowColor: string;
  premiumShadowColor: string;
  premiumTrailColor: string;

  // Achievements
  achievements: Achievement[];

  soundEnabled: boolean;
  darkMode: boolean;

  // Running Game Properties
  tiles: TileState[];
  collectibles: CollectibleState[];
  obstacles: ObstacleState[];
  decorations: DecorationData[];
  goalPosition: THREE.Vector3 | null;
  spherePosition: THREE.Vector3;
  sphereVelocity: THREE.Vector3;
  sphereDirectionIndex: number; // 0 for Z-forward, 1 for X-right
  isOnPlatform: boolean;
  levelStartTime: number;
  levelElapsedTime: number;
  enteringPortal: boolean;
  paused: boolean;
  floatingTexts: FloatingTextState[];

  // Actions
  setPaused: (paused: boolean) => void;
  setEnteringPortal: (enteringPortal: boolean) => void;
  setGameMode: (gameMode: 'level' | 'endless') => void;
  setPhase: (phase: GamePhase) => void;
  addPoints: (points: number) => void;
  addCoins: (amount: number) => void;
  setCurrentLevel: (levelNumber: number) => void;
  unlockLevel: (levelNumber: number) => void;
  completeLevel: (levelNumber: number, stars: number, timeTaken: number) => void;
  
  // Cosmetics purchasing / equipping
  equipSkin: (skinId: string) => void;
  buySkin: (skinId: string) => boolean;
  equipTrail: (trailId: string) => void;
  buyTrail: (trailId: string) => boolean;
  equipPortal: (portalId: string) => void;
  buyPortal: (portalId: string) => boolean;
  equipWeather: (weatherId: string) => void;
  buyWeather: (weatherId: string) => boolean;
  
  // Customizer color actions
  setPremiumGlowColor: (color: string) => void;
  setPremiumShadowColor: (color: string) => void;
  setPremiumTrailColor: (color: string) => void;

  // Achievement tracker helper
  incrementAchievementProgress: (id: string, amount: number) => void;
  collectCollectible: (type: CollectibleState['type']) => void;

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
  setDecorations: (decorations: DecorationData[]) => void;
  setGoalPosition: (position: THREE.Vector3 | null) => void;
  addFloatingText: (content: string, position: THREE.Vector3, color: string) => void;
  removeFloatingText: (id: string) => void;
  resetLevelState: () => void;
}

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
  trails: storage.loadTrailsState(),
  equippedTrailId: storage.getEquippedTrail(),
  portals: storage.loadPortalsState(),
  equippedPortalId: storage.getEquippedPortal(),
  weathers: storage.loadWeathersState(),
  equippedWeatherId: storage.getEquippedWeather(),

  premiumGlowColor: storage.getCustomGlow(),
  premiumShadowColor: storage.getCustomShadow(),
  premiumTrailColor: storage.getCustomTrailColor(),

  achievements: storage.getAchievements(),

  soundEnabled: storage.getSoundEnabled(),
  darkMode: storage.getDarkMode(),

  // Live game properties
  tiles: [],
  collectibles: [],
  obstacles: [],
  decorations: [],
  goalPosition: null,
  spherePosition: new THREE.Vector3(0, SPHERE_RADIUS, 0),
  sphereVelocity: new THREE.Vector3(0, 0, 0),
  sphereDirectionIndex: 0,
  isOnPlatform: true,
  levelStartTime: 0,
  levelElapsedTime: 0,
  enteringPortal: false,
  floatingTexts: [],
  paused: false,
  // Actions
  setPaused: (paused) => set({ paused }),
  setEnteringPortal: (enteringPortal) => set({ enteringPortal }),
  setGameMode: (gameMode) => set({ gameMode }),
  
  incrementAchievementProgress: (id, amount) => {
    if (amount <= 0) return;

    const list = get().achievements.map((ach) => {
      if (ach.id === id) {
        const nextProgress = Math.min(ach.targetProgress, ach.progress + amount);
        const unlocked = nextProgress >= ach.targetProgress;
        return { ...ach, progress: nextProgress, unlocked };
      }
      return ach;
    });
    storage.setAchievements(list);
    set({ achievements: list });
  },

  collectCollectible: (type) => {
    // Increment crystal progress
    if (type === 'crystal' || type === 'rare_crystal') {
      get().incrementAchievementProgress('ach_crystals_100', 1);
      get().incrementAchievementProgress('ach_crystals_1000', 1);
    } else if (type === 'golden_ball') {
      // Golden ball counts 5x towards crystals collector and unlocks specific achievements
      get().incrementAchievementProgress('ach_crystals_100', 5);
      get().incrementAchievementProgress('ach_crystals_1000', 5);
      
      const gbCount = localStorage.getItem('zigzag_golden_balls_collected') 
        ? parseInt(localStorage.getItem('zigzag_golden_balls_collected') || '0', 10) + 1
        : 1;
      localStorage.setItem('zigzag_golden_balls_collected', gbCount.toString());
    }
  },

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
      const rewardCoins = currentLevelData ? currentLevelData.coinsReward : 50;
      
      const newCoins = coins + rewardCoins + score; // Base reward + gems collected
      storage.setCoins(newCoins);
      
      // Compute stars based on time (e.g. fast time = 3 stars)
      let stars = 1;
      if (currentLevelData) {
        const parTime = currentLevelData.pathLength * 0.32; // Par time estimate
        if (levelElapsedTime < parTime) stars = 3;
        else if (levelElapsedTime < parTime * 1.4) stars = 2;
      }
      
      get().completeLevel(currentLevel, stars, levelElapsedTime);
      set({ coins: newCoins });

      // Achievements Checks on Win
      get().incrementAchievementProgress('ach_first_win', 1);
      if (currentLevel === 1) {
        get().incrementAchievementProgress('ach_level_1', 1);
      }
      
      const uniqueCompleted = storage.getCompletedLevels().length;
      const allLevelsProgress = get().achievements.find(a => a.id === 'ach_all_levels')?.progress ?? 0;
      get().incrementAchievementProgress('ach_all_levels', uniqueCompleted - allLevelsProgress);
    }
    
    if (phase === 'gameover') {
      const { score, highScore, coins, gameMode } = get();
      if (gameMode === 'endless') {
        const collectedCoins = Math.floor(score * 0.15); // 1.5 coin per 10 points in endless
        const newCoins = coins + collectedCoins;
        storage.setCoins(newCoins);
        set({ coins: newCoins });
        
        if (score > highScore) {
          storage.setHighScore(score);
          set({ highScore: score });
        }

        // Achievements Checks on Endless GameOver
        const endless100Progress = get().achievements.find(a => a.id === 'ach_endless_100')?.progress ?? 0;
        if (score >= 100) {
          get().incrementAchievementProgress('ach_endless_100', 100 - endless100Progress);
        } else {
          get().incrementAchievementProgress('ach_endless_100', score - endless100Progress);
        }
        
        const endless500Progress = get().achievements.find(a => a.id === 'ach_endless_500')?.progress ?? 0;
        if (score >= 500) {
          get().incrementAchievementProgress('ach_endless_500', 500 - endless500Progress);
        } else {
          get().incrementAchievementProgress('ach_endless_500', score - endless500Progress);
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

  // Skins Purchases & Equipping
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

      // Trigger achievement progress
      get().incrementAchievementProgress('ach_buy_first_skin', 1);
      
      const unlockedCount = purchased.length;
      const skinProgress = get().achievements.find(a => a.id === 'ach_unlock_all_skins')?.progress ?? 0;
      get().incrementAchievementProgress('ach_unlock_all_skins', unlockedCount - skinProgress);

      return true;
    }
    return false;
  },

  // Trails
  equipTrail: (trailId) => {
    storage.setEquippedTrail(trailId);
    set((state) => ({
      equippedTrailId: trailId,
      trails: state.trails.map((t) => ({ ...t, equipped: t.id === trailId }))
    }));
  },

  buyTrail: (trailId) => {
    const { trails, coins } = get();
    const item = trails.find((t) => t.id === trailId);
    if (item && !item.unlocked && coins >= item.price) {
      const remainingCoins = coins - item.price;
      const purchased = [...storage.getPurchasedTrails(), trailId];
      storage.setCoins(remainingCoins);
      storage.setPurchasedTrails(purchased);
      set((state) => ({
        coins: remainingCoins,
        trails: state.trails.map((t) => t.id === trailId ? { ...t, unlocked: true } : t)
      }));
      get().incrementAchievementProgress('ach_buy_first_skin', 1);
      return true;
    }
    return false;
  },

  // Portals
  equipPortal: (portalId) => {
    storage.setEquippedPortal(portalId);
    set((state) => ({
      equippedPortalId: portalId,
      portals: state.portals.map((p) => ({ ...p, equipped: p.id === portalId }))
    }));
  },

  buyPortal: (portalId) => {
    const { portals, coins } = get();
    const item = portals.find((p) => p.id === portalId);
    if (item && !item.unlocked && coins >= item.price) {
      const remainingCoins = coins - item.price;
      const purchased = [...storage.getPurchasedPortals(), portalId];
      storage.setCoins(remainingCoins);
      storage.setPurchasedPortals(purchased);
      set((state) => ({
        coins: remainingCoins,
        portals: state.portals.map((p) => p.id === portalId ? { ...p, unlocked: true } : p)
      }));
      get().incrementAchievementProgress('ach_buy_first_skin', 1);
      return true;
    }
    return false;
  },

  // Weathers
  equipWeather: (weatherId) => {
    storage.setEquippedWeather(weatherId);
    set((state) => ({
      equippedWeatherId: weatherId,
      weathers: state.weathers.map((w) => ({ ...w, equipped: w.id === weatherId }))
    }));
  },

  buyWeather: (weatherId) => {
    const { weathers, coins } = get();
    const item = weathers.find((w) => w.id === weatherId);
    if (item && !item.unlocked && coins >= item.price) {
      const remainingCoins = coins - item.price;
      const purchased = [...storage.getPurchasedWeathers(), weatherId];
      storage.setCoins(remainingCoins);
      storage.setPurchasedWeathers(purchased);
      set((state) => ({
        coins: remainingCoins,
        weathers: state.weathers.map((w) => w.id === weatherId ? { ...w, unlocked: true } : w)
      }));
      get().incrementAchievementProgress('ach_buy_first_skin', 1);
      return true;
    }
    return false;
  },

  // Premium colors
  setPremiumGlowColor: (color) => {
    storage.setCustomGlow(color);
    set({ premiumGlowColor: color });
  },

  setPremiumShadowColor: (color) => {
    storage.setCustomShadow(color);
    set({ premiumShadowColor: color });
  },

  setPremiumTrailColor: (color) => {
    storage.setCustomTrailColor(color);
    set({ premiumTrailColor: color });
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

  setDecorations: (decorations) => set({ decorations }),
  setGoalPosition: (position) => set({ goalPosition: position?.clone() ?? null }),

  addFloatingText: (content, position, color) => {
    const id = randomId('floating');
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
      decorations: [],
      goalPosition: null,
      spherePosition: new THREE.Vector3(0, SPHERE_RADIUS, 0),
      sphereVelocity: new THREE.Vector3(0, 0, 0),
      sphereDirectionIndex: 0,
      isOnPlatform: true,
      score: 0,
      levelElapsedTime: 0,
      enteringPortal: false,
      floatingTexts: [],
      paused: false
    });
  }
}));
