import * as THREE from 'three';
import type { TileState, CollectibleState, ObstacleState } from './types';
import { TILE_SIZE, TILE_DEPTH } from './constants';

interface GeneratorState {
  lastTilePosition: THREE.Vector3;
  divergenceX: number;
  divergenceZ: number;
  tileIdCounter: number;
  gemIdCounter: number;
  obstacleIdCounter: number;
}

export function createEndlessGenerator(initialLastPos: THREE.Vector3) {
  const state: GeneratorState = {
    lastTilePosition: initialLastPos.clone(),
    divergenceX: 0,
    divergenceZ: 0,
    tileIdCounter: 1000, // Start high to avoid collision with initial platform tiles
    gemIdCounter: 1000,
    obstacleIdCounter: 1000
  };

  const generateSegment = (
    _currentScore: number, 
    _tileWidth: number, 
    gemSpawnRate: number
  ): { 
    tile: TileState; 
    collectible: CollectibleState | null; 
    obstacle: ObstacleState | null; 
  } => {
    const maxDivergence = 3;
    const nextDir = new THREE.Vector3(0, 0, -1); // Z-forward by default

    // Balance X and Z movement to keep path along the screen diagonal
    if (state.divergenceX >= maxDivergence) {
      nextDir.set(0, 0, -1);
      state.divergenceZ += 1;
      state.divergenceX -= 1;
    } else if (state.divergenceZ >= maxDivergence) {
      nextDir.set(1, 0, 0);
      state.divergenceX += 1;
      state.divergenceZ -= 1;
    } else {
      if (Math.random() < 0.5) {
        nextDir.set(0, 0, -1);
        state.divergenceZ += 1;
        state.divergenceX -= 1;
      } else {
        nextDir.set(1, 0, 0);
        state.divergenceX += 1;
        state.divergenceZ -= 1;
      }
    }

    // Translate position along the path direction
    const nextPos = state.lastTilePosition.clone().addScaledVector(nextDir, TILE_SIZE);
    state.lastTilePosition.copy(nextPos);

    // Create TileState
    const tileId = `tile_endless_${state.tileIdCounter++}`;
    const tile: TileState = {
      id: tileId,
      position: nextPos.clone(),
      status: 'active',
      width: TILE_SIZE
    };

    // Spawn Collectibles (Crystals, Rare Crystals, Golden Balls)
    let collectible: CollectibleState | null = null;
    if (Math.random() < gemSpawnRate) {
      const roll = Math.random();
      const type: 'crystal' | 'rare_crystal' | 'golden_ball' =
        roll < 0.05 ? 'golden_ball' : roll < 0.25 ? 'rare_crystal' : 'crystal';

      const collId = `${type}_endless_${state.gemIdCounter++}`;
      collectible = {
        id: collId,
        type,
        position: new THREE.Vector3(nextPos.x, nextPos.y + TILE_DEPTH / 2 + 0.35, nextPos.z),
        tileId,
        collected: false
      };
    }

    const obstacle: ObstacleState | null = null;

    return { tile, collectible, obstacle };
  };

  return {
    generateSegment,
    getState: () => state
  };
}
