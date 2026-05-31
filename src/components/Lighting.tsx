import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameState } from '../hooks/useGameState';
import { LEVELS } from '../game/constants';
import { sphereRef } from '../game/refs';

export default function Lighting() {
  const { scene } = useThree();
  const currentLevel = useGameState((state) => state.currentLevel);
  const gameMode = useGameState((state) => state.gameMode);
  
  // Custom theme properties based on level or endless
  const theme = useMemo(() => {
    if (gameMode === 'endless') {
      return {
        ambientColor: '#ffffff',
        ambientIntensity: 0.6,
        dirColor: '#ffffff',
        dirIntensity: 0.8,
        dirPos: [5, 12, 5] as [number, number, number]
      };
    }
    
    const lvl = LEVELS.find(l => l.levelNumber === currentLevel) || LEVELS[0];
    switch (lvl.theme) {
      case 'sky-islands':
        return {
          ambientColor: '#e0f7fa',
          ambientIntensity: 0.7,
          dirColor: '#ffffff',
          dirIntensity: 1.0,
          dirPos: [10, 20, 10] as [number, number, number]
        };
      case 'bioluminescent-forest':
        return {
          ambientColor: '#004d40',
          ambientIntensity: 0.5,
          dirColor: '#80cbc4',
          dirIntensity: 0.8,
          dirPos: [5, 15, 5] as [number, number, number]
        };
      case 'crystal-cavern':
        return {
          ambientColor: '#e1bee7',
          ambientIntensity: 0.4,
          dirColor: '#80deea',
          dirIntensity: 0.8,
          dirPos: [5, 15, 10] as [number, number, number]
        };
      case 'ancient-machine':
        return {
          ambientColor: '#4e342e',
          ambientIntensity: 0.5,
          dirColor: '#ffb74d',
          dirIntensity: 1.0,
          dirPos: [10, 20, 5] as [number, number, number]
        };
      case 'ocean-paradise':
        return {
          ambientColor: '#e0f7fa',
          ambientIntensity: 0.8,
          dirColor: '#ffffff',
          dirIntensity: 1.2,
          dirPos: [12, 24, 12] as [number, number, number]
        };
      case 'neon-metropolis':
        return {
          ambientColor: '#ba68c8',
          ambientIntensity: 0.3,
          dirColor: '#00e5ff',
          dirIntensity: 0.8,
          dirPos: [10, 20, 10] as [number, number, number]
        };
      case 'countryside-village':
        return {
          ambientColor: '#ffcc80',
          ambientIntensity: 0.6,
          dirColor: '#ff7043',
          dirIntensity: 1.1,
          dirPos: [15, 20, 8] as [number, number, number]
        };
      case 'football-stadium':
        return {
          ambientColor: '#c8e6c9',
          ambientIntensity: 0.7,
          dirColor: '#ffffff',
          dirIntensity: 1.3,
          dirPos: [5, 25, 5] as [number, number, number]
        };
      default:
        return {
          ambientColor: '#ffffff',
          ambientIntensity: 0.6,
          dirColor: '#ffffff',
          dirIntensity: 0.9,
          dirPos: [10, 20, 10] as [number, number, number]
        };
    }
  }, [currentLevel, gameMode]);

  const lightRef = useRef<THREE.DirectionalLight>(null);

  useEffect(() => {
    const target = lightRef.current?.target;
    if (!target) return;

    scene.add(target);
    return () => {
      scene.remove(target);
    };
  }, [scene]);

  // Dynamic light centering keeps the shadow camera focused around the visible gameplay area.
  useFrame(() => {
    if (lightRef.current && sphereRef.current) {
      const bp = sphereRef.current.position;
      lightRef.current.position.set(bp.x + theme.dirPos[0], bp.y + theme.dirPos[1], bp.z + theme.dirPos[2]);
      lightRef.current.target.position.copy(bp);
      lightRef.current.target.updateMatrixWorld();
    }
  });

  return (
    <>
      {/* Ambient Light: Indirect diffuse lighting */}
      <ambientLight color={theme.ambientColor} intensity={theme.ambientIntensity} />
      
      {/* Directional Light: Mimics solar parallel rays & handles shadow calculations */}
      <directionalLight
        ref={lightRef}
        castShadow
        intensity={theme.dirIntensity}
        color={theme.dirColor}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={80}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-bias={-0.0005}
        shadow-normalBias={0.04}
      />
    </>
  );
}
