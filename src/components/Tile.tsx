import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameState } from '../hooks/useGameState';
import { LEVELS, TILE_DEPTH } from '../game/constants';
import type { LevelTheme } from '../game/types';

interface TileProps {
  id: string;
  position: THREE.Vector3;
  status: 'active' | 'falling';
  width: number;
}

export default function Tile({ position, status, width }: Omit<TileProps, 'id'>) {
  const groupRef = useRef<THREE.Group>(null);
  
  const currentLevel = useGameState((state) => state.currentLevel);
  const gameMode = useGameState((state) => state.gameMode);
  
  // Track falling animation locally to avoid React state triggers on every frame
  const localY = useRef(position.y);
  const fallVelocity = useRef(0);

  // Sync state position changes (e.g. on reset)
  useEffect(() => {
    localY.current = position.y;
    fallVelocity.current = 0;
    if (groupRef.current) {
      groupRef.current.position.y = position.y;
    }
  }, [position]);

  // Handle falling updates imperatively
  useFrame((_, delta) => {
    if (status === 'falling') {
      // Constant linear velocity matching the original game (y -= 16 * delta)
      localY.current -= 16 * delta;
      
      if (groupRef.current) {
        groupRef.current.position.y = localY.current;
      }
    }
  });

  // Level theme detection
  const theme = useMemo<LevelTheme>(() => {
    if (gameMode === 'endless') {
      return 'neon-city'; // Use neon-city style as default for endless
    }
    const lvl = LEVELS.find(l => l.levelNumber === currentLevel) || LEVELS[0];
    return lvl.theme;
  }, [currentLevel, gameMode]);

  // Create customized materials per theme to showcase advanced shader properties
  const material = useMemo(() => {
    const defaultColor = '#5c6bc0';

    switch (theme) {
      case 'grassland':
        return new THREE.MeshStandardMaterial({
          color: '#8d6e63', // earthy dirt block base
          roughness: 0.8,
          metalness: 0.1,
        });
      case 'desert':
        return new THREE.MeshStandardMaterial({
          color: '#ffcc80', // bright yellow sandstone
          roughness: 0.9,
          metalness: 0.05,
        });
      case 'snow':
        // Physical glacier ice look
        return new THREE.MeshPhysicalMaterial({
          color: '#e0f7fa',
          roughness: 0.1,
          metalness: 0.1,
          transparent: true,
          opacity: 0.9,
          transmission: 0.5,
          thickness: 1.0,
        });
      case 'volcano':
        return new THREE.MeshStandardMaterial({
          color: '#212121', // obsidian rock
          roughness: 0.6,
          metalness: 0.5,
          emissive: '#bf360c', // glowing red base
          emissiveIntensity: 0.3,
        });
      case 'neon-city':
        return new THREE.MeshStandardMaterial({
          color: '#0d0d0d', // dark carbon slab
          roughness: 0.2,
          metalness: 0.9,
        });
      case 'space-station':
        return new THREE.MeshStandardMaterial({
          color: '#263238', // steel plate
          metalness: 0.8,
          roughness: 0.3,
        });
      case 'cyber-world':
        return new THREE.MeshStandardMaterial({
          color: '#000000',
          roughness: 1.0,
          metalness: 0.0,
        });
      case 'ancient-temple':
        return new THREE.MeshStandardMaterial({
          color: '#6d4c41', // mossy stonework
          roughness: 0.95,
          metalness: 0.0,
        });
      case 'crystal-cave':
        return new THREE.MeshPhysicalMaterial({
          color: '#80deea',
          roughness: 0.2,
          metalness: 0.2,
          transparent: true,
          opacity: 0.8,
          transmission: 0.7,
          ior: 1.5,
        });
      case 'final-dimension':
        return new THREE.MeshStandardMaterial({
          color: '#ffb300', // golden pathway
          roughness: 0.1,
          metalness: 0.9,
          emissive: '#ffb300',
          emissiveIntensity: 0.2,
        });
      default:
        return new THREE.MeshStandardMaterial({ color: defaultColor });
    }
  }, [theme]);

  // Determine top rim highlight color
  const rimColor = useMemo(() => {
    switch (theme) {
      case 'grassland': return '#4caf50'; // Green grass top
      case 'desert': return '#ffe082';    // Sandy gold top
      case 'snow': return '#ffffff';      // Pure white snow
      case 'volcano': return '#ff3d00';   // Lava flow
      case 'neon-city': return '#ec407a'; // Neon magenta
      case 'space-station': return '#37474f';
      case 'cyber-world': return '#00e676';
      case 'ancient-temple': return '#8d6e63';
      case 'crystal-cave': return '#e040fb';
      case 'final-dimension': return '#d500f9';
      default: return '#ffffff';
    }
  }, [theme]);

  return (
    <group ref={groupRef} position={[position.x, position.y, position.z]}>
      {/* Principal Tile Body */}
      <mesh
        receiveShadow
        castShadow
        material={material}
      >
        <boxGeometry args={[width, TILE_DEPTH, width]} />
      </mesh>
      
      {/* Decorative top overlay showing layered material rendering */}
      <mesh position={[0, TILE_DEPTH / 2 + 0.005, 0]}>
        <boxGeometry args={[width * 0.96, 0.01, width * 0.96]} />
        <meshStandardMaterial
          color={rimColor}
          emissive={theme === 'neon-city' || theme === 'cyber-world' || theme === 'volcano' ? rimColor : '#000000'}
          emissiveIntensity={1.0}
          roughness={0.4}
        />
      </mesh>
    </group>
  );
}
