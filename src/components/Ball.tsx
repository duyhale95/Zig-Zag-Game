import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameState } from '../hooks/useGameState';
import { SPHERE_RADIUS } from '../game/constants';
import { sphereRef } from '../game/refs';
import { createSeededRandom } from '../game/random';

export default function Ball() {
  const meshRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  
  // Game state
  const phase = useGameState((state) => state.phase);
  const skins = useGameState((state) => state.skins);
  const equippedSkinId = useGameState((state) => state.equippedSkinId);
  const equippedTrailId = useGameState((state) => state.equippedTrailId);
  const premiumTrailColor = useGameState((state) => state.premiumTrailColor);
  const premiumGlowColor = useGameState((state) => state.premiumGlowColor);

  // Find the active skin configuration
  const activeSkin = useMemo(() => {
    return skins.find((s) => s.id === equippedSkinId) || skins[0];
  }, [skins, equippedSkinId]);

  // Rolling physics: Accumulate rotations using Quaternions
  const rotationQuaternion = useRef(new THREE.Quaternion());
  const prevPosition = useRef(new THREE.Vector3(0, SPHERE_RADIUS, 0));

  // Trail coordinate tracking history (up to 8 steps)
  const TRAIL_LENGTH = 8;
  const trailPositions = useRef<THREE.Vector3[]>([]);
  const trailMeshes = useRef<(THREE.Mesh | null)[]>([]);

  // Bind sphereRef to groupRef on mount
  useEffect(() => {
    sphereRef.current = groupRef.current;
    return () => {
      sphereRef.current = null;
    };
  }, []);

  // Reset ball orientation and trails when starting a new run
  useEffect(() => {
    if (phase === 'ready' || phase === 'menu') {
      rotationQuaternion.current.set(0, 0, 0, 1);
      if (meshRef.current) {
        meshRef.current.quaternion.copy(rotationQuaternion.current);
      }
      prevPosition.current.set(0, SPHERE_RADIUS, 0);
      trailPositions.current = [];
      
      // Hide all trail parts initially
      trailMeshes.current.forEach((m) => {
        if (m) {
          m.position.set(0, -999, 0); // Hide off-screen
          if (m.material) {
            (m.material as THREE.Material).opacity = 0;
          }
        }
      });
    }
  }, [phase]);

  useFrame((state) => {
    if (phase !== 'playing' && phase !== 'gameover') return;
    if (!meshRef.current || !sphereRef.current) return;

    // Calculate displacement vector (translation)
    const currentPosition = sphereRef.current.position;
    const displacement = currentPosition.clone().sub(prevPosition.current);
    
    // Only update rotation & trail if the ball has moved significantly
    const distanceMoved = displacement.length();
    if (distanceMoved > 0.0001) {
      prevPosition.current.copy(currentPosition);

      // 1. Ball Rotations (Rolling Physics)
      const rollAxis = new THREE.Vector3(-displacement.z, 0, displacement.x).normalize();
      const rollAngle = distanceMoved / SPHERE_RADIUS;
      
      const incrementalRotation = new THREE.Quaternion().setFromAxisAngle(rollAxis, rollAngle);
      rotationQuaternion.current.premultiply(incrementalRotation);
      meshRef.current.quaternion.copy(rotationQuaternion.current);

      // 2. Trail updates: Record a trailing dot when moved a minimum spacing
      const lastRecorded = trailPositions.current[0];
      if (!lastRecorded || lastRecorded.distanceTo(currentPosition) > 0.32) {
        trailPositions.current.unshift(currentPosition.clone());
        if (trailPositions.current.length > TRAIL_LENGTH) {
          trailPositions.current.pop();
        }
      }
    }

    // 3. Animate the trail meshes (fade size & opacity imperatively)
    const time = state.clock.getElapsedTime();
    trailMeshes.current.forEach((m, idx) => {
      if (!m) return;
      const pos = trailPositions.current[idx];
      const mat = m.material as THREE.MeshBasicMaterial;

      if (pos && equippedTrailId !== 'trail_none') {
        // Place trail slightly below center to hug path tiles
        m.position.copy(pos);
        m.position.y -= 0.1;

        // Fading scale and opacity calculations
        const factor = 1.0 - idx / TRAIL_LENGTH;
        const pulse = 1.0 + Math.sin(time * 12.0 + idx) * 0.1;
        const currentScale = factor * 0.7 * pulse;
        m.scale.set(currentScale, currentScale, currentScale);

        // Apply color profiles depending on active trail ID
        mat.transparent = true;
        mat.opacity = factor * 0.75;
        
        switch (equippedTrailId) {
          case 'trail_fire':
            mat.color.set(idx % 2 === 0 ? '#ff3d00' : '#ffab00'); // Orange / Yellow sparks
            break;
          case 'trail_ice':
            mat.color.set('#00e5ff'); // Frozen Cyan
            break;
          case 'trail_crystal':
            mat.color.set('#e040fb'); // Glowing purple
            break;
          case 'trail_neon':
            // Glow color overridden by custom color option or default neon green
            mat.color.set(premiumTrailColor || '#00e676');
            break;
          case 'trail_galaxy':
            mat.color.set(idx % 3 === 0 ? '#d500f9' : idx % 3 === 1 ? '#00e5ff' : '#ffffff');
            break;
          default:
            mat.color.set('#ffffff');
        }
      } else {
        mat.opacity = 0;
        m.position.set(0, -999, 0); // Hide
      }
    });
  });

  // 4. Procedural Textures Generator (Zero HTTP image asset loading overhead)
  const carbonTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#111111';
      ctx.fillRect(0, 0, 8, 8);
      ctx.fillRect(8, 8, 8, 8);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(8, 8);
    return tex;
  }, []);

  const marbleTexture = useMemo(() => {
    const rand = createSeededRandom(101);
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#fcf8f2';
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = '#dfd5c6';
      ctx.lineWidth = 3;
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.moveTo(rand() * 256, 0);
        ctx.bezierCurveTo(rand() * 256, 80, rand() * 256, 160, rand() * 256, 256);
        ctx.stroke();
      }
    }
    return new THREE.CanvasTexture(canvas);
  }, []);

  const galaxyTexture = useMemo(() => {
    const rand = createSeededRandom(202);
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#0a0015';
      ctx.fillRect(0, 0, 128, 128);
      const grad = ctx.createRadialGradient(64, 64, 5, 64, 64, 60);
      grad.addColorStop(0, '#ea80fc');
      grad.addColorStop(0.5, '#00e5ff');
      grad.addColorStop(1, '#000000');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(64, 64, 60, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 35; i++) {
        ctx.fillRect(rand() * 128, rand() * 128, 1.5, 1.5);
      }
    }
    return new THREE.CanvasTexture(canvas);
  }, []);

  const footballTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 3;
      const step = 64;
      for (let x = 0; x <= 256; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 256);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, x);
        ctx.lineTo(256, x);
        ctx.stroke();
      }
      ctx.fillStyle = '#222222';
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if ((r + c) % 2 === 1) {
            ctx.fillRect(c * step + 16, r * step + 16, 32, 32);
          }
        }
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }, []);

  const circuitTexture = useMemo(() => {
    const rand = createSeededRandom(303);
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#0f2a1d';
      ctx.fillRect(0, 0, 128, 128);
      ctx.strokeStyle = '#ffb300';
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        const y = rand() * 128;
        ctx.moveTo(0, y);
        ctx.lineTo(rand() * 64, y);
        ctx.lineTo(rand() * 128, y + (rand() > 0.5 ? 20 : -20));
        ctx.stroke();
      }
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(32, 32, 24, 24);
      ctx.fillStyle = '#ffb300';
      ctx.fillRect(36, 36, 16, 16);
    }
    return new THREE.CanvasTexture(canvas);
  }, []);

  const woodTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#8d6e63';
      ctx.fillRect(0, 0, 128, 128);
      ctx.strokeStyle = '#5d4037';
      ctx.lineWidth = 3;
      for (let r = 10; r < 140; r += 14) {
        ctx.beginPath();
        ctx.arc(64, 64, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    return new THREE.CanvasTexture(canvas);
  }, []);

  const stoneTexture = useMemo(() => {
    const rand = createSeededRandom(505);
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#78909c';
      ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#455a64';
      for (let i = 0; i < 150; i++) {
        ctx.fillRect(rand() * 128, rand() * 128, 2, 2);
      }
    }
    return new THREE.CanvasTexture(canvas);
  }, []);

  const lavaTexture = useMemo(() => {
    const rand = createSeededRandom(606);
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#d84315';
      ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#ff8f00';
      for (let i = 0; i < 15; i++) {
        ctx.beginPath();
        ctx.arc(rand() * 128, rand() * 128, rand() * 15 + 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#212121';
      for (let i = 0; i < 12; i++) {
        ctx.beginPath();
        ctx.arc(rand() * 128, rand() * 128, rand() * 8 + 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return new THREE.CanvasTexture(canvas);
  }, []);

  // 5. Materials Selection (Standard & Physical Materials)
  const material = useMemo(() => {
    if (activeSkin.category === 'color') {
      return new THREE.MeshStandardMaterial({
        color: activeSkin.value,
        metalness: activeSkin.metalness ?? 0.8,
        roughness: activeSkin.roughness ?? 0.2,
      });
    }

    if (activeSkin.category === 'material') {
      switch (activeSkin.id) {
        case 'skin_metal':
          return new THREE.MeshStandardMaterial({
            color: '#dcdcdc',
            metalness: 1.0,
            roughness: 0.05
          });
        case 'skin_ice_mat':
          return new THREE.MeshStandardMaterial({
            color: '#e0f7fa',
            metalness: 0.1,
            roughness: 0.1,
            transparent: true,
            opacity: 0.7
          });
        case 'skin_lava_mat':
          return new THREE.MeshStandardMaterial({
            map: lavaTexture,
            emissive: '#d84315',
            emissiveIntensity: 1.8,
            roughness: 0.7
          });
        case 'skin_crystal_mat':
          return new THREE.MeshStandardMaterial({
            color: '#ea80fc',
            metalness: 0.2,
            roughness: 0.1,
            transparent: true,
            opacity: 0.8
          });
        case 'skin_carbon_mat':
          return new THREE.MeshStandardMaterial({
            color: '#2d2d2d',
            map: carbonTexture,
            metalness: 0.6,
            roughness: 0.4
          });
        case 'skin_neon_mat':
          return new THREE.MeshStandardMaterial({
            color: '#00e5ff',
            emissive: '#00e5ff',
            emissiveIntensity: 3.0,
            roughness: 0.1
          });
        default:
          return new THREE.MeshStandardMaterial({ color: '#888888' });
      }
    }

    if (activeSkin.category === 'texture') {
      switch (activeSkin.value) {
        case 'football':
          return new THREE.MeshStandardMaterial({ map: footballTexture, roughness: 0.4 });
        case 'marble':
          return new THREE.MeshStandardMaterial({ map: marbleTexture, roughness: 0.1, metalness: 0.1 });
        case 'galaxy':
          return new THREE.MeshStandardMaterial({ map: galaxyTexture, emissive: '#ea80fc', emissiveIntensity: 0.6, roughness: 0.2 });
        case 'circuit':
          return new THREE.MeshStandardMaterial({ map: circuitTexture, roughness: 0.3, metalness: 0.5 });
        case 'wood':
          return new THREE.MeshStandardMaterial({ map: woodTexture, roughness: 0.7 });
        case 'stone':
          return new THREE.MeshStandardMaterial({ map: stoneTexture, roughness: 0.8 });
        default:
          return new THREE.MeshStandardMaterial({ color: '#888888' });
      }
    }

    return new THREE.MeshStandardMaterial({ color: '#888888' });
  }, [activeSkin, carbonTexture, marbleTexture, galaxyTexture, footballTexture, circuitTexture, woodTexture, stoneTexture, lavaTexture]);

  return (
    <group ref={groupRef} position={[0, SPHERE_RADIUS, 0]}>
      {/* Principal rolling ball mesh */}
      <mesh ref={meshRef} castShadow receiveShadow material={material}>
        <sphereGeometry args={[SPHERE_RADIUS, 32, 32]} />
      </mesh>
      
      {/* Dynamically simulated local light source inside group */}
      {equippedTrailId !== 'trail_none' && (
        <pointLight
          position={[0, 0, 0]}
          color={equippedTrailId === 'trail_neon' ? (premiumGlowColor || '#00e676') : (equippedTrailId === 'trail_fire' ? '#ff3d00' : '#00e5ff')}
          intensity={1.8}
          distance={2.5}
        />
      )}

      {/* Render 3D coordinate trails */}
      {Array.from({ length: TRAIL_LENGTH }).map((_, i) => (
        <mesh key={i} ref={(el) => (trailMeshes.current[i] = el)}>
          <sphereGeometry args={[SPHERE_RADIUS * 0.7, 8, 8]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}
