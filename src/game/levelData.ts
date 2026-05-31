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

export interface DecorationData {
  id: string;
  type: string;
  variant: number;
  position: THREE.Vector3;
  scale: number;
  rotation: number;
}

export interface LevelData {
  tiles: TileState[];
  collectibles: CollectibleState[];
  obstacles: ObstacleState[];
  goalPosition: THREE.Vector3;
  decorations: DecorationData[];
}

export function buildLevel(config: LevelConfig): LevelData {
  const rand = createSeededRandom(config.levelNumber * 1234);
  const tiles: TileState[] = [];
  const collectibles: CollectibleState[] = [];
  const obstacles: ObstacleState[] = [];
  const decorations: DecorationData[] = [];
  const decorationCandidates: DecorationData[] = [];

  const tileY = -TILE_DEPTH / 2;

  // 1. Generate the initial square platform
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
  const lastTilePosition = new THREE.Vector3(startX, tileY, currentZ);

  // 2. Generate the path segments
  let divergenceX = 0;
  let divergenceZ = 0;
  const maxDivergence = 3;
  const currentDir = new THREE.Vector3(0, 0, -1);
  let currentRunLength = 0;

  for (let i = 0; i < config.pathLength; i++) {
    const isLevel1 = config.levelNumber === 1;
    const needsCameraBalancedPath = config.levelNumber === 1 || config.levelNumber === 4;
    const maxRunLength = needsCameraBalancedPath ? 6 : Infinity;
    const forceDirectionChance = isLevel1 ? 0.7 : 0.45; // Level 1 stays gentle but avoids huge off-camera straights.

    const previousDirX = currentDir.x;
    const previousDirZ = currentDir.z;
    const mustTurnForCamera = currentRunLength >= maxRunLength;
    const shouldPickDirection = mustTurnForCamera || rand() > forceDirectionChance;

    if (shouldPickDirection) {
      if (mustTurnForCamera) {
        if (currentDir.z !== 0) {
          currentDir.set(1, 0, 0);
          divergenceX += 1;
          divergenceZ -= 1;
        } else {
          currentDir.set(0, 0, -1);
          divergenceZ += 1;
          divergenceX -= 1;
        }
      } else if (divergenceX >= maxDivergence) {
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

    if (currentDir.x === previousDirX && currentDir.z === previousDirZ) {
      currentRunLength += 1;
    } else {
      currentRunLength = 1;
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

    // Spawn Collectibles (Crystals, Rare Crystals, Golden Balls)
    // Do not spawn on the first 5 tiles or the last 3 tiles
    if (i > 5 && i < config.pathLength - 3 && rand() < config.gemSpawnRate) {
      const roll = rand();
      const type: 'crystal' | 'rare_crystal' | 'golden_ball' =
        roll < 0.05 ? 'golden_ball' : roll < 0.3 ? 'rare_crystal' : 'crystal';

      const collId = `${type}_level_${config.levelNumber}_${i}`;
      
      collectibles.push({
        id: collId,
        type,
        // Place item on top of the tile
        position: new THREE.Vector3(nextPos.x, nextPos.y + TILE_DEPTH / 2 + 0.35, nextPos.z),
        tileId,
        collected: false
      });
    }

    // Spawn obstacles (moving blocks)
    // Only spawn obstacles if config.obstacleCount > 0, and not on start/end tiles
    if (
      config.obstacleCount > 0 && 
      i > 10 && 
      i < config.pathLength - 10
    ) {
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
          speed: 1.5 + rand() * 1.5, // Constant moderate speeds (no hyper speed differences)
          axis: obstacleAxis
        });
      }
    }

    // Queue surrounding landscape environment details. They are filtered after
    // path generation so props never land on a later nearby path segment.
    if (i % 2 === 0) {
      const side = rand() > 0.5 ? 1 : -1;
      // Perpendicular vector to path
      const perpVec = currentDir.z !== 0 
        ? new THREE.Vector3(side, 0, 0)
        : new THREE.Vector3(0, 0, side);
      
      const distOffset = 3.0 + rand() * 3.0;
      const decPos = nextPos.clone().addScaledVector(perpVec, distOffset);
      decPos.y = nextPos.y + TILE_DEPTH / 2; // Sit on the ground plane level

      const decType = config.theme; // We use theme string to load appropriate props
      const decId = `decoration_level_${config.levelNumber}_${i}`;

      decorationCandidates.push({
        id: decId,
        type: decType,
        variant: Math.floor(rand() * 3),
        position: decPos,
        scale: 0.5 + rand() * 1.0,
        rotation: rand() * Math.PI * 2
      });
    }
  }

  // The final position of the path is the goal portal position
  const goalPosition = new THREE.Vector3(
    lastTilePosition.x,
    lastTilePosition.y + TILE_DEPTH / 2, // sitting on top of the tile
    lastTilePosition.z
  );

  const decorationClearance = TILE_SIZE * 1.6;
  for (const candidate of decorationCandidates) {
    const overlapsPath = tiles.some((tile) => {
      const dx = Math.abs(candidate.position.x - tile.position.x);
      const dz = Math.abs(candidate.position.z - tile.position.z);
      return dx < decorationClearance && dz < decorationClearance;
    });

    if (!overlapsPath) {
      decorations.push(candidate);
    }
  }

  return {
    tiles,
    collectibles,
    obstacles,
    goalPosition,
    decorations
  };
}
