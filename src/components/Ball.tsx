import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameState } from '../hooks/useGameState';
import { SPHERE_RADIUS } from '../game/constants';
import { sphereRef } from '../game/refs';

export default function Ball() {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Game state
  const phase = useGameState((state) => state.phase);
  const skins = useGameState((state) => state.skins);
  const equippedSkinId = useGameState((state) => state.equippedSkinId);

  // Find the active skin configuration
  const activeSkin = useMemo(() => {
    return skins.find((s) => s.id === equippedSkinId) || skins[0];
  }, [skins, equippedSkinId]);

  // Rolling physics: Accumulate rotations using Quaternions (affine rotation composition)
  const rotationQuaternion = useRef(new THREE.Quaternion());
  const prevPosition = useRef(new THREE.Vector3(0, SPHERE_RADIUS, 0));

  // Reset ball orientation when starting a new run
  useEffect(() => {
    if (phase === 'ready' || phase === 'menu') {
      rotationQuaternion.current.set(0, 0, 0, 1);
      if (meshRef.current) {
        meshRef.current.quaternion.copy(rotationQuaternion.current);
      }
      prevPosition.current.set(0, SPHERE_RADIUS, 0);
    }
  }, [phase]);

  useFrame(() => {
    if (phase !== 'playing' && phase !== 'gameover') return;
    if (!meshRef.current || !sphereRef.current) return;

    // Calculate displacement vector (translation)
    const currentPosition = sphereRef.current.position;
    const displacement = currentPosition.clone().sub(prevPosition.current);
    prevPosition.current.copy(currentPosition);

    // Only rotate if the ball has moved significantly
    const distanceMoved = displacement.length();
    if (distanceMoved > 0.0001) {
      // Rotation axis is perpendicular to displacement and vertical Y axis
      const rollAxis = new THREE.Vector3(-displacement.z, 0, displacement.x).normalize();
      
      // Angle = distance / radius (pure rolling constraint)
      const rollAngle = distanceMoved / SPHERE_RADIUS;
      
      // Perform quaternion multiplication to combine incremental rotation
      const incrementalRotation = new THREE.Quaternion().setFromAxisAngle(rollAxis, rollAngle);
      rotationQuaternion.current.premultiply(incrementalRotation);
      meshRef.current.quaternion.copy(rotationQuaternion.current);
    }
  });


  // Procedural Textures to avoid dependency on external image assets
  const marbleTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Background
      ctx.fillStyle = '#f5f5f5';
      ctx.fillRect(0, 0, 256, 256);
      // Veins
      ctx.strokeStyle = '#bdbdbd';
      ctx.lineWidth = 3;
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.moveTo(Math.random() * 256, 0);
        ctx.bezierCurveTo(
          Math.random() * 256, 80,
          Math.random() * 256, 160,
          Math.random() * 256, 256
        );
        ctx.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }, []);

  const lavaTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ff3d00';
      ctx.fillRect(0, 0, 256, 256);
      
      // Lava cracks
      ctx.fillStyle = '#ffea00';
      for (let i = 0; i < 30; i++) {
        ctx.beginPath();
        ctx.arc(Math.random() * 256, Math.random() * 256, Math.random() * 20 + 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#3e2723';
      for (let i = 0; i < 20; i++) {
        ctx.beginPath();
        ctx.arc(Math.random() * 256, Math.random() * 256, Math.random() * 15 + 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return new THREE.CanvasTexture(canvas);
  }, []);

  // Material selection based on skin type (MeshStandardMaterial & MeshPhysicalMaterial)
  const material = useMemo(() => {
    if (activeSkin.category === 'basic') {
      return new THREE.MeshStandardMaterial({
        color: activeSkin.value,
        metalness: activeSkin.metalness ?? 0.5,
        roughness: activeSkin.roughness ?? 0.5,
      });
    }

    if (activeSkin.category === 'texture') {
      switch (activeSkin.value) {
        case 'marble':
          return new THREE.MeshStandardMaterial({
            map: marbleTexture,
            roughness: 0.1,
            metalness: 0.1,
          });
        case 'metal':
          return new THREE.MeshStandardMaterial({
            color: '#c0c0c0',
            metalness: 0.95,
            roughness: 0.15,
          });
        case 'lava':
          return new THREE.MeshStandardMaterial({
            map: lavaTexture,
            emissive: '#e65100',
            emissiveIntensity: 1.5,
            roughness: 0.7,
            metalness: 0.1,
          });
        case 'ice':
          // MeshPhysicalMaterial demonstrates advanced WebGL refraction/transmission properties
          return new THREE.MeshPhysicalMaterial({
            color: '#b3e5fc',
            metalness: 0.0,
            roughness: 0.1,
            transparent: true,
            opacity: 0.75,
            transmission: 0.9,
            ior: 1.31 // Refraction index of ice
          });
        default:
          return new THREE.MeshStandardMaterial({ color: '#888888' });
      }
    }

    // Default material fallback for custom model category
    return new THREE.MeshStandardMaterial({
      color: '#ffffff',
      metalness: 0.8,
      roughness: 0.2,
    });
  }, [activeSkin, marbleTexture, lavaTexture]);

  // Render correct geometry based on equipped skin model type
  const renderGeometry = () => {
    if (activeSkin.category !== 'model') {
      return <sphereGeometry args={[SPHERE_RADIUS, 32, 32]} />;
    }

    switch (activeSkin.value) {
      case 'cube':
        return <boxGeometry args={[SPHERE_RADIUS * 1.5, SPHERE_RADIUS * 1.5, SPHERE_RADIUS * 1.5]} />;
      case 'crystal':
        return <octahedronGeometry args={[SPHERE_RADIUS * 1.4]} />;
      case 'ufo':
        // A UFO is represented by a flattened sphere inside a cylinder ring
        return <sphereGeometry args={[SPHERE_RADIUS, 16, 16]} />;
      case 'star':
        return <torusKnotGeometry args={[SPHERE_RADIUS * 0.9, 0.08, 64, 8, 2, 3]} />;
      default:
        return <sphereGeometry args={[SPHERE_RADIUS, 32, 32]} />;
    }
  };

  return (
    <group ref={sphereRef} position={[0, SPHERE_RADIUS, 0]}>
      {/* Mesh component integrates geometry, material and transforms (Translation and Rotation) */}
      <mesh ref={meshRef} castShadow receiveShadow material={material}>
        {renderGeometry()}
        
        {/* Render a ring for UFO skin to demonstrate composite hierarchical geometry */}
        {activeSkin.id === 'skin_ufo' && (
          <mesh castShadow receiveShadow rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[SPHERE_RADIUS * 1.5, 0.06, 8, 24]} />
            <meshStandardMaterial color="#00e5ff" metalness={0.9} roughness={0.1} />
          </mesh>
        )}
      </mesh>
      
      {/* Emissive particle ring when UFO skin is equipped */}
      {activeSkin.id === 'skin_ufo' && (
        <pointLight position={[0, -0.2, 0]} color="#00e5ff" intensity={1.5} distance={2.0} />
      )}
    </group>
  );
}
