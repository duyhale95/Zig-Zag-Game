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

  // Sync state position changes (e.g. on reset)
  useEffect(() => {
    localY.current = position.y;
    if (groupRef.current) {
      groupRef.current.position.copy(position);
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
      return 'neon-metropolis';
    }
    const lvl = LEVELS.find(l => l.levelNumber === currentLevel) || LEVELS[0];
    return lvl.theme;
  }, [currentLevel, gameMode]);

  // Create customized materials per theme to showcase advanced shader properties
  const material = useMemo(() => {
    const defaultColor = '#5c6bc0';

    switch (theme) {
      case 'sky-islands':
        return new THREE.MeshStandardMaterial({
          color: '#e0f7fa',
          roughness: 0.2,
          metalness: 0.1,
        });
      case 'bioluminescent-forest':
        return new THREE.MeshStandardMaterial({
          color: '#1b3024',
          roughness: 0.8,
          metalness: 0.1,
          emissive: '#004d40',
          emissiveIntensity: 0.2,
        });
      case 'crystal-cavern':
        // Standard material with emissive glow instead of physical transmission
        return new THREE.MeshStandardMaterial({
          color: '#311b92',
          roughness: 0.4,
          metalness: 0.2,
          emissive: '#4a148c',
          emissiveIntensity: 0.4,
        });
      case 'ancient-machine':
        return new THREE.MeshStandardMaterial({
          color: '#37474f',
          roughness: 0.4,
          metalness: 0.8,
        });
      case 'ocean-paradise':
        // Optimized transparent standard material
        return new THREE.MeshStandardMaterial({
          color: '#006064',
          roughness: 0.2,
          metalness: 0.1,
          transparent: true,
          opacity: 0.85,
        });
      case 'neon-metropolis':
        return new THREE.MeshStandardMaterial({
          color: '#121212',
          roughness: 0.2,
          metalness: 0.9,
        });
      case 'countryside-village':
        return new THREE.MeshStandardMaterial({
          color: '#8d6e63',
          roughness: 0.9,
          metalness: 0.05,
        });
      case 'football-stadium':
        return new THREE.MeshStandardMaterial({
          color: '#1b5e20', // Green field turf
          roughness: 0.85,
          metalness: 0.0,
        });
      default:
        return new THREE.MeshStandardMaterial({ color: defaultColor });
    }
  }, [theme]);

  // Determine top rim highlight color
  const rimColor = useMemo(() => {
    switch (theme) {
      case 'sky-islands': return '#4dd0e1'; // Sky cyan
      case 'bioluminescent-forest': return '#00e5ff'; // Glowing firefly cyan
      case 'crystal-cavern': return '#e040fb'; // Crystal purple
      case 'ancient-machine': return '#ffb300'; // Machine gold/brass
      case 'ocean-paradise': return '#00e5ff'; // Clear water cyan
      case 'neon-metropolis': return '#ff007f'; // Neon magenta
      case 'countryside-village': return '#ffe082'; // Golden sunset yellow
      case 'football-stadium': return '#ffffff'; // White field chalk lines
      default: return '#ffffff';
    }
  }, [theme]);

  return (
    <group ref={groupRef} position={[position.x, position.y, position.z]}>
      {/* Principal Tile Body */}
      <mesh
        castShadow
        receiveShadow
        material={material}
      >
        <boxGeometry args={[width, TILE_DEPTH, width]} />
      </mesh>
      
      {/* Decorative top overlay showing layered material rendering */}
      <mesh position={[0, TILE_DEPTH / 2 + 0.018, 0]} receiveShadow>
        <boxGeometry args={[width * 0.96, 0.018, width * 0.96]} />
        <meshStandardMaterial
          color={rimColor}
          emissive={theme === 'neon-metropolis' ? rimColor : '#000000'}
          emissiveIntensity={1.0}
          roughness={0.4}
        />
      </mesh>
    </group>
  );
}
