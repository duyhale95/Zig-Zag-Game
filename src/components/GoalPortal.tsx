import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface GoalPortalProps {
  position: THREE.Vector3;
}

export default function GoalPortal({ position }: GoalPortalProps) {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();

    // 1. Spin Animation (Affine rotation around vertical axis)
    if (outerRingRef.current) {
      outerRingRef.current.rotation.y += delta * 1.5;
      outerRingRef.current.rotation.z = Math.sin(time * 0.5) * 0.2;
    }

    // 2. Pulse Animation (Affine scaling of the portal core)
    if (coreRef.current) {
      const pulseScale = 1.0 + Math.sin(time * 6.0) * 0.08;
      coreRef.current.scale.set(pulseScale, pulseScale, pulseScale);
      coreRef.current.rotation.x += delta * 2.0;
    }
  });

  return (
    <group position={[position.x, position.y + 0.8, position.z]}>
      {/* 3D Outer Ring Frame */}
      <mesh ref={outerRingRef} castShadow receiveShadow>
        <torusGeometry args={[0.7, 0.12, 16, 48]} />
        <meshStandardMaterial
          color="#311b92" // Dark Indigo
          metalness={0.9}
          roughness={0.1}
          emissive="#4a148c"
          emissiveIntensity={0.5}
        />
      </mesh>

      {/* 3D Glowing Core Vortex */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.42, 16, 16]} />
        <meshPhysicalMaterial
          color="#d500f9" // Bright Neon Magenta
          emissive="#d500f9"
          emissiveIntensity={2.5}
          roughness={0.1}
          metalness={0.2}
          transparent
          opacity={0.85}
        />
      </mesh>

      {/* Goal Point Light: Local light source lighting up nearby path tiles */}
      <pointLight color="#d500f9" intensity={4.5} distance={5.0} castShadow />
      
      {/* Platform stand for portal */}
      <mesh position={[0, -0.7, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[0.5, 0.6, 0.2, 16]} />
        <meshStandardMaterial color="#212121" metalness={0.8} roughness={0.3} />
      </mesh>
    </group>
  );
}
