import { useMemo } from 'react';
import { useGameState } from '../hooks/useGameState';
import { LEVELS } from '../game/constants';

export default function Lighting() {
  const currentLevel = useGameState((state) => state.currentLevel);
  const gameMode = useGameState((state) => state.gameMode);
  
  // Custom theme properties based on level or endless
  const theme = useMemo(() => {
    if (gameMode === 'endless') {
      return {
        ambientColor: '#ffffff',
        ambientIntensity: 0.6,
        dirColor: '#ffffff',
        dirIntensity: 0.8,
        dirPos: [5, 12, 5] as [number, number, number]
      };
    }
    
    const lvl = LEVELS.find(l => l.levelNumber === currentLevel) || LEVELS[0];
    switch (lvl.theme) {
      case 'grassland':
        return {
          ambientColor: '#d0f0c0',
          ambientIntensity: 0.7,
          dirColor: '#ffffff',
          dirIntensity: 1.0,
          dirPos: [10, 20, 10] as [number, number, number]
        };
      case 'desert':
        return {
          ambientColor: '#ffecb3',
          ambientIntensity: 0.6,
          dirColor: '#ffe082',
          dirIntensity: 1.2,
          dirPos: [15, 25, 5] as [number, number, number]
        };
      case 'snow':
        return {
          ambientColor: '#e0f7fa',
          ambientIntensity: 0.8,
          dirColor: '#ffffff',
          dirIntensity: 0.7,
          dirPos: [5, 20, 5] as [number, number, number]
        };
      case 'volcano':
        return {
          ambientColor: '#ff7043',
          ambientIntensity: 0.4,
          dirColor: '#ff3d00',
          dirIntensity: 1.1,
          dirPos: [10, 15, 5] as [number, number, number]
        };
      case 'neon-city':
        return {
          ambientColor: '#ba68c8',
          ambientIntensity: 0.3,
          dirColor: '#00e5ff',
          dirIntensity: 0.8,
          dirPos: [10, 20, 10] as [number, number, number]
        };
      case 'space-station':
        return {
          ambientColor: '#90a4ae',
          ambientIntensity: 0.4,
          dirColor: '#eceff1',
          dirIntensity: 1.1,
          dirPos: [20, 25, 20] as [number, number, number]
        };
      case 'cyber-world':
        return {
          ambientColor: '#00e676',
          ambientIntensity: 0.2,
          dirColor: '#00e676',
          dirIntensity: 0.9,
          dirPos: [5, 15, 5] as [number, number, number]
        };
      case 'ancient-temple':
        return {
          ambientColor: '#ffe082',
          ambientIntensity: 0.5,
          dirColor: '#ffb300',
          dirIntensity: 0.9,
          dirPos: [8, 18, 8] as [number, number, number]
        };
      case 'crystal-cave':
        return {
          ambientColor: '#e1bee7',
          ambientIntensity: 0.4,
          dirColor: '#80deea',
          dirIntensity: 0.8,
          dirPos: [5, 15, 10] as [number, number, number]
        };
      case 'final-dimension':
        return {
          ambientColor: '#ffffff',
          ambientIntensity: 0.3,
          dirColor: '#d500f9',
          dirIntensity: 1.2,
          dirPos: [10, 25, 10] as [number, number, number]
        };
      default:
        return {
          ambientColor: '#ffffff',
          ambientIntensity: 0.6,
          dirColor: '#ffffff',
          dirIntensity: 0.9,
          dirPos: [10, 20, 10] as [number, number, number]
        };
    }
  }, [currentLevel, gameMode]);

  return (
    <>
      {/* Ambient Light: Indirect diffuse lighting */}
      <ambientLight color={theme.ambientColor} intensity={theme.ambientIntensity} />
      
      {/* Directional Light: Mimics solar parallel rays & handles shadow calculations */}
      <directionalLight
        castShadow
        position={theme.dirPos}
        intensity={theme.dirIntensity}
        color={theme.dirColor}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={50}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.0005}
      />
    </>
  );
}
