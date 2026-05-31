import { useMemo } from 'react';
import type { CSSProperties } from 'react';
import { useGameState } from '../hooks/useGameState';
import { LEVELS } from '../game/constants';
import type { LevelTheme } from '../game/types';
import { createSeededRandom } from '../game/random';

type OverlayWeather =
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

const WEATHER_COUNTS: Record<OverlayWeather, number> = {
  clouds: 28,
  fireflies: 42,
  crystal: 34,
  steam: 34,
  mist: 36,
  neon: 58,
  leaves: 44,
  celebration: 52,
  snow: 76,
  sand: 70,
};

function levelDefaultWeather(theme: LevelTheme): OverlayWeather {
  switch (theme) {
    case 'sky-islands': return 'clouds';
    case 'bioluminescent-forest': return 'fireflies';
    case 'crystal-cavern': return 'crystal';
    case 'ancient-machine': return 'steam';
    case 'ocean-paradise': return 'mist';
    case 'neon-metropolis': return 'neon';
    case 'countryside-village': return 'leaves';
    case 'football-stadium': return 'celebration';
    default: return 'clouds';
  }
}

function equippedWeather(weatherId: string): OverlayWeather | null {
  switch (weatherId) {
    case 'weather_snow': return 'snow';
    case 'weather_sand': return 'sand';
    case 'weather_neon': return 'neon';
    case 'weather_fireflies': return 'fireflies';
    case 'weather_leaves': return 'leaves';
    case 'weather_mist': return 'mist';
    default: return null;
  }
}

export default function WeatherOverlay() {
  const phase = useGameState((state) => state.phase);
  const gameMode = useGameState((state) => state.gameMode);
  const currentLevel = useGameState((state) => state.currentLevel);
  const equippedWeatherId = useGameState((state) => state.equippedWeatherId);

  const shouldShow = phase === 'ready' || phase === 'playing' || phase === 'gameover' || phase === 'victory';

  const weather = useMemo<OverlayWeather>(() => {
    const equipped = equippedWeather(equippedWeatherId);
    if (equipped) return equipped;

    if (gameMode === 'endless') return 'neon';

    const level = LEVELS.find((l) => l.levelNumber === currentLevel) || LEVELS[0];
    return levelDefaultWeather(level.theme);
  }, [currentLevel, equippedWeatherId, gameMode]);

  const particles = useMemo(() => {
    const rand = createSeededRandom(900 + weather.length);
    return Array.from({ length: WEATHER_COUNTS[weather] }, (_, index) => ({
      id: index,
      x: rand() * 100,
      delay: -rand() * 10,
      duration: 4.5 + rand() * 7,
      size: 0.55 + rand() * 1.35,
      drift: (rand() - 0.5) * 140,
      opacity: 0.35 + rand() * 0.55,
    }));
  }, [weather]);

  if (!shouldShow) return null;

  return (
    <div className={`weather-overlay weather-${weather}`} aria-hidden="true">
      {particles.map((particle) => (
        <span
          key={particle.id}
          className="weather-particle"
          style={{
            '--weather-x': `${particle.x}vw`,
            '--weather-delay': `${particle.delay}s`,
            '--weather-duration': `${particle.duration}s`,
            '--weather-size': `${particle.size}`,
            '--weather-drift': `${particle.drift}px`,
            '--weather-opacity': particle.opacity,
          } as CSSProperties}
        />
      ))}
    </div>
  );
}
