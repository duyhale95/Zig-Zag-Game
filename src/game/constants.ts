import type { LevelConfig, Skin, CosmeticItem, Achievement } from './types';

// Physics & Camera constants
export const GRAVITY = 16;
export const SPHERE_RADIUS = 0.26;
export const TILE_SIZE = 1.35;
export const TILE_DEPTH = 4.0;
export const FALL_DELAY_SECONDS = 0.75; // delay before tile starts falling after sphere leaves it
export const OBJECT_REMOVAL_POSITION_Y = -40;
export const PLATFORM_SIZE = 8; // 8x8 initial platform size

// Camera Settings (Orthographic config)
export const CAMERA_OFFSET_X = 19.05;
export const CAMERA_OFFSET_Y = 12;
export const CAMERA_OFFSET_Z = 15;
export const ZOOM_LEVEL_MOBILE = 40;
export const ZOOM_LEVEL_DESKTOP = 72;
export const CAMERA_FAR = 60;
export const CAMERA_FOV = 50; // Fallback

// Speed parameters - PRESERVE EXACTLY IDENTICAL IN ALL LEVELS
export const INITIAL_SPEED = 5.75;
export const SPEED_INCREMENT = 0.012;
export const SPEED_LIMIT = 10;

// Shop / Skins Expansion Configuration
export const INITIAL_SKINS: Skin[] = [
  // 9 Color Skins (Default + 8 colors)
  { id: 'skin_default', name: 'Original Sphere', category: 'color', price: 0, value: '#888888', unlocked: true, equipped: true, metalness: 0.8, roughness: 0.2 },
  { id: 'skin_red', name: 'Ruby Red', category: 'color', price: 50, value: '#ff3333', unlocked: false, equipped: false, metalness: 0.9, roughness: 0.1 },
  { id: 'skin_blue', name: 'Sapphire Blue', category: 'color', price: 50, value: '#3333ff', unlocked: false, equipped: false, metalness: 0.9, roughness: 0.1 },
  { id: 'skin_green', name: 'Emerald Green', category: 'color', price: 50, value: '#00e676', unlocked: false, equipped: false, metalness: 0.9, roughness: 0.1 },
  { id: 'skin_gold', name: 'Aurum Gold', category: 'color', price: 150, value: '#ffd700', unlocked: false, equipped: false, metalness: 1.0, roughness: 0.05 },
  { id: 'skin_purple', name: 'Amethyst Purple', category: 'color', price: 75, value: '#d500f9', unlocked: false, equipped: false, metalness: 0.9, roughness: 0.15 },
  { id: 'skin_cyan', name: 'Diamond Cyan', category: 'color', price: 75, value: '#00e5ff', unlocked: false, equipped: false, metalness: 0.9, roughness: 0.1 },
  { id: 'skin_black', name: 'Midnight Black', category: 'color', price: 75, value: '#121212', unlocked: false, equipped: false, metalness: 0.95, roughness: 0.05 },
  { id: 'skin_white', name: 'Chalk White', category: 'color', price: 75, value: '#ffffff', unlocked: false, equipped: false, metalness: 0.1, roughness: 0.9 },

  // 6 Material Skins
  { id: 'skin_metal', name: 'Polished Metal', category: 'material', price: 120, value: 'metal', unlocked: false, equipped: false, metalness: 1.0, roughness: 0.05 },
  { id: 'skin_ice_mat', name: 'Refractive Ice', category: 'material', price: 150, value: 'ice', unlocked: false, equipped: false, metalness: 0.0, roughness: 0.02, transmission: 0.9, thickness: 1.0, transparent: true, opacity: 0.7 },
  { id: 'skin_lava_mat', name: 'Volcanic Lava', category: 'material', price: 180, value: 'lava', unlocked: false, equipped: false, metalness: 0.4, roughness: 0.6 },
  { id: 'skin_crystal_mat', name: 'Magic Crystal', category: 'material', price: 200, value: 'crystal', unlocked: false, equipped: false, metalness: 0.1, roughness: 0.05, transmission: 0.8, thickness: 1.5, transparent: true },
  { id: 'skin_carbon_mat', name: 'Carbon Fiber', category: 'material', price: 150, value: 'carbon', unlocked: false, equipped: false, metalness: 0.6, roughness: 0.4 },
  { id: 'skin_neon_mat', name: 'Neon Glow', category: 'material', price: 200, value: 'neon', unlocked: false, equipped: false, metalness: 0.1, roughness: 0.1 },

  // 6 Texture Skins
  { id: 'skin_football', name: 'Soccer Football', category: 'texture', price: 100, value: 'football', unlocked: false, equipped: false },
  { id: 'skin_marble', name: 'Polished Marble', category: 'texture', price: 120, value: 'marble', unlocked: false, equipped: false },
  { id: 'skin_galaxy', name: 'Cosmic Galaxy', category: 'texture', price: 220, value: 'galaxy', unlocked: false, equipped: false },
  { id: 'skin_circuit', name: 'Circuit Board', category: 'texture', price: 200, value: 'circuit', unlocked: false, equipped: false },
  { id: 'skin_wood', name: 'Natural Wood', category: 'texture', price: 150, value: 'wood', unlocked: false, equipped: false },
  { id: 'skin_stone', name: 'Granite Stone', category: 'texture', price: 150, value: 'stone', unlocked: false, equipped: false }
];

// Expanded Customizer Cosmetics
export const INITIAL_TRAILS: CosmeticItem[] = [
  { id: 'trail_none', name: 'No Trail', price: 0, value: 'none', unlocked: true, equipped: true },
  { id: 'trail_fire', name: 'Fire Trail 🔥', price: 250, value: 'fire', unlocked: false, equipped: false },
  { id: 'trail_ice', name: 'Ice Trail ❄️', price: 250, value: 'ice', unlocked: false, equipped: false },
  { id: 'trail_crystal', name: 'Crystal Trail ✨', price: 300, value: 'crystal', unlocked: false, equipped: false },
  { id: 'trail_neon', name: 'Neon Trail ⚡', price: 300, value: 'neon', unlocked: false, equipped: false },
  { id: 'trail_galaxy', name: 'Galaxy Trail 🌌', price: 400, value: 'galaxy', unlocked: false, equipped: false }
];

export const INITIAL_PORTALS: CosmeticItem[] = [
  { id: 'portal_default', name: 'Standard Portal', price: 0, value: 'default', unlocked: true, equipped: true },
  { id: 'portal_ancient', name: 'Ancient Ruins Portal', price: 200, value: 'ancient', unlocked: false, equipped: false },
  { id: 'portal_crystal', name: 'Crystal Vortex Portal', price: 250, value: 'crystal', unlocked: false, equipped: false },
  { id: 'portal_ocean', name: 'Ocean Paradise Portal', price: 300, value: 'ocean', unlocked: false, equipped: false },
  { id: 'portal_cyber', name: 'Neon Grid Portal', price: 300, value: 'cyber', unlocked: false, equipped: false },
  { id: 'portal_football', name: 'Football Champion Portal', price: 400, value: 'football', unlocked: false, equipped: false }
];

export const INITIAL_WEATHERS: CosmeticItem[] = [
  { id: 'weather_default', name: 'Level Default', price: 0, value: 'default', unlocked: true, equipped: true },
  { id: 'weather_snow', name: 'Glacial Snowfall', price: 150, value: 'snow', unlocked: false, equipped: false },
  { id: 'weather_sand', name: 'Desert Sandstorm', price: 150, value: 'sand', unlocked: false, equipped: false },
  { id: 'weather_neon', name: 'Cyber Neon Glow', price: 200, value: 'neon', unlocked: false, equipped: false },
  { id: 'weather_fireflies', name: 'Forest Fireflies', price: 200, value: 'fireflies', unlocked: false, equipped: false },
  { id: 'weather_leaves', name: 'Autumn Leaves', price: 250, value: 'leaves', unlocked: false, equipped: false },
  { id: 'weather_mist', name: 'Ocean Sea Mist', price: 250, value: 'mist', unlocked: false, equipped: false }
];

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  { id: 'ach_first_win', name: 'First Victory', description: 'Complete any level in campaign mode', unlocked: false, progress: 0, targetProgress: 1 },
  { id: 'ach_level_1', name: 'Green Beginnings', description: 'Complete Level 1: Sky Islands', unlocked: false, progress: 0, targetProgress: 1 },
  { id: 'ach_all_levels', name: 'Campaign Legend', description: 'Complete all 8 campaign levels', unlocked: false, progress: 0, targetProgress: 8 },
  { id: 'ach_crystals_100', name: 'Crystal Collector', description: 'Collect 100 Crystals across all runs', unlocked: false, progress: 0, targetProgress: 100 },
  { id: 'ach_crystals_1000', name: 'Crystal Emperor', description: 'Collect 1000 Crystals across all runs', unlocked: false, progress: 0, targetProgress: 1000 },
  { id: 'ach_endless_100', name: 'Endless Centurion', description: 'Reach a score of 100 in Endless Mode', unlocked: false, progress: 0, targetProgress: 100 },
  { id: 'ach_endless_500', name: 'Endless Titan', description: 'Reach a score of 500 in Endless Mode', unlocked: false, progress: 0, targetProgress: 500 },
  { id: 'ach_buy_first_skin', name: 'Stylist', description: 'Purchase your first skin in the customizer shop', unlocked: false, progress: 0, targetProgress: 1 },
  { id: 'ach_unlock_all_skins', name: 'Skin Collector', description: 'Unlock all 24 cosmetic skins', unlocked: false, progress: 0, targetProgress: 24 }
];

// Handcrafted level campaign database (8 handcrafted levels matching final requirements)
export const LEVELS: LevelConfig[] = [
  {
    levelNumber: 1,
    name: 'Sky Islands',
    theme: 'sky-islands',
    pathLength: 100,
    tileWidth: 1.6,
    tileColor: '#80deea',
    backgroundColor: '#b3e5fc',
    fogColor: '#b3e5fc',
    fogDensity: 0.015,
    speed: INITIAL_SPEED,
    obstacleCount: 0,
    gemSpawnRate: 0.35,
    coinsReward: 50,
    description: 'Roll through floating islands in a sea of clouds. Capture your first crystals.'
  },
  {
    levelNumber: 2,
    name: 'Bioluminescent Forest',
    theme: 'bioluminescent-forest',
    pathLength: 140,
    tileWidth: 1.45,
    tileColor: '#1b5e20',
    backgroundColor: '#0d1b15',
    fogColor: '#0d1b15',
    fogDensity: 0.02,
    speed: INITIAL_SPEED,
    obstacleCount: 0,
    gemSpawnRate: 0.32,
    coinsReward: 100,
    description: 'Wind through glowing mushrooms and fantasy vegetation under soft blue-green point lights.'
  },
  {
    levelNumber: 3,
    name: 'Crystal Cavern',
    theme: 'crystal-cavern',
    pathLength: 180,
    tileWidth: 1.4,
    tileColor: '#4a148c',
    backgroundColor: '#1a0033',
    fogColor: '#1a0033',
    fogDensity: 0.025,
    speed: INITIAL_SPEED,
    obstacleCount: 0,
    gemSpawnRate: 0.3,
    coinsReward: 150,
    description: 'Navigate caves filled with crystalline structures glowing under colored point lights.'
  },
  {
    levelNumber: 4,
    name: 'Ancient Machine World',
    theme: 'ancient-machine',
    pathLength: 220,
    tileWidth: 1.35,
    tileColor: '#37474f',
    backgroundColor: '#263238',
    fogColor: '#263238',
    fogDensity: 0.03,
    speed: INITIAL_SPEED,
    obstacleCount: 0,
    gemSpawnRate: 0.28,
    coinsReward: 200,
    description: 'Traverse an industrial landscape of gears, pipes, and mechanical structures.'
  },
  {
    levelNumber: 5,
    name: 'Ocean Paradise',
    theme: 'ocean-paradise',
    pathLength: 280,
    tileWidth: TILE_SIZE,
    tileColor: '#006064',
    backgroundColor: '#00e5ff',
    fogColor: '#00e5ff',
    fogDensity: 0.015,
    speed: INITIAL_SPEED,
    obstacleCount: 0,
    gemSpawnRate: 0.25,
    coinsReward: 250,
    description: 'Sunlit ocean pathway alongside small tropical islands and swaying palm trees.'
  },
  {
    levelNumber: 6,
    name: 'Neon Metropolis',
    theme: 'neon-metropolis',
    pathLength: 340,
    tileWidth: TILE_SIZE,
    tileColor: '#212121',
    backgroundColor: '#0a0514',
    fogColor: '#0a0514',
    fogDensity: 0.02,
    speed: INITIAL_SPEED,
    obstacleCount: 0,
    gemSpawnRate: 0.25,
    coinsReward: 300,
    description: 'A modern city at night illuminated by emissive materials and colored neon signs.'
  },
  {
    levelNumber: 7,
    name: 'Countryside Village',
    theme: 'countryside-village',
    pathLength: 420,
    tileWidth: TILE_SIZE,
    tileColor: '#795548',
    backgroundColor: '#ffab91',
    fogColor: '#ffab91',
    fogDensity: 0.025,
    speed: INITIAL_SPEED,
    obstacleCount: 0,
    gemSpawnRate: 0.22,
    coinsReward: 400,
    description: 'Wind through scenic rice fields, rotating windmills, and countryside farm houses at sunset.'
  },
  {
    levelNumber: 8,
    name: 'Football Stadium',
    theme: 'football-stadium',
    pathLength: 500,
    tileWidth: TILE_SIZE,
    tileColor: '#2e7d32',
    backgroundColor: '#1b5e20',
    fogColor: '#1b5e20',
    fogDensity: 0.015,
    speed: INITIAL_SPEED,
    obstacleCount: 0,
    gemSpawnRate: 0.2,
    coinsReward: 500,
    description: 'The championship match! Roll through a floodlit stadium to reach the trophy portal.'
  }
];
