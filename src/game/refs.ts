import * as THREE from 'three';
import { INITIAL_SPEED, SPHERE_RADIUS } from './constants';

export const sphereRef = {
  current: null as THREE.Group | null,
};

export const physicsRef = {
  speed: INITIAL_SPEED,
  velocity: new THREE.Vector3(0, 0, 0),
  directionIndex: 0,
  currentDirection: new THREE.Vector3(0, 0, -1),
  targetDirection: new THREE.Vector3(0, 0, -1),
  isOnPlatform: true,
  reset: (initialSpeed: number) => {
    physicsRef.speed = initialSpeed;
    physicsRef.velocity.set(0, 0, 0);
    physicsRef.directionIndex = 0;
    physicsRef.currentDirection.set(0, 0, -1);
    physicsRef.targetDirection.set(0, 0, -1);
    physicsRef.isOnPlatform = true;
    if (sphereRef.current) {
      sphereRef.current.position.set(0, SPHERE_RADIUS, 0);
    }
  }
};
