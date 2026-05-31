import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { useGameState } from '../hooks/useGameState';

interface FloatingTextProps {
  id: string;
  position: THREE.Vector3;
  content: string;
  color: string;
}

type TextRef = THREE.Object3D & {
  material?: THREE.Material;
};

export default function FloatingText({ id, position, content, color }: FloatingTextProps) {
  const textRef = useRef<TextRef>(null);
  const lifetime = useRef(0);
  const removeFloatingText = useGameState((state) => state.removeFloatingText);

  useFrame((_, delta) => {
    lifetime.current += delta;

    if (textRef.current) {
      // 1. Move upwards (Affine Translation)
      textRef.current.position.y += delta * 2.5;

      // 2. Fade out by reducing material opacity
      if (textRef.current.material) {
        textRef.current.material.opacity = Math.max(0, 1.0 - lifetime.current / 0.85);
      }
    }

    // Auto-remove after animation ends
    if (lifetime.current > 0.85) {
      removeFloatingText(id);
    }
  });

  return (
    <Billboard position={position}>
      <Text
        ref={textRef}
        fontSize={0.42}
        fontWeight={700}
        color={color}
        anchorX="center"
        anchorY="middle"
        material-transparent
        material-toneMapped={false}
      >
        {content}
      </Text>
    </Billboard>
  );
}
