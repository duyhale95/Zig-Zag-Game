import { useEffect, useRef, useCallback } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameState } from '../hooks/useGameState';
import { buildLevel } from '../game/levelData';
import type { LevelData } from '../game/levelData';
import { LEVELS, SPHERE_RADIUS, TILE_DEPTH, FALL_DELAY_SECONDS, OBJECT_REMOVAL_POSITION_Y, GRAVITY, INITIAL_SPEED } from '../game/constants';
import Tile from '../components/Tile';
import Collectible from '../components/Collectible';
import GoalPortal from '../components/GoalPortal';
import FloatingText from '../components/FloatingText';
import confetti from 'canvas-confetti';
import { sphereRef, physicsRef } from '../game/refs';

// Preload audio effects (using standard web audio)
const tapSound = new Audio('sounds/tap.mp3');
const gemSound = new Audio('sounds/gem.mp3');
const uiSound = new Audio('sounds/ui.mp3');
const winSound = new Audio('sounds/win.mp3');
const fallSound = new Audio('sounds/fall.mp3');

export default function LevelMode() {
  const currentLevel = useGameState((state) => state.currentLevel);
  const phase = useGameState((state) => state.phase);
  const setPhase = useGameState((state) => state.setPhase);
  const addPoints = useGameState((state) => state.addPoints);
  const addCoins = useGameState((state) => state.addCoins);
  const soundEnabled = useGameState((state) => state.soundEnabled);
  const paused = useGameState((state) => state.paused);
  const enteringPortal = useGameState((state) => state.enteringPortal);
  const setEnteringPortal = useGameState((state) => state.setEnteringPortal);

  // Entities list
  const tiles = useGameState((state) => state.tiles);
  const setTiles = useGameState((state) => state.setTiles);
  const collectibles = useGameState((state) => state.collectibles);
  const setCollectibles = useGameState((state) => state.setCollectibles);
  const obstacles = useGameState((state) => state.obstacles);
  const setObstacles = useGameState((state) => state.setObstacles);
  const setDecorations = useGameState((state) => state.setDecorations);
  const goalPosition = useGameState((state) => state.goalPosition);
  const setGoalPosition = useGameState((state) => state.setGoalPosition);
  const addFloatingText = useGameState((state) => state.addFloatingText);

  const levelDataRef = useRef<LevelData | null>(null);
  const currentTileIdRef = useRef<string | null>(null);
  const tileLastContactTime = useRef<Record<string, number>>({});
  const tileFallStartTimes = useRef<Record<string, number>>({});
  
  const portalTimer = useRef(0);

  // Play a sound effect if enabled
  const playSound = useCallback((audio: HTMLAudioElement) => {
    if (soundEnabled) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
    }
  }, [soundEnabled]);

  // Load level configuration and build details
  useEffect(() => {
    if (phase === 'ready' || phase === 'menu') {
      const lvlConfig = LEVELS.find((l) => l.levelNumber === currentLevel) || LEVELS[0];
      
      const built = buildLevel(lvlConfig);
      levelDataRef.current = built;
      setGoalPosition(built.goalPosition);

      // Reset states
      setTiles(built.tiles);
      setCollectibles(built.collectibles);
      setObstacles(built.obstacles);
      setDecorations(built.decorations);
      currentTileIdRef.current = null;
      tileLastContactTime.current = {};
      portalTimer.current = 0;
      
      // Reset imperative physics to uniform base speed
      physicsRef.reset(INITIAL_SPEED);
      setEnteringPortal(false);
    }
  }, [currentLevel, phase, setTiles, setCollectibles, setObstacles, setDecorations, setGoalPosition, setEnteringPortal]);

  // Handle player inputs (Tap / Click / Keypress)
  useEffect(() => {
    const handleInput = (e: MouseEvent | KeyboardEvent) => {
      // Filter out UI button clicks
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
        } else if (phase === 'playing' && physicsRef.isOnPlatform && !paused && !enteringPortal) {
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
  }, [phase, addPoints, setPhase, playSound, paused, enteringPortal]);

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();

    if (phase === 'playing' && !paused) {
      // Portal Entry Cinematic Cutscene
      if (enteringPortal) {
        portalTimer.current += delta;
        // Dampen ball velocity to halt it inside portal
        physicsRef.speed = 0;
        physicsRef.velocity.set(0, 0, 0);

        if (portalTimer.current >= 1.5) {
          setEnteringPortal(false);
          setPhase('victory');
        }
        return;
      }

      // Update Level Timer
      useGameState.setState({ levelElapsedTime: useGameState.getState().levelElapsedTime + delta });

      // 1. Calculate velocity & update sphere position (Affine Translation)
      physicsRef.currentDirection.copy(physicsRef.targetDirection);
      const moveDelta = physicsRef.currentDirection
        .clone()
        .multiplyScalar(physicsRef.speed * delta);
      
      if (sphereRef.current) {
        sphereRef.current.position.add(moveDelta);
        physicsRef.velocity.copy(moveDelta.clone().divideScalar(delta));
      }
      
      // Speed increases slowly over time
      physicsRef.speed = Math.min(
        physicsRef.speed + 0.012 * delta,
        10
      );

      // 2. Animate Obstacles (moving hazard blocks)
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
            
            // Collision check: Ball intersects obstacle
            if (sphereRef.current && sphereRef.current.position.distanceTo(updatedPos) < SPHERE_RADIUS + 0.35) {
              playSound(fallSound);
              setPhase('gameover');
            }

            return { ...obs, position: updatedPos };
          })
        );
      }

      // 3. Remastered Crystals, Rare Crystals & Golden Balls Collection
      setCollectibles((prevCollectibles) => {
        const remaining: typeof prevCollectibles = [];
        let collectedAny = false;
        prevCollectibles.forEach((coll) => {
          if (!sphereRef.current) return;
          const dist = sphereRef.current.position.distanceTo(coll.position);
          
          if (dist < SPHERE_RADIUS + 0.3 && physicsRef.isOnPlatform) {
            collectedAny = true;
            playSound(gemSound);
            useGameState.getState().collectCollectible(coll.type);

            if (coll.type === 'crystal') {
              addPoints(1);
              addCoins(1);
              addFloatingText('+1 Crystal', coll.position, '#e040fb');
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
        return collectedAny ? remaining : prevCollectibles;
      });

      // 4. Goal Portal Collision Check (Victory Condition)
      if (levelDataRef.current && sphereRef.current) {
        const distToGoal = sphereRef.current.position.distanceTo(levelDataRef.current.goalPosition);
        if (distToGoal < 0.65) {
          // Trigger Transition
          setEnteringPortal(true);
          physicsRef.enteringPortal = true;
          playSound(winSound);
          
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
          });
        }
      }

      // 5. Physics: Keep Ball on Platform Check (Downwards Gravity support)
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

      // 6. Trigger Tile Fall animation
      setTiles((prevTiles) => {
        let triggerPlatformFall = false;
        
        const nextTiles = prevTiles.map((t) => {
          if (t.status === 'active' && t.id !== currentTileIdRef.current) {
            const lastContact = tileLastContactTime.current[t.id];
            if (lastContact && state.clock.getElapsedTime() - lastContact > FALL_DELAY_SECONDS) {
              delete tileLastContactTime.current[t.id];
              tileFallStartTimes.current[t.id] = state.clock.getElapsedTime();
              
              if (t.id === `tile_level_${currentLevel}_0`) {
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
            if (t.id.startsWith('tile_start_') && t.status === 'active') {
              tileFallStartTimes.current[t.id] = now;
              return { ...t, status: 'falling' as const };
            }
            return t;
          });
        }

        return nextTiles;
      });

      // Clean up tiles that have been falling for more than 2.5s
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

      // Clean up collectibles/obstacles on deleted tiles
      if (removedTileIds.length > 0) {
        setCollectibles((prev) => prev.filter((coll) => !removedTileIds.includes(coll.tileId)));
      }

      // Fall off detection
      if (!localIsOnPlatform) {
        playSound(fallSound);
        setPhase('gameover');
      }
    } 
    else if (phase === 'gameover') {
      if (sphereRef.current && sphereRef.current.position.y > OBJECT_REMOVAL_POSITION_Y) {
        physicsRef.velocity.y -= GRAVITY * delta;
        sphereRef.current.position.addScaledVector(physicsRef.velocity, delta);
      }
    }
  });

  const floatingTexts = useGameState((state) => state.floatingTexts);

  return (
    <>
      {/* Render dynamic Level Tiles (filtered by distance to ball to save draw calls) */}
      {tiles.filter((tile) => {
        if (!sphereRef.current) return true;
        const bp = sphereRef.current.position;
        const dx = Math.abs(tile.position.x - bp.x);
        const dz = Math.abs(tile.position.z - bp.z);
        return dx < 28 && dz < 28;
      }).map((tile) => (
        <Tile key={tile.id} position={tile.position} status={tile.status} width={tile.width} />
      ))}

      {/* Render dynamic Collectibles (filtered by distance to ball) */}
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

      {/* Level Exit Goal Portal */}
      {goalPosition && (
        <GoalPortal position={goalPosition} />
      )}

      {/* Floating Billboard text notifications */}
      {floatingTexts.map((txt) => (
        <FloatingText key={txt.id} id={txt.id} position={txt.position} content={txt.content} color={txt.color} />
      ))}
    </>
  );
}
