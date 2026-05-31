import * as THREE from 'three';

export type GamePhase = 
  | 'menu' 
  | 'level-select' 
  | 'store' 
  | 'ready' 
  | 'playing' 
  | 'gameover' 
  | 'victory';

export type SkinCategory = 'color' | 'material' | 'texture';

export interface Skin {
  id: string;
  name: string;
  category: SkinCategory;
  price: number;
  value: string; // Hex color or specific configuration name
  unlocked: boolean;
  equipped: boolean;
  metalness?: number;
  roughness?: number;
  transmission?: number;
  thickness?: number;
  opacity?: number;
  transparent?: boolean;
}

export interface CosmeticItem {
  id: string;
  name: string;
  price: number;
  value: string;
  unlocked: boolean;
  equipped: boolean;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  unlocked: boolean;
  progress: number;
  targetProgress: number;
}

export type LevelTheme =
  | 'sky-islands'
  | 'bioluminescent-forest'
  | 'crystal-cavern'
  | 'ancient-machine'
  | 'ocean-paradise'
  | 'neon-metropolis'
  | 'countryside-village'
  | 'football-stadium';

export interface LevelConfig {
  levelNumber: number;
  name: string;
  theme: LevelTheme;
  pathLength: number;
  tileWidth: number;
  tileColor: string;
  backgroundColor: string;
  fogColor: string;
  fogDensity: number;
  speed: number;
  obstacleCount: number;
  gemSpawnRate: number;
  coinsReward: number;
  description: string;
}

export interface TileState {
  id: string;
  position: THREE.Vector3;
  status: 'active' | 'falling';
  width: number;
}

export interface CollectibleState {
  id: string;
  type: 'crystal' | 'rare_crystal' | 'golden_ball';
  position: THREE.Vector3;
  tileId: string;
  collected: boolean;
}

export interface ObstacleState {
  id: string;
  position: THREE.Vector3;
  startPosition: THREE.Vector3;
  direction: number; // 1 or -1
  range: number;
  speed: number;
  axis: 'x' | 'z';
}

export interface FloatingTextState {
  id: string;
  position: THREE.Vector3;
  content: string;
  color: string;
}

export interface DecorationData {
  id: string;
  type: string; // theme string e.g. 'grassland'
  variant: number;
  position: THREE.Vector3;
  scale: number;
  rotation: number;
}
