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
  const lockPosition = useRef(new THREE.Vector3(0, 0, 0));
  const lookTarget = useRef(new THREE.Vector3(-(CAMERA_OFFSET_X - CAMERA_OFFSET_Z), 0, 0));
  const cameraRef = useRef(camera);

  useEffect(() => {
    cameraRef.current = camera;
  }, [camera]);

  // Reset or initialize camera when ready/menu
  useEffect(() => {
    const activeCamera = cameraRef.current;
    if (phase === 'ready' || phase === 'menu') {
      const initialSphereX = 0;
      const initialSphereY = SPHERE_RADIUS;
      const initialSphereZ = 0;

      activeCamera.position.set(
        initialSphereX - CAMERA_OFFSET_X,
        initialSphereY + CAMERA_OFFSET_Y,
        initialSphereZ + CAMERA_OFFSET_Z
      );

      lookTarget.current.set(-(CAMERA_OFFSET_X - CAMERA_OFFSET_Z), 0, 0);
      activeCamera.lookAt(lookTarget.current);
      activeCamera.updateMatrixWorld();

      // Reset camera zoom projection matrix
      const isMobile = window.innerWidth < 768;
      const baseZoom = isMobile ? 40 : 72;
      activeCamera.zoom = baseZoom;
      activeCamera.updateProjectionMatrix();

      shakeTimer.current = 0;
    }
  }, [phase]);

  useFrame((_state, delta) => {
    const activeCamera = cameraRef.current;
    const spherePos = sphereRef.current?.position;
    if (!spherePos) return;

    if (phase === 'playing' || phase === 'victory') {
      // Match the original ZigZag camera: fixed isometric angle, translate along the road axis.
      if (spherePos.y > -40) {
        const movementAverage = (spherePos.x - spherePos.z) / 2;
        activeCamera.position.x = -CAMERA_OFFSET_X + movementAverage;
        activeCamera.position.z = CAMERA_OFFSET_Z - movementAverage;
        activeCamera.position.y = CAMERA_OFFSET_Y + SPHERE_RADIUS;
        activeCamera.updateMatrixWorld();
        
        lockPosition.current.copy(activeCamera.position);
      }
    } 
    else if (phase === 'gameover') {
      // Short and subtle camera shake on game over
      if (shakeTimer.current < 0.4) {
        shakeTimer.current += delta;
        const shakeIntensity = Math.max(0, 0.2 * (1.0 - shakeTimer.current / 0.4));
        
        activeCamera.position.set(
          lockPosition.current.x + (Math.random() - 0.5) * shakeIntensity,
          lockPosition.current.y + (Math.random() - 0.5) * shakeIntensity,
          lockPosition.current.z + (Math.random() - 0.5) * shakeIntensity
        );
      } else {
        activeCamera.position.copy(lockPosition.current);
      }
      activeCamera.lookAt(lookTarget.current);
      activeCamera.updateMatrixWorld();
    }
  });

  return null;
}
