import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameState } from '../hooks/useGameState';
import type { DecorationData } from '../game/types';
import { sphereRef } from '../game/refs';

export default function EnvironmentDetails() {
  const decorations = useGameState((state) => state.decorations || []);
  const gameMode = useGameState((state) => state.gameMode);

  // In endless mode, we don't have static handcrafted level decorations loaded via buildLevel.
  // Instead, we can let Endless mode remain clean, or we can spawn static props alongside the path.
  // For the CG showcase, having static props in Level Mode is the primary goal, so we'll render those.
  if (gameMode === 'endless' || decorations.length === 0) {
    return null;
  }

  // Filter decorations: only render if within 28 units of the ball
  const visibleDecorations = decorations.filter((dec) => {
    if (!sphereRef.current) return true;
    const bp = sphereRef.current.position;
    const dx = Math.abs(dec.position.x - bp.x);
    const dz = Math.abs(dec.position.z - bp.z);
    return dx < 28 && dz < 28;
  });

  return (
    <group>
      {visibleDecorations.map((dec) => (
        <DecorationProp key={dec.id} dec={dec} />
      ))}
    </group>
  );
}

interface DecorationPropProps {
  dec: DecorationData;
}

function DecorationProp({ dec }: DecorationPropProps) {
  const meshRef = useRef<THREE.Group>(null);

  // Add a very subtle rotation/floating effect for specific themes
  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.getElapsedTime();
    if (dec.type === 'crystal-cavern' || dec.type === 'sky-islands' || dec.type === 'bioluminescent-forest') {
      meshRef.current.rotation.y = dec.rotation + time * 0.2;
      meshRef.current.position.y = dec.position.y + Math.sin(time * 1.2 + dec.position.x) * 0.12;
    }
  });

  const renderPropMesh = () => {
    const scaleVec: [number, number, number] = [dec.scale, dec.scale, dec.scale];
    
    switch (dec.type) {
      case 'sky-islands':
        // Floating cloud blob
        return (
          <group scale={scaleVec}>
            <mesh castShadow receiveShadow>
              <dodecahedronGeometry args={[0.45]} />
              <meshStandardMaterial color="#ffffff" roughness={0.95} />
            </mesh>
            <mesh position={[0.22, -0.12, 0.1]} castShadow>
              <dodecahedronGeometry args={[0.3]} />
              <meshStandardMaterial color="#ffffff" roughness={0.95} />
            </mesh>
          </group>
        );

      case 'bioluminescent-forest':
        // Glowing mushrooms group
        return (
          <group scale={scaleVec}>
            {/* Stem */}
            <mesh position={[0, 0.25, 0]} castShadow>
              <cylinderGeometry args={[0.05, 0.07, 0.5, 8]} />
              <meshStandardMaterial color="#eceff1" roughness={0.7} />
            </mesh>
            {/* Cap */}
            <mesh position={[0, 0.5, 0]} castShadow>
              <dodecahedronGeometry args={[0.22, 1]} />
              <meshStandardMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={0.8} roughness={0.2} />
            </mesh>
            <pointLight color="#00e5ff" intensity={0.6} distance={2.0} />
          </group>
        );

      case 'crystal-cavern':
        // Glowing crystals group
        return (
          <group scale={scaleVec}>
            <mesh castShadow receiveShadow>
              <octahedronGeometry args={[0.35]} />
              <meshPhysicalMaterial
                color="#e040fb"
                emissive="#aa00ff"
                emissiveIntensity={1.5}
                roughness={0.15}
                metalness={0.2}
                transparent
                opacity={0.85}
                transmission={0.8}
              />
            </mesh>
            <pointLight color="#e040fb" intensity={0.8} distance={2.5} />
          </group>
        );

      case 'ancient-machine':
        // Spinning gear blocks
        return (
          <group scale={scaleVec}>
            <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.25, 0.25, 0.4, 8]} />
              <meshStandardMaterial color="#455a64" roughness={0.5} metalness={0.8} />
            </mesh>
            <mesh position={[0, 0.45, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <torusGeometry args={[0.26, 0.07, 8, 16]} />
              <meshStandardMaterial color="#ffd700" roughness={0.3} metalness={0.9} />
            </mesh>
          </group>
        );

      case 'ocean-paradise':
        // Palm tree on small sandy mound
        return (
          <group scale={scaleVec}>
            <mesh position={[0, -0.05, 0]} receiveShadow>
              <cylinderGeometry args={[0.6, 0.7, 0.1, 8]} />
              <meshStandardMaterial color="#ffe082" roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.45, 0]} rotation={[0, 0, 0.1]} castShadow>
              <cylinderGeometry args={[0.04, 0.06, 0.9, 8]} />
              <meshStandardMaterial color="#8d6e63" roughness={0.95} />
            </mesh>
            <mesh position={[0.08, 0.9, 0]} rotation={[0.2, 0, 0.1]} castShadow>
              <dodecahedronGeometry args={[0.28]} />
              <meshStandardMaterial color="#2e7d32" roughness={0.7} />
            </mesh>
          </group>
        );

      case 'neon-metropolis':
        // Wireframe glowing towers
        return (
          <group scale={scaleVec}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.5, 1.8, 0.5]} />
              <meshStandardMaterial color="#08080f" roughness={0.25} metalness={0.9} />
            </mesh>
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[0.52, 1.82, 0.52]} />
              <meshBasicMaterial color="#ff007f" wireframe />
            </mesh>
          </group>
        );

      case 'countryside-village':
        // Farm cottage
        return (
          <group scale={scaleVec}>
            <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.55, 0.5, 0.55]} />
              <meshStandardMaterial color="#e0d4c8" roughness={0.95} />
            </mesh>
            <mesh position={[0, 0.6, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[0.48, 0.45, 4]} />
              <meshStandardMaterial color="#bf360c" roughness={0.8} />
            </mesh>
          </group>
        );

      case 'football-stadium':
        // Static audience stands and mini floodlight stand
        return (
          <group scale={scaleVec}>
            <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.7, 0.4, 0.4]} />
              <meshStandardMaterial color="#37474f" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.45, 0]} castShadow>
              <boxGeometry args={[0.66, 0.1, 0.36]} />
              <meshStandardMaterial color="#78909c" roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.9, 0]} castShadow>
              <cylinderGeometry args={[0.03, 0.03, 0.8, 8]} />
              <meshStandardMaterial color="#90a4ae" roughness={0.5} metalness={0.8} />
            </mesh>
            <mesh position={[0, 1.3, 0]}>
              <boxGeometry args={[0.26, 0.16, 0.16]} />
              <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1.5} />
            </mesh>
          </group>
        );

      default:
        return null;
    }
  };

  return (
    <group
      ref={meshRef}
      position={[dec.position.x, dec.position.y, dec.position.z]}
      rotation={[0, dec.rotation, 0]}
    >
      {renderPropMesh()}
    </group>
  );
}
