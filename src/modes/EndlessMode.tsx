import { useEffect, useRef, useCallback } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameState } from '../hooks/useGameState';
import { createEndlessGenerator } from '../game/endlessGenerator';
import { TILE_SIZE, PLATFORM_SIZE, SPHERE_RADIUS, TILE_DEPTH, FALL_DELAY_SECONDS, OBJECT_REMOVAL_POSITION_Y, GRAVITY, INITIAL_SPEED, SPEED_INCREMENT, SPEED_LIMIT } from '../game/constants';
import Tile from '../components/Tile';
import Collectible from '../components/Collectible';
import FloatingText from '../components/FloatingText';
import { sphereRef, physicsRef } from '../game/refs';
import type { CollectibleState, ObstacleState, TileState } from '../game/types';

// Preload sound clips
const tapSound = new Audio('sounds/tap.mp3');
const gemSound = new Audio('sounds/gem.mp3');
const uiSound = new Audio('sounds/ui.mp3');
const fallSound = new Audio('sounds/fall.mp3');

export default function EndlessMode() {
  const phase = useGameState((state) => state.phase);
  const setPhase = useGameState((state) => state.setPhase);
  const score = useGameState((state) => state.score);
  const addPoints = useGameState((state) => state.addPoints);
  const addCoins = useGameState((state) => state.addCoins);
  const soundEnabled = useGameState((state) => state.soundEnabled);
  const paused = useGameState((state) => state.paused);

  // Lists from state
  const tiles = useGameState((state) => state.tiles);
  const setTiles = useGameState((state) => state.setTiles);
  const collectibles = useGameState((state) => state.collectibles);
  const setCollectibles = useGameState((state) => state.setCollectibles);
  const obstacles = useGameState((state) => state.obstacles);
  const setObstacles = useGameState((state) => state.setObstacles);
  const addFloatingText = useGameState((state) => state.addFloatingText);

  // Generator reference
  const generatorRef = useRef<ReturnType<typeof createEndlessGenerator> | null>(null);
  const currentTileIdRef = useRef<string | null>(null);
  const tileLastContactTime = useRef<Record<string, number>>({});
  const tileFallStartTimes = useRef<Record<string, number>>({});
  
  const LOOKAHEAD_COUNT = 40;

  const playSound = useCallback((audio: HTMLAudioElement) => {
    if (soundEnabled) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
    }
  }, [soundEnabled]);

  // Initial endless platform setup
  const initEndless = useCallback(() => {
    const initialTiles: TileState[] = [];
    const tileY = -TILE_DEPTH / 2;

    const offset = Math.floor(PLATFORM_SIZE / 2) * TILE_SIZE;
    const startX = offset;
    let currentZ = 0;

    for (let l = 0; l < PLATFORM_SIZE; l++) {
      currentZ = -l * TILE_SIZE;
      for (let w = 0; w < PLATFORM_SIZE; w++) {
        const tileX = startX - w * TILE_SIZE;
        initialTiles.push({
          id: `tile_endless_start_${l}_${w}`,
          position: new THREE.Vector3(tileX, tileY, currentZ),
          status: 'active',
          width: TILE_SIZE
        });
      }
    }

    const lastPos = new THREE.Vector3(startX, tileY, currentZ);
    generatorRef.current = createEndlessGenerator(lastPos);

    const initialCollectibles: CollectibleState[] = [];
    const initialObstacles: ObstacleState[] = [];
    
    for (let i = 0; i < LOOKAHEAD_COUNT; i++) {
      const { tile, collectible, obstacle } = generatorRef.current.generateSegment(0, TILE_SIZE, 0.22); // Gem spawn rate
      initialTiles.push(tile);
      if (collectible) initialCollectibles.push(collectible);
      if (obstacle) initialObstacles.push(obstacle);
    }

    setTiles(initialTiles);
    setCollectibles(initialCollectibles);
    setObstacles(initialObstacles);
    currentTileIdRef.current = null;
    tileLastContactTime.current = {};
    
    // Reset imperative physics values
    physicsRef.reset(INITIAL_SPEED);
  }, [setTiles, setCollectibles, setObstacles]);

  useEffect(() => {
    if (phase === 'ready' || phase === 'menu') {
      initEndless();
    }
  }, [phase, initEndless]);

  // Input Handling
  useEffect(() => {
    const handleInput = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof MouseEvent) {
        const target = e.target as HTMLElement;
        if (target.closest('#hud') || target.closest('.ui-modal') || target.closest('.overlay-btn')) {
          return;
        }
      }

      const isKey = e instanceof KeyboardEvent;
      const isValidKey = isKey && (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowUp');

      if (e.type === 'pointerdown' || isValidKey) {
        if (phase === 'ready') {
          playSound(uiSound);
          setPhase('playing');
        } else if (phase === 'playing' && physicsRef.isOnPlatform && !paused) {
          playSound(tapSound);
          // Toggle direction: 0 (Z-forward) <-> 1 (X-right)
          physicsRef.directionIndex = physicsRef.directionIndex === 0 ? 1 : 0;
          physicsRef.targetDirection.copy(
            physicsRef.directionIndex === 0 ? new THREE.Vector3(0, 0, -1) : new THREE.Vector3(1, 0, 0)
          );
          addPoints(1);
        }
      }
    };

    window.addEventListener('pointerdown', handleInput);
    window.addEventListener('keydown', handleInput);
    return () => {
      window.removeEventListener('pointerdown', handleInput);
      window.removeEventListener('keydown', handleInput);
    };
  }, [phase, addPoints, setPhase, playSound, paused]);

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();

    if (phase === 'playing' && !paused) {
      // 1. Difficulty Scaling: Ramp up speed slowly over time
      physicsRef.speed = Math.min(SPEED_LIMIT, physicsRef.speed + SPEED_INCREMENT * delta);

      // 2. Affine Translation for ball movement
      physicsRef.currentDirection.copy(physicsRef.targetDirection);
      const moveDelta = physicsRef.currentDirection
        .clone()
        .multiplyScalar(physicsRef.speed * delta);
      
      if (sphereRef.current) {
        sphereRef.current.position.add(moveDelta);
        physicsRef.velocity.copy(moveDelta.clone().divideScalar(delta));
      }

      // 3. Keep procedural path growing ahead of ball position
      if (generatorRef.current && sphereRef.current) {
        const spherePos = sphereRef.current.position;
        let lastGenPos = generatorRef.current.getState().lastTilePosition;
        const distanceToPathEnd = spherePos.distanceTo(lastGenPos);
        
        if (distanceToPathEnd < 40) {
          const newTilesBatch: TileState[] = [];
          const newCollectiblesBatch: CollectibleState[] = [];
          const newObstaclesBatch: ObstacleState[] = [];

          while (spherePos.distanceTo(lastGenPos) < 40) {
            const { tile, collectible, obstacle } = generatorRef.current.generateSegment(
              score, 
              TILE_SIZE, 
              0.22 // Gem spawn rate
            );
            newTilesBatch.push(tile);
            if (collectible) newCollectiblesBatch.push(collectible);
            if (obstacle) newObstaclesBatch.push(obstacle);
            
            lastGenPos = tile.position;
          }

          setTiles((prev) => [...prev, ...newTilesBatch]);
          if (newCollectiblesBatch.length > 0) {
            setCollectibles((prev) => [...prev, ...newCollectiblesBatch]);
          }
          if (newObstaclesBatch.length > 0) {
            setObstacles((prev) => [...prev, ...newObstaclesBatch]);
          }
        }
      }

      // 4. Animate & Check Obstacles
      if (obstacles.length > 0) {
        setObstacles((prevObstacles) =>
          prevObstacles.map((obs) => {
            const oscOffset = Math.sin(time * obs.speed) * obs.range;
            const updatedPos = obs.startPosition.clone();
            if (obs.axis === 'x') {
              updatedPos.x += oscOffset;
            } else {
              updatedPos.z += oscOffset;
            }

            // Obstacle collision
            if (sphereRef.current && sphereRef.current.position.distanceTo(updatedPos) < SPHERE_RADIUS + 0.35) {
              playSound(fallSound);
              setPhase('gameover');
            }

            return { ...obs, position: updatedPos };
          })
        );
      }

      // 5. Collectibles intersection (Standard Crystals, Rare Crystals, Golden Balls)
      setCollectibles((prev) => {
        const remaining: typeof prev = [];
        let collectedAny = false;
        prev.forEach((coll) => {
          if (!sphereRef.current) return;
          const dist = sphereRef.current.position.distanceTo(coll.position);
          if (dist < SPHERE_RADIUS + 0.3 && physicsRef.isOnPlatform) {
            collectedAny = true;
            playSound(gemSound);
            useGameState.getState().collectCollectible(coll.type);

            if (coll.type === 'crystal') {
              addPoints(1);
              addCoins(1);
              addFloatingText('+1 score', coll.position, '#e040fb');
            } else if (coll.type === 'rare_crystal') {
              addPoints(3);
              addCoins(5);
              addFloatingText('+5 Coins!', coll.position, '#ff9100');
            } else if (coll.type === 'golden_ball') {
              addPoints(5);
              addCoins(15);
              addFloatingText('Golden Ball!', coll.position, '#ffd700');
            }
          } else {
            remaining.push(coll);
          }
        });
        return collectedAny ? remaining : prev;
      });

      // 6. Physics: Stood check
      let localIsOnPlatform = false;
      let stoodTileId: string | null = null;

      if (sphereRef.current) {
        const spherePos = sphereRef.current.position;
        for (const tile of tiles) {
          if (tile.status === 'active') {
            const halfW = tile.width / 2;
            if (
              spherePos.x >= tile.position.x - halfW &&
              spherePos.x <= tile.position.x + halfW &&
              spherePos.z >= tile.position.z - halfW &&
              spherePos.z <= tile.position.z + halfW &&
              spherePos.y >= tile.position.y - SPHERE_RADIUS &&
              spherePos.y < tile.position.y + TILE_DEPTH + SPHERE_RADIUS
            ) {
              localIsOnPlatform = true;
              stoodTileId = tile.id;
              tileLastContactTime.current[tile.id] = state.clock.getElapsedTime();
              break;
            }
          }
        }
      }

      physicsRef.isOnPlatform = localIsOnPlatform;
      currentTileIdRef.current = stoodTileId;

      // 7. Trigger Tile Fall
      setTiles((prevTiles) => {
        let triggerPlatformFall = false;
        
        const nextTiles = prevTiles.map((t) => {
          if (t.status === 'active' && t.id !== currentTileIdRef.current) {
            const lastContact = tileLastContactTime.current[t.id];
            if (lastContact && state.clock.getElapsedTime() - lastContact > FALL_DELAY_SECONDS) {
              delete tileLastContactTime.current[t.id];
              tileFallStartTimes.current[t.id] = state.clock.getElapsedTime();
              
              if (t.id === 'tile_endless_1000') {
                triggerPlatformFall = true;
              }
              
              return { ...t, status: 'falling' as const };
            }
          }
          return t;
        });

        if (triggerPlatformFall) {
          const now = state.clock.getElapsedTime();
          return nextTiles.map((t) => {
            if (t.id.startsWith('tile_endless_start_') && t.status === 'active') {
              tileFallStartTimes.current[t.id] = now;
              return { ...t, status: 'falling' as const };
            }
            return t;
          });
        }

        return nextTiles;
      });

      // 8. Garbage Collection
      const now = state.clock.getElapsedTime();
      const removedTileIds: string[] = [];

      setTiles((prev) => 
        prev.filter((tile) => {
          if (tile.status === 'falling') {
            const startTime = tileFallStartTimes.current[tile.id];
            if (startTime && now - startTime > 2.5) {
              delete tileFallStartTimes.current[tile.id];
              removedTileIds.push(tile.id);
              return false;
            }
          }
          return true;
        })
      );

      // Remove collectibles on deleted tiles
      if (removedTileIds.length > 0) {
        setCollectibles((prev) => prev.filter((coll) => !removedTileIds.includes(coll.tileId)));
      }

      // Clean up active elements left behind
      if (sphereRef.current) {
        const spherePos = sphereRef.current.position;
        setTiles((prev) => 
          prev.filter((tile) => {
            const isFarBehind = (spherePos.z - tile.position.z > 45) || (spherePos.x - tile.position.x > 45);
            return !isFarBehind;
          })
        );

        setCollectibles((prev) => 
          prev.filter((coll) => {
            const isFarBehind = (spherePos.z - coll.position.z > 45) || (spherePos.x - coll.position.x > 45);
            return !isFarBehind;
          })
        );

        setObstacles((prev) => 
          prev.filter((obs) => {
            const isFarBehind = (spherePos.z - obs.position.z > 45) || (spherePos.x - obs.position.x > 45);
            return !isFarBehind;
          })
        );
      }

      // Fall off
      if (!localIsOnPlatform) {
        playSound(fallSound);
        setPhase('gameover');
      }
    } else if (phase === 'gameover') {
      if (sphereRef.current && sphereRef.current.position.y > OBJECT_REMOVAL_POSITION_Y) {
        physicsRef.velocity.y -= GRAVITY * delta;
        sphereRef.current.position.addScaledVector(physicsRef.velocity, delta);
      }
    }
  });

  const floatingTexts = useGameState((state) => state.floatingTexts);

  return (
    <>
      {/* Path Tiles (filtered by distance to ball to save draw calls) */}
      {tiles.filter((tile) => {
        if (!sphereRef.current) return true;
        const bp = sphereRef.current.position;
        const dx = Math.abs(tile.position.x - bp.x);
        const dz = Math.abs(tile.position.z - bp.z);
        return dx < 28 && dz < 28;
      }).map((tile) => (
        <Tile key={tile.id} position={tile.position} status={tile.status} width={tile.width} />
      ))}

      {/* Collectibles (filtered by distance to ball) */}
      {collectibles.filter((coll) => {
        if (!sphereRef.current) return true;
        const bp = sphereRef.current.position;
        const dx = Math.abs(coll.position.x - bp.x);
        const dz = Math.abs(coll.position.z - bp.z);
        return dx < 28 && dz < 28;
      }).map((coll) => (
        <Collectible key={coll.id} type={coll.type} position={coll.position} />
      ))}

      {/* Moving Obstacles (filtered by distance to ball) */}
      {obstacles.filter((obs) => {
        if (!sphereRef.current) return true;
        const bp = sphereRef.current.position;
        const dx = Math.abs(obs.position.x - bp.x);
        const dz = Math.abs(obs.position.z - bp.z);
        return dx < 28 && dz < 28;
      }).map((obs) => (
        <mesh key={obs.id} position={obs.position} castShadow receiveShadow>
          <boxGeometry args={[0.5, 0.4, 0.5]} />
          <meshStandardMaterial color="#d32f2f" roughness={0.1} metalness={0.8} />
        </mesh>
      ))}

      {/* Floating Billboard text notifications */}
      {floatingTexts.map((txt) => (
        <FloatingText key={txt.id} id={txt.id} position={txt.position} content={txt.content} color={txt.color} />
      ))}
    </>
  );
}
