import * as THREE from 'three';

export type GamePhase = 
  | 'menu' 
  | 'level-select' 
  | 'store' 
  | 'ready' 
  | 'playing' 
  | 'gameover' 
  | 'victory';

export type SkinCategory = 'basic' | 'texture' | 'model';

export interface Skin {
  id: string;
  name: string;
  category: SkinCategory;
  price: number;
  value: string; // Hex color for basic, texture path for texture, or model name for model
  unlocked: boolean;
  equipped: boolean;
  metalness?: number;
  roughness?: number;
}

export type LevelTheme =
  | 'grassland'
  | 'desert'
  | 'snow'
  | 'volcano'
  | 'neon-city'
  | 'space-station'
  | 'cyber-world'
  | 'ancient-temple'
  | 'crystal-cave'
  | 'final-dimension';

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
  type: 'gem' | 'coin';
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
