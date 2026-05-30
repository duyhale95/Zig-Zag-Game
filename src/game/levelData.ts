import * as THREE from 'three';
import type { LevelConfig, TileState, CollectibleState, ObstacleState } from './types';
import { TILE_SIZE, TILE_DEPTH, PLATFORM_SIZE } from './constants';

// Seeded random helper to ensure deterministic level generation
function createSeededRandom(seed: number) {
  let s = seed;
  return () => {
    const x = Math.sin(s++) * 10000;
    return x - Math.floor(x);
  };
}

export interface LevelData {
  tiles: TileState[];
  collectibles: CollectibleState[];
  obstacles: ObstacleState[];
  goalPosition: THREE.Vector3;
}

export function buildLevel(config: LevelConfig): LevelData {
  const rand = createSeededRandom(config.levelNumber * 1234);
  const tiles: TileState[] = [];
  const collectibles: CollectibleState[] = [];
  const obstacles: ObstacleState[] = [];

  const tileY = -TILE_DEPTH / 2;

  // 1. Generate the initial square platform
  // Center it around (0, tileY, 0)
  const offset = Math.floor(PLATFORM_SIZE / 2) * TILE_SIZE;
  const startX = offset;
  let currentZ = 0;

  for (let l = 0; l < PLATFORM_SIZE; l++) {
    currentZ = -l * TILE_SIZE;
    for (let w = 0; w < PLATFORM_SIZE; w++) {
      const tileX = startX - w * TILE_SIZE;
      tiles.push({
        id: `tile_start_${l}_${w}`,
        position: new THREE.Vector3(tileX, tileY, currentZ),
        status: 'active',
        width: config.tileWidth
      });
    }
  }

  // Set initial path generator position to top-right of start platform
  // (which is (startX, tileY, currentZ))
  const lastTilePosition = new THREE.Vector3(startX, tileY, currentZ);

  // 2. Generate the path segments
  let divergenceX = 0;
  let divergenceZ = 0;
  const maxDivergence = 3;
  let currentDir = new THREE.Vector3(0, 0, -1);

  for (let i = 0; i < config.pathLength; i++) {
    // Generate simple straight pathways for Level 1, and more complex zigzags for higher levels
    const isLevel1 = config.levelNumber === 1;
    const forceDirectionChance = isLevel1 ? 0.8 : 0.4; // Level 1 is mostly straight

    if (rand() > forceDirectionChance) {
      if (divergenceX >= maxDivergence) {
        currentDir.set(0, 0, -1);
        divergenceZ += 1;
        divergenceX -= 1;
      } else if (divergenceZ >= maxDivergence) {
        currentDir.set(1, 0, 0);
        divergenceX += 1;
        divergenceZ -= 1;
      } else {
        if (rand() < 0.5) {
          currentDir.set(0, 0, -1);
          divergenceZ += 1;
          divergenceX -= 1;
        } else {
          currentDir.set(1, 0, 0);
          divergenceX += 1;
          divergenceZ -= 1;
        }
      }
    }

    const nextPos = lastTilePosition.clone().addScaledVector(currentDir, TILE_SIZE);
    lastTilePosition.copy(nextPos);

    const tileId = `tile_level_${config.levelNumber}_${i}`;
    tiles.push({
      id: tileId,
      position: nextPos.clone(),
      status: 'active',
      width: config.tileWidth
    });

    // Spawn collectibles (Coins or Gems) - Do not spawn on the last tile (reserved for portal)
    if (i < config.pathLength - 1 && rand() < config.gemSpawnRate) {
      const isCoin = rand() < 0.3; // 30% coins, 70% gems
      const collId = `${isCoin ? 'coin' : 'gem'}_level_${config.levelNumber}_${i}`;
      
      collectibles.push({
        id: collId,
        type: isCoin ? 'coin' : 'gem',
        position: new THREE.Vector3(nextPos.x, nextPos.y + TILE_DEPTH / 2 + 0.35, nextPos.z),
        tileId: tileId,
        collected: false
      });
    }

    // Spawn obstacles (moving block)
    // Only spawn obstacles if config.obstacleCount > 0, score high enough, and not on start/end tiles
    if (
      config.obstacleCount > 0 && 
      i > 5 && 
      i < config.pathLength - 5
    ) {
      // Deterministically decide where to place obstacles based on config
      const segmentRatio = config.pathLength / (config.obstacleCount + 1);
      const isObstacleTile = Math.floor(i % segmentRatio) === 0;

      if (isObstacleTile) {
        const obsId = `obstacle_level_${config.levelNumber}_${i}`;
        const isDirZ = currentDir.z !== 0;
        const obstacleAxis = isDirZ ? 'x' : 'z';

        obstacles.push({
          id: obsId,
          position: new THREE.Vector3(
            nextPos.x,
            nextPos.y + TILE_DEPTH / 2 + 0.25,
            nextPos.z
          ),
          startPosition: new THREE.Vector3(
            nextPos.x,
            nextPos.y + TILE_DEPTH / 2 + 0.25,
            nextPos.z
          ),
          direction: rand() > 0.5 ? 1 : -1,
          range: TILE_SIZE * 0.45,
          speed: config.speed * 0.45,
          axis: obstacleAxis
        });
      }
    }
  }

  // The final position of the path is the goal portal position
  const goalPosition = new THREE.Vector3(
    lastTilePosition.x,
    lastTilePosition.y + TILE_DEPTH / 2, // sitting on top of the tile
    lastTilePosition.z
  );

  return {
    tiles,
    collectibles,
    obstacles,
    goalPosition
  };
}
