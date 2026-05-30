import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameState } from '../hooks/useGameState';
import { CAMERA_OFFSET_X, CAMERA_OFFSET_Y, CAMERA_OFFSET_Z, SPHERE_RADIUS } from '../game/constants';
import { sphereRef } from '../game/refs';

export default function CameraController() {
  const { camera } = useThree();
  const phase = useGameState((state) => state.phase);
  
  const shakeTimer = useRef(0);
  const victoryTimer = useRef(0);
  const lockPosition = useRef(new THREE.Vector3(0, 0, 0));
  
  // Anticipation offset vector for direction lookahead
  const currentAnticipation = useRef(new THREE.Vector3(0, 0, 0));

  // Reset or initialize camera when ready/menu
  useEffect(() => {
    if (phase === 'ready' || phase === 'menu') {
      const initialSphereX = 0;
      const initialSphereY = SPHERE_RADIUS;
      const initialSphereZ = 0;

      camera.position.set(
        initialSphereX - CAMERA_OFFSET_X,
        initialSphereY + CAMERA_OFFSET_Y,
        initialSphereZ + CAMERA_OFFSET_Z
      );
      
      // Look at the diagonal center of the platform
      camera.lookAt(
        new THREE.Vector3(-(CAMERA_OFFSET_X - CAMERA_OFFSET_Z), 0, 0)
      );

      shakeTimer.current = 0;
      victoryTimer.current = 0;
      currentAnticipation.current.set(0, 0, 0);
    }
  }, [phase, camera]);

  useFrame((_state, delta) => {
    const spherePos = sphereRef.current?.position;
    if (!spherePos) return;

    if (phase === 'playing') {
      // Original instant camera position calculation formula
      if (spherePos.y > -40) {
        const movementAverage = (spherePos.x - spherePos.z) / 2;
        camera.position.x = -CAMERA_OFFSET_X + movementAverage;
        camera.position.z = CAMERA_OFFSET_Z - movementAverage;
        camera.position.y = CAMERA_OFFSET_Y + SPHERE_RADIUS;
        
        lockPosition.current.copy(camera.position);
      }
    } 
    else if (phase === 'gameover') {
      // Short and subtle camera shake on game over
      if (shakeTimer.current < 0.4) {
        shakeTimer.current += delta;
        const shakeIntensity = Math.max(0, 0.2 * (1.0 - shakeTimer.current / 0.4));
        
        camera.position.set(
          lockPosition.current.x + (Math.random() - 0.5) * shakeIntensity,
          lockPosition.current.y + (Math.random() - 0.5) * shakeIntensity,
          lockPosition.current.z + (Math.random() - 0.5) * shakeIntensity
        );
      } else {
        // Hold static position after shake completed
        camera.position.copy(lockPosition.current);
      }
    } 
    else if (phase === 'victory') {
      victoryTimer.current += delta;
      
      // Orbit path around the portal / endpoint
      const radius = 6.0;
      const orbitSpeed = 0.8;
      const angle = victoryTimer.current * orbitSpeed;
      
      const targetPos = new THREE.Vector3(
        spherePos.x + Math.sin(angle) * radius,
        spherePos.y + 3.0,
        spherePos.z + Math.cos(angle) * radius
      );
      
      camera.position.lerp(targetPos, delta * 3);
      camera.lookAt(spherePos.x, spherePos.y, spherePos.z);
    }
  });

  return null;
}
