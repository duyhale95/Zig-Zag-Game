import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { physicsRef } from '../game/refs';
import { useGameState } from '../hooks/useGameState';
import { createSeededRandom } from '../game/random';

interface GoalPortalProps {
  position: THREE.Vector3;
}

export default function GoalPortal({ position }: GoalPortalProps) {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const pointsRef = useRef<THREE.Points>(null);
  const resetRandRef = useRef(createSeededRandom(909));

  const equippedPortalId = useGameState((state) => state.equippedPortalId);

  // Setup Portal sparks particle coordinate buffers
  const SPARKS_COUNT = 12;
  const [positions, speeds] = useMemo(() => {
    const rand = createSeededRandom(808);
    const pos = new Float32Array(SPARKS_COUNT * 3);
    const spds = new Float32Array(SPARKS_COUNT);
    for (let i = 0; i < SPARKS_COUNT; i++) {
      pos[i * 3 + 0] = (rand() - 0.5) * 0.9;
      pos[i * 3 + 1] = rand() * 2.0 - 0.7; // Vertical height
      pos[i * 3 + 2] = (rand() - 0.5) * 0.9;
      spds[i] = 0.4 + rand() * 0.6; // Speed float up
    }
    return [pos, spds];
  }, []);

  // Determine portal color theme based on equipped style
  const portalColors = useMemo(() => {
    switch (equippedPortalId) {
      case 'portal_ancient':
        return { frame: '#8d6e63', core: '#ffe082', sparks: '#ffe082', glow: '#ffe082' };
      case 'portal_crystal':
        return { frame: '#4a148c', core: '#00e5ff', sparks: '#00e5ff', glow: '#00e5ff' };
      case 'portal_ocean':
        return { frame: '#006064', core: '#00e5ff', sparks: '#00e5ff', glow: '#00e5ff' };
      case 'portal_cyber':
        return { frame: '#1a1a1a', core: '#d500f9', sparks: '#ff007f', glow: '#d500f9' };
      case 'portal_football':
        return { frame: '#2e7d32', core: '#ffd700', sparks: '#ffd700', glow: '#ffd700' };
      default: // default magenta portal
        return { frame: '#311b92', core: '#d500f9', sparks: '#ea80fc', glow: '#d500f9' };
    }
  }, [equippedPortalId]);

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();
    const isEntering = physicsRef.enteringPortal;

    // 1. Dual contra-rotating rings
    const ringSpeedMultiplier = isEntering ? 5.0 : 1.0;
    if (outerRingRef.current) {
      outerRingRef.current.rotation.y += delta * 1.5 * ringSpeedMultiplier;
      outerRingRef.current.rotation.z = Math.sin(time * 0.5) * 0.2;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.y -= delta * 2.2 * ringSpeedMultiplier;
      innerRingRef.current.rotation.x = Math.cos(time * 0.6) * 0.25;
    }

    // 2. Pulse Animation (Affine core scaling)
    if (coreRef.current) {
      const pulseSpeed = isEntering ? 16.0 : 6.0;
      const pulseAmp = isEntering ? 0.2 : 0.08;
      const pulseScale = 1.0 + Math.sin(time * pulseSpeed) * pulseAmp;
      coreRef.current.scale.set(pulseScale, pulseScale, pulseScale);
      coreRef.current.rotation.y += delta * 3.0;

      // Animate core emissive brightening when entering portal
      const mat = coreRef.current.material as THREE.MeshPhysicalMaterial;
      mat.emissiveIntensity = isEntering ? 8.0 : 2.5;
    }

    // 3. Animate rising spark particles
    if (pointsRef.current) {
      const geo = pointsRef.current.geometry;
      const posAttr = geo.getAttribute('position') as THREE.BufferAttribute;

      for (let i = 0; i < SPARKS_COUNT; i++) {
        let py = posAttr.getY(i);
        py += speeds[i] * delta * (isEntering ? 3.0 : 1.0);

        // Reset to bottom if drifted too high
        if (py > 1.2) {
          const rand = resetRandRef.current;
          py = -0.7;
          posAttr.setX(i, (rand() - 0.5) * 0.9);
          posAttr.setZ(i, (rand() - 0.5) * 0.9);
        }

        posAttr.setY(i, py);
      }
      posAttr.needsUpdate = true;
    }
  });

  return (
    <group position={[position.x, position.y + 0.8, position.z]}>
      {/* 3D Outer Ring Frame */}
      <mesh ref={outerRingRef} castShadow receiveShadow>
        <torusGeometry args={[0.7, 0.09, 16, 48]} />
        <meshStandardMaterial
          color={portalColors.frame}
          metalness={0.9}
          roughness={0.1}
          emissive={portalColors.frame}
          emissiveIntensity={0.4}
        />
      </mesh>

      {/* 3D Inner Contra-Rotating Ring */}
      <mesh ref={innerRingRef} castShadow receiveShadow>
        <torusGeometry args={[0.54, 0.05, 12, 36]} />
        <meshStandardMaterial
          color={portalColors.core}
          metalness={0.8}
          roughness={0.15}
          emissive={portalColors.core}
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* 3D Glowing Core Vortex */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.36, 16, 16]} />
        <meshPhysicalMaterial
          color={portalColors.core}
          emissive={portalColors.glow}
          emissiveIntensity={2.5}
          roughness={0.1}
          metalness={0.2}
          transparent
          opacity={0.85}
        />
      </mesh>

      {/* Rising Spark Points */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.07}
          color={portalColors.sparks}
          transparent
          opacity={0.7}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Goal Point Light: Local light source lighting up nearby path tiles */}
      <pointLight color={portalColors.glow} intensity={physicsRef.enteringPortal ? 5.5 : 2.5} distance={4.5} />
      
      {/* Platform stand for portal */}
      <mesh position={[0, -0.7, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[0.5, 0.6, 0.2, 16]} />
        <meshStandardMaterial color="#212121" metalness={0.8} roughness={0.3} />
      </mesh>
    </group>
  );
}
