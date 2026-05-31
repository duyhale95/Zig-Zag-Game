import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameState } from '../hooks/useGameState';
import { LEVELS } from '../game/constants';
import CameraController from './CameraController';
import Lighting from './Lighting';
import Ball from './Ball';
import WorldEnvironment from './WorldEnvironment';
import EnvironmentDetails from './EnvironmentDetails';
import LevelMode from '../modes/LevelMode';
import EndlessMode from '../modes/EndlessMode';

export default function GameCanvas() {
  const currentLevel = useGameState((state) => state.currentLevel);
  const gameMode = useGameState((state) => state.gameMode);
  
  // Find current fog settings based on theme
  const fogSettings = (() => {
    if (gameMode === 'endless') {
      return { color: '#222222', density: 0.015 };
    }
    const lvl = LEVELS.find(l => l.levelNumber === currentLevel) || LEVELS[0];
    return { color: lvl.fogColor, density: lvl.fogDensity };
  })();

  const isMobile = window.innerWidth < 768;
  const zoomLevel = isMobile ? 40 : 72; // ZOOM_LEVEL_MOBILE : ZOOM_LEVEL_DESKTOP

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'absolute', top: 0, left: 0, zIndex: 1 }}>
      <Canvas
        orthographic
        shadows
        camera={{
          zoom: zoomLevel,
          far: 140, // CAMERA_FAR
          near: 0.1,
        }}
        gl={{ antialias: true, alpha: false }}
        onCreated={({ gl }) => {
          gl.shadowMap.enabled = true;
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
        }}
      >
        {/* Fog represents the atmospheric scattering factor in the rasterization pipeline */}
        <fogExp2 attach="fog" args={[fogSettings.color, fogSettings.density]} />
        
        {/* Solid background color attachment */}
        <color attach="background" args={[fogSettings.color]} />

        {/* Global Graphics Entities */}
        <WorldEnvironment />
        <EnvironmentDetails />
        <Lighting />
        <Ball />

        {/* Modes */}
        {gameMode === 'level' ? <LevelMode /> : <EndlessMode />}
        <CameraController />
      </Canvas>
    </div>
  );
}
