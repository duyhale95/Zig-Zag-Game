import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameState } from '../hooks/useGameState';
import { LEVELS } from '../game/constants';
import type { LevelTheme } from '../game/types';
import { sphereRef } from '../game/refs';
import { createSeededRandom } from '../game/random';

type WeatherType =
  | 'none'
  | 'clouds'
  | 'fireflies'
  | 'crystal'
  | 'steam'
  | 'mist'
  | 'neon'
  | 'leaves'
  | 'celebration'
  | 'snow'
  | 'sand';

export default function WorldEnvironment() {
  const currentLevel = useGameState((state) => state.currentLevel);
  const gameMode = useGameState((state) => state.gameMode);
  const equippedWeatherId = useGameState((state) => state.equippedWeatherId);

  // 1. Theme Selection
  const theme = useMemo<LevelTheme>(() => {
    if (gameMode === 'endless') {
      return 'neon-metropolis'; // Default theme for endless
    }
    const lvl = LEVELS.find((l) => l.levelNumber === currentLevel) || LEVELS[0];
    return lvl.theme;
  }, [currentLevel, gameMode]);

  // Determine active weather type (override based on shop selection if equipped)
  const weatherType = useMemo<WeatherType>(() => {
    if (equippedWeatherId && equippedWeatherId !== 'weather_default') {
      switch (equippedWeatherId) {
        case 'weather_snow': return 'snow';
        case 'weather_sand': return 'sand';
        case 'weather_neon': return 'neon';
        case 'weather_fireflies': return 'fireflies';
        case 'weather_leaves': return 'leaves';
        case 'weather_mist': return 'mist';
        default: return 'none';
      }
    }
    
    // Level defaults
    switch (theme) {
      case 'sky-islands': return 'clouds';
      case 'bioluminescent-forest': return 'fireflies';
      case 'crystal-cavern': return 'crystal';
      case 'ancient-machine': return 'steam';
      case 'ocean-paradise': return 'mist';
      case 'neon-metropolis': return 'neon';
      case 'countryside-village': return 'leaves';
      case 'football-stadium': return 'celebration';
      default: return 'none';
    }
  }, [theme, equippedWeatherId]);

  // 2. Sky Dome Gradient Generation
  const skyTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 0, 256);
      
      // Select beautiful colors matching each level theme
      switch (theme) {
        case 'sky-islands':
          grad.addColorStop(0, '#0288d1'); // Morning bright blue
          grad.addColorStop(1, '#e0f7fa'); // Horizon cyan
          break;
        case 'bioluminescent-forest':
          grad.addColorStop(0, '#0a1912'); // Very dark green-black forest night
          grad.addColorStop(1, '#004d40'); // Deep teal horizon
          break;
        case 'crystal-cavern':
          grad.addColorStop(0, '#120024'); // Dark purple cavern roof
          grad.addColorStop(1, '#311b92'); // Violet horizon glow
          break;
        case 'ancient-machine':
          grad.addColorStop(0, '#1e2022'); // Steel grey soot
          grad.addColorStop(1, '#3e2723'); // Warm rust horizon
          break;
        case 'ocean-paradise':
          grad.addColorStop(0, '#00b0ff'); // Bright tropical sky
          grad.addColorStop(1, '#e0f7fa'); // Soft turquoise horizon
          break;
        case 'neon-metropolis':
          grad.addColorStop(0, '#050010'); // Dark cyber night
          grad.addColorStop(1, '#120024'); // Cyber purple glow
          break;
        case 'countryside-village':
          grad.addColorStop(0, '#e65100'); // Orange/red sunset
          grad.addColorStop(1, '#ffe082'); // Golden yellow horizon
          break;
        case 'football-stadium':
          grad.addColorStop(0, '#0f172a'); // Clear dark stadium night
          grad.addColorStop(1, '#1e293b'); // Bright lit floodlight haze
          break;
        default:
          grad.addColorStop(0, '#0288d1');
          grad.addColorStop(1, '#bbdefb');
      }
      
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 16, 256);
    }
    
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }, [theme]);
  // Procedural soft glowing circle texture for particles
  const particleTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
      grad.addColorStop(0.3, 'rgba(255, 255, 255, 0.8)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(8, 8, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    return new THREE.CanvasTexture(canvas);
  }, []);

  // 3. Weather Particles System Setup
  const PARTICLE_COUNT = 700;
  
  // Setup coordinate buffers for weather particle system
  const [positions, velocities, colors] = useMemo(() => {
    const rand = createSeededRandom(707);
    const pos = new Float32Array(PARTICLE_COUNT * 3);
    const vels = new Float32Array(PARTICLE_COUNT * 3);
    const cols = new Float32Array(PARTICLE_COUNT * 3);

    const randRange = (min: number, max: number) => rand() * (max - min) + min;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Spawn particles in a local cylinder; the whole system follows the ball.
      const radius = randRange(2.0, 18.0);
      const angle = rand() * Math.PI * 2;
      
      pos[i * 3 + 0] = Math.cos(angle) * radius;
      pos[i * 3 + 1] = randRange(-2.0, 12.0); // vertical Y placement
      pos[i * 3 + 2] = Math.sin(angle) * radius;

      // Color defaults
      const col = new THREE.Color('#ffffff');
      const vel = new THREE.Vector3(0, 0, 0);

      switch (weatherType) {
        case 'clouds':
          col.set('#ffffff');
          vel.set(randRange(-0.6, -0.2), randRange(-0.05, 0.05), randRange(-0.6, -0.2)); // Slow drift
          break;
        case 'fireflies':
          col.set(rand() > 0.5 ? '#d4e157' : '#aeeaa0'); // Glowing forest green/yellow
          vel.set(randRange(-0.5, 0.5), randRange(0.2, 0.8), randRange(-0.5, 0.5)); // Drift up
          break;
        case 'crystal':
          col.set(rand() > 0.5 ? '#e040fb' : '#00e5ff'); // Sparkly cyan/violet
          vel.set(randRange(-0.3, 0.3), randRange(-0.3, 0.3), randRange(-0.3, 0.3));
          break;
        case 'steam':
          col.set('#e0e0e0');
          vel.set(randRange(-0.2, 0.2), randRange(1.0, 2.5), randRange(-0.2, 0.2)); // Vapors float up
          break;
        case 'mist':
          col.set('#f5f5f5');
          vel.set(randRange(-2.0, -0.8), randRange(-0.1, 0.1), randRange(-1.6, -0.6)); // Drifting mist
          break;
        case 'neon':
          col.set(rand() > 0.5 ? '#ff007f' : '#00f6ff');
          vel.set(randRange(-0.2, 0.2), randRange(-10.0, -6.5), randRange(-0.2, 0.2)); // Drizzle falling very fast
          break;
        case 'leaves':
          col.set(rand() > 0.5 ? '#d84315' : '#8d6e63'); // Falling autumn leaves (orange/brown)
          vel.set(randRange(-1.5, -0.5), randRange(-3.0, -1.5), randRange(-1.0, 0.2)); // Fall down and drift
          break;
        case 'celebration': {
          // Confetti particles: red, blue, green, gold, magenta
          const palette = ['#ff3333', '#3333ff', '#00e676', '#ffd700', '#d500f9'];
          col.set(palette[Math.floor(rand() * palette.length)]);
          vel.set(randRange(-0.8, 0.8), randRange(-3.5, -1.8), randRange(-0.8, 0.8)); // Float down slowly
          break;
        }
        case 'snow':
          col.set('#ffffff');
          vel.set(randRange(-0.5, 0.5), randRange(-5.0, -2.5), randRange(-0.5, 0.5)); // Falling snow noticeably
          break;
        case 'sand':
          col.set(rand() > 0.5 ? '#ffe082' : '#ffb74d');
          vel.set(randRange(-5.0, -2.5), randRange(-1.5, -0.6), randRange(-3.0, -1.0)); // Blown sand storm
          break;
        default:
          col.set('#ffffff');
          vel.set(0, 0, 0);
      }

      cols[i * 3 + 0] = col.r;
      cols[i * 3 + 1] = col.g;
      cols[i * 3 + 2] = col.b;

      vels[i * 3 + 0] = vel.x;
      vels[i * 3 + 1] = vel.y;
      vels[i * 3 + 2] = vel.z;
    }

    return [pos, vels, cols];
  }, [weatherType]);

  const pointsRef = useRef<THREE.Points>(null);
  const wrapRandRef = useRef(createSeededRandom(708));

  // 4. Update particle positions imperatively around the ball position
  useFrame((_, delta) => {
    if (!pointsRef.current) return;
    const geo = pointsRef.current.geometry;
    const posAttr = geo.getAttribute('position') as THREE.BufferAttribute;

    const ballPos = sphereRef.current?.position ?? new THREE.Vector3(0, 0, 0);
    pointsRef.current.position.copy(ballPos);
    const particleSpeedScalar = 1.0;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Read current local position.
      let px = posAttr.getX(i);
      let py = posAttr.getY(i);
      let pz = posAttr.getZ(i);

      // Add velocity
      px += velocities[i * 3 + 0] * particleSpeedScalar * delta;
      py += velocities[i * 3 + 1] * particleSpeedScalar * delta;
      pz += velocities[i * 3 + 2] * particleSpeedScalar * delta;

      // Wrap particles when they drift outside the local weather volume.
      const distSq = px ** 2 + pz ** 2;
      
      if (distSq > 324 || py < -4.0 || py > 14.0) {
        const rand = wrapRandRef.current;
        const radius = rand() * 14.0 + 2.0;
        const angle = rand() * Math.PI * 2;
        
        px = Math.cos(angle) * radius;
        pz = Math.sin(angle) * radius;
        
        // Reset vertical Y to high/low position depending on velocity direction.
        if (velocities[i * 3 + 1] < 0) {
          py = rand() * 4.0 + 8.0;
        } else {
          py = rand() * 2.0 - 2.0;
        }
      }

      posAttr.setXYZ(i, px, py, pz);
    }
    
    posAttr.needsUpdate = true;
  });

  // Calculate sizing based on weather type
  const particleSize = useMemo(() => {
    switch (weatherType) {
      case 'clouds': return 0.36;
      case 'mist': return 0.30;
      case 'leaves': return 0.20;
      case 'fireflies': return 0.16;
      case 'steam': return 0.24;
      case 'neon': return 0.09;
      case 'celebration': return 0.12;
      case 'sand': return 0.13;
      case 'snow': return 0.18;
      default: return 0.08;
    }
  }, [weatherType]);

  const particleOpacity = useMemo(() => {
    switch (weatherType) {
      case 'mist':
      case 'clouds':
      case 'steam':
        return 0.55;
      case 'neon':
      case 'fireflies':
      case 'crystal':
        return 0.95;
      default:
        return 0.85;
    }
  }, [weatherType]);

  const particleBlending = useMemo(() => {
    switch (weatherType) {
      case 'neon':
      case 'fireflies':
      case 'crystal':
        return THREE.AdditiveBlending;
      default:
        return THREE.NormalBlending;
    }
  }, [weatherType]);

  return (
    <group>
      {/* Sky Dome Box Mesh: Rendered double sided with gradient canvas texture */}
      <mesh scale={[-110, -110, -110]}>
        <sphereGeometry args={[1, 32, 16]} />
        <meshBasicMaterial
          map={skyTexture}
          side={THREE.DoubleSide}
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>

      {/* Lightweight Storm Particles System */}
      {weatherType !== 'none' && (
        <points key={weatherType} ref={pointsRef} renderOrder={10}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[positions, 3]}
            />
            <bufferAttribute
              attach="attributes-color"
              args={[colors, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            size={particleSize}
            vertexColors
            transparent
            opacity={particleOpacity}
            sizeAttenuation={true}
            depthWrite={false}
            depthTest={false}
            fog={false}
            toneMapped={false}
            blending={particleBlending}
            map={particleTexture}
          />
        </points>
      )}
    </group>
  );
}
