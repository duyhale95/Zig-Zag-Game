import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createSeededRandom } from '../game/random';

interface CollectibleProps {
  id: string;
  type: 'crystal' | 'rare_crystal' | 'golden_ball';
  position: THREE.Vector3;
}

export default function Collectible({ type, position }: Omit<CollectibleProps, 'id'>) {
  const meshRef = useRef<THREE.Group>(null);
  
  // Hover & spin parameters use a deterministic phase for stable renders.
  const hoverOffset = useMemo(() => {
    const seed =
      Math.abs(Math.round(position.x * 1000)) * 17 +
      Math.abs(Math.round(position.z * 1000)) * 31 +
      type.length * 101;
    return createSeededRandom(seed)() * Math.PI * 2;
  }, [position.x, position.z, type]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const time = state.clock.getElapsedTime();

    // 1. Translation: Vertical floating animation using sine wave
    const floatSpeed = type === 'golden_ball' ? 2.2 : 3.0;
    const floatAmp = type === 'rare_crystal' ? 0.12 : 0.08;
    const floatY = Math.sin(time * floatSpeed + hoverOffset) * floatAmp;
    meshRef.current.position.y = position.y + floatY;

    // 2. Rotation: Constant spinning
    meshRef.current.rotation.y += delta * 2;
    if (type === 'golden_ball') {
      meshRef.current.rotation.x += delta * 0.8;
    }
  });

  // Unique geometries and materials per collectible type
  const renderingProps = useMemo(() => {
    switch (type) {
      case 'rare_crystal':
        // Rare Crystal: Large Octahedron shape
        return {
          geometry: new THREE.OctahedronGeometry(0.24),
          material: new THREE.MeshStandardMaterial({
            color: '#ff9100', // Glowing orange
            metalness: 0.9,
            roughness: 0.05,
            emissive: '#ff6d00',
            emissiveIntensity: 0.8,
          }),
          isDoubleCone: false,
        };

      case 'golden_ball':
        // Golden Ball: Glowing gold sphere
        return {
          geometry: new THREE.SphereGeometry(0.18, 16, 16),
          material: new THREE.MeshStandardMaterial({
            color: '#ffd700', // Gold color
            metalness: 1.0,
            roughness: 0.02,
            emissive: '#ffb300',
            emissiveIntensity: 0.8,
          }),
          isDoubleCone: false,
        };

      case 'crystal':
      default:
        // Standard Crystal: Small Double Cone (octahedral prism)
        return {
          geometry: new THREE.ConeGeometry(0.16, 0.32, 4),
          material: new THREE.MeshStandardMaterial({
            color: '#e040fb', // Magenta crystal
            metalness: 0.2,
            roughness: 0.1,
            emissive: '#aa00ff',
            emissiveIntensity: 0.4,
          }),
          isDoubleCone: true,
        };
    }
  }, [type]);

  return (
    <group ref={meshRef} position={[position.x, position.y, position.z]}>
      {renderingProps.isDoubleCone ? (
        // For crystals, weld two cones base-to-base to make a double-pyramid crystal
        <group>
          <mesh geometry={renderingProps.geometry} material={renderingProps.material} rotation={[0, 0, 0]} castShadow />
          <mesh geometry={renderingProps.geometry} material={renderingProps.material} rotation={[Math.PI, 0, 0]} castShadow />
        </group>
      ) : (
        // For rare crystal and golden ball, render single mesh
        <mesh 
          geometry={renderingProps.geometry} 
          material={renderingProps.material} 
          castShadow 
        />
      )}
    </group>
  );
}
