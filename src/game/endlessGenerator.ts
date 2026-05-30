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
    currentScore: number, 
    _tileWidth: number, 
    gemSpawnRate: number
  ): { 
    tile: TileState; 
    collectible: CollectibleState | null; 
    obstacle: ObstacleState | null; 
  } => {
    const maxDivergence = 3;
    let nextDir = new THREE.Vector3(0, 0, -1); // Z-forward by default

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

    // Create TileState (Tiles in original are always square of size TILE_SIZE)
    const tileId = `tile_endless_${state.tileIdCounter++}`;
    const tile: TileState = {
      id: tileId,
      position: nextPos.clone(),
      status: 'active',
      width: TILE_SIZE
    };

    // Spawn Collectibles (Gems or Coins)
    let collectible: CollectibleState | null = null;
    if (Math.random() < gemSpawnRate) {
      const isCoin = Math.random() < 0.25; // 25% chance to spawn a gold coin instead of purple gem
      const collId = `${isCoin ? 'coin' : 'gem'}_endless_${state.gemIdCounter++}`;
      collectible = {
        id: collId,
        type: isCoin ? 'coin' : 'gem',
        position: new THREE.Vector3(nextPos.x, nextPos.y + TILE_DEPTH / 2 + 0.35, nextPos.z),
        tileId: tileId,
        collected: false
      };
    }

    // Spawn moving obstacles in endless mode as score increases
    let obstacle: ObstacleState | null = null;
    const obstacleThreshold = 15; // Start spawning obstacles after 15 tiles in endless
    const obstacleChance = Math.min(0.05 + currentScore * 0.003, 0.2); // max 20% chance

    if (currentScore > obstacleThreshold && Math.random() < obstacleChance && !collectible) {
      const obsId = `obstacle_endless_${state.obstacleIdCounter++}`;
      
      // If path moves in -Z direction, obstacle moves along X (perpendicularly)
      const isDirZ = nextDir.z !== 0;
      const obstacleAxis = isDirZ ? 'x' : 'z';
      
      obstacle = {
        id: obsId,
        position: new THREE.Vector3(
          nextPos.x,
          nextPos.y + TILE_DEPTH / 2 + 0.25, // on top of the tile
          nextPos.z
        ),
        startPosition: new THREE.Vector3(
          nextPos.x,
          nextPos.y + TILE_DEPTH / 2 + 0.25,
          nextPos.z
        ),
        direction: Math.random() > 0.5 ? 1 : -1,
        range: TILE_SIZE * 0.45, // moves back and forth on the tile face
        speed: 1.5 + Math.min(currentScore * 0.02, 2.5),
        axis: obstacleAxis
      };
    }

    return { tile, collectible, obstacle };
  };

  return {
    generateSegment,
    getState: () => state
  };
}
