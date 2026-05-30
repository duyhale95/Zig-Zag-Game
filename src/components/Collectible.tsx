import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface CollectibleProps {
  id: string;
  type: 'gem' | 'coin';
  position: THREE.Vector3;
}

export default function Collectible({ type, position }: Omit<CollectibleProps, 'id'>) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Hover & spin parameters (Affine transformations)
  const hoverOffsetRef = useRef(Math.random() * Math.PI * 2); // Random initial phase

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const time = state.clock.getElapsedTime();

    // 1. Translation: Vertical floating animation using sine wave
    const floatY = Math.sin(time * 3 + hoverOffsetRef.current) * 0.1;
    meshRef.current.position.y = position.y + floatY;

    // 2. Rotation: Constant spinning around the vertical Y-axis
    meshRef.current.rotation.y += delta * 2;
  });

  // Unique geometries and materials per collectible type
  const geometry = useMemo(() => {
    if (type === 'coin') {
      // Coin: Flat thin cylinder (rotated 90deg to roll)
      return new THREE.CylinderGeometry(0.24, 0.24, 0.06, 16);
    } else {
      // Gem: Octahedral prism (cone geometry base-to-base is drawn inside group)
      return new THREE.ConeGeometry(0.18, 0.35, 4);
    }
  }, [type]);

  const material = useMemo(() => {
    if (type === 'coin') {
      return new THREE.MeshStandardMaterial({
        color: '#ffd700', // Gold color
        metalness: 0.9,
        roughness: 0.1,
        emissive: '#ffd700',
        emissiveIntensity: 0.2,
      });
    } else {
      return new THREE.MeshStandardMaterial({
        color: '#e040fb', // Magenta gem
        metalness: 0.2,
        roughness: 0.1,
        emissive: '#aa00ff',
        emissiveIntensity: 0.3,
      });
    }
  }, [type]);

  return (
    <group>
      {type === 'gem' ? (
        // For gems, weld two cones base-to-base to make a double-pyramid crystal
        <group ref={meshRef as any} position={position}>
          <mesh geometry={geometry} material={material} rotation={[0, 0, 0]} castShadow />
          <mesh geometry={geometry} material={material} rotation={[Math.PI, 0, 0]} castShadow />
          <pointLight color="#e040fb" intensity={0.5} distance={1.5} />
        </group>
      ) : (
        // For coins, render a single rotated cylinder
        <group ref={meshRef as any} position={position}>
          <mesh geometry={geometry} material={material} rotation={[Math.PI / 2, 0, 0]} castShadow />
          <pointLight color="#ffd700" intensity={0.4} distance={1.2} />
        </group>
      )}
    </group>
  );
}
