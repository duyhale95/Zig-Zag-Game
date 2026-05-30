import type { LevelConfig, Skin } from './types';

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

// Speed parameters
export const INITIAL_SPEED = 5.75;
export const SPEED_INCREMENT = 0.012;
export const SPEED_LIMIT = 10;


// Shop / Skins Initial Configuration
export const INITIAL_SKINS: Skin[] = [
  { id: 'skin_default', name: 'Original Sphere', category: 'basic', price: 0, value: '#888888', unlocked: true, equipped: true, metalness: 0.8, roughness: 0.2 },
  { id: 'skin_red', name: 'Ruby Sphere', category: 'basic', price: 50, value: '#ff3333', unlocked: false, equipped: false, metalness: 0.9, roughness: 0.1 },
  { id: 'skin_blue', name: 'Sapphire Sphere', category: 'basic', price: 50, value: '#3333ff', unlocked: false, equipped: false, metalness: 0.9, roughness: 0.1 },
  { id: 'skin_gold', name: 'Golden Sphere', category: 'basic', price: 150, value: '#ffd700', unlocked: false, equipped: false, metalness: 1.0, roughness: 0.05 },
  
  // Texture Skins (implemented using procedural material configs for reliability)
  { id: 'skin_marble', name: 'Polished Marble', category: 'texture', price: 200, value: 'marble', unlocked: false, equipped: false },
  { id: 'skin_metal', name: 'Scratched Chrome', category: 'texture', price: 250, value: 'metal', unlocked: false, equipped: false },
  { id: 'skin_lava', name: 'Volcanic Lava', category: 'texture', price: 300, value: 'lava', unlocked: false, equipped: false },
  { id: 'skin_ice', name: 'Glacial Ice', category: 'texture', price: 300, value: 'ice', unlocked: false, equipped: false },
  
  // Custom geometries / Procedural Model Skins
  { id: 'skin_cube', name: 'Cosmic Cube', category: 'model', price: 400, value: 'cube', unlocked: false, equipped: false },
  { id: 'skin_crystal', name: 'Prism Crystal', category: 'model', price: 450, value: 'crystal', unlocked: false, equipped: false },
  { id: 'skin_ufo', name: 'Spaceship UFO', category: 'model', price: 500, value: 'ufo', unlocked: false, equipped: false },
  { id: 'skin_star', name: 'Golden Star', category: 'model', price: 600, value: 'star', unlocked: false, equipped: false }
];

// Level configuration database
export const LEVELS: LevelConfig[] = [
  {
    levelNumber: 1,
    name: 'Grassland Tutorial',
    theme: 'grassland',
    pathLength: 15,
    tileWidth: 1.6,
    tileColor: '#4caf50',
    backgroundColor: '#e3f2fd',
    fogColor: '#e3f2fd',
    fogDensity: 0.015,
    speed: 4.8,
    obstacleCount: 0,
    gemSpawnRate: 0.4,
    coinsReward: 20,
    description: 'Welcome to ZigZag! Learn the basics. Wide path, slow speed, and plenty of gems.'
  },
  {
    levelNumber: 2,
    name: 'Dusty Dunes',
    theme: 'desert',
    pathLength: 25,
    tileWidth: 1.4,
    tileColor: '#d2b48c',
    backgroundColor: '#fff3e0',
    fogColor: '#fff3e0',
    fogDensity: 0.02,
    speed: 5.4,
    obstacleCount: 0,
    gemSpawnRate: 0.35,
    coinsReward: 30,
    description: 'Brave the dry desert sands. Paths are narrower, and the speed is rising.'
  },
  {
    levelNumber: 3,
    name: 'Frosty Ridge',
    theme: 'snow',
    pathLength: 35,
    tileWidth: 1.4,
    tileColor: '#e0f7fa',
    backgroundColor: '#f5f5f5',
    fogColor: '#f5f5f5',
    fogDensity: 0.03,
    speed: 6.0,
    obstacleCount: 0,
    gemSpawnRate: 0.3,
    coinsReward: 40,
    description: 'Watch out! The tiles look like pure ice. Keep your reflexes warm!'
  },
  {
    levelNumber: 4,
    name: 'Magma Core',
    theme: 'volcano',
    pathLength: 45,
    tileWidth: 1.4,
    tileColor: '#3e2723',
    backgroundColor: '#1a0c0c',
    fogColor: '#1a0c0c',
    fogDensity: 0.04,
    speed: 6.5,
    obstacleCount: 0,
    gemSpawnRate: 0.3,
    coinsReward: 50,
    description: 'Lava pits surround you. Avoid letting the molten surface distract your timing.'
  },
  {
    levelNumber: 5,
    name: 'Neon Grid',
    theme: 'neon-city',
    pathLength: 55,
    tileWidth: 1.3,
    tileColor: '#1a1a1a',
    backgroundColor: '#0a0514',
    fogColor: '#0a0514',
    fogDensity: 0.02,
    speed: 7.2,
    obstacleCount: 1, // Moving obstacle introduced
    gemSpawnRate: 0.3,
    coinsReward: 60,
    description: 'Enter the Cyber Neon Grid. Beware of moving firewall blocks on the path!'
  },
  {
    levelNumber: 6,
    name: 'Deep Orbit',
    theme: 'space-station',
    pathLength: 65,
    tileWidth: 1.3,
    tileColor: '#455a64',
    backgroundColor: '#050a14',
    fogColor: '#050a14',
    fogDensity: 0.015,
    speed: 7.8,
    obstacleCount: 2,
    gemSpawnRate: 0.25,
    coinsReward: 70,
    description: 'Orbiting high above. The path is narrow and guards patrol the corners.'
  },
  {
    levelNumber: 7,
    name: 'Glitch Dimension',
    theme: 'cyber-world',
    pathLength: 75,
    tileWidth: 1.25,
    tileColor: '#00e676',
    backgroundColor: '#000000',
    fogColor: '#000000',
    fogDensity: 0.025,
    speed: 8.4,
    obstacleCount: 3,
    gemSpawnRate: 0.25,
    coinsReward: 80,
    description: 'The code is breaking. Grid wireframes flash and speed is incredibly high!'
  },
  {
    levelNumber: 8,
    name: 'Relic Pathway',
    theme: 'ancient-temple',
    pathLength: 85,
    tileWidth: 1.2,
    tileColor: '#8d6e63',
    backgroundColor: '#2d221e',
    fogColor: '#2d221e',
    fogDensity: 0.035,
    speed: 9.0,
    obstacleCount: 4,
    gemSpawnRate: 0.2,
    coinsReward: 90,
    description: 'An ancient temple suspended in time. Precise turns are required to survive.'
  },
  {
    levelNumber: 9,
    name: 'Crystal Cavern',
    theme: 'crystal-cave',
    pathLength: 95,
    tileWidth: 1.15,
    tileColor: '#b3e5fc',
    backgroundColor: '#1b002c',
    fogColor: '#1b002c',
    fogDensity: 0.045,
    speed: 9.5,
    obstacleCount: 5,
    gemSpawnRate: 0.2,
    coinsReward: 100,
    description: 'Bioluminescent crystals glow all around. Sharp corners demand flawless precision.'
  },
  {
    levelNumber: 10,
    name: 'Omega Void',
    theme: 'final-dimension',
    pathLength: 110,
    tileWidth: 1.1,
    tileColor: '#ffd700',
    backgroundColor: '#020005',
    fogColor: '#020005',
    fogDensity: 0.01,
    speed: 10.2,
    obstacleCount: 6,
    gemSpawnRate: 0.2,
    coinsReward: 150,
    description: 'The final destination. Reaching the portal here secures your graduation!'
  }
];
