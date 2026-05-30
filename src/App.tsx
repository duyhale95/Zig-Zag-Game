import { useGameState } from './hooks/useGameState';
import GameCanvas from './components/GameCanvas';
import HUD from './components/HUD';
import LevelSelect from './components/LevelSelect';
import Store from './components/Store';
import { LEVELS } from './game/constants';
import './App.css';

const uiSound = new Audio('sounds/ui.mp3');

export default function App() {
  const phase = useGameState((state) => state.phase);
  const setPhase = useGameState((state) => state.setPhase);
  const gameMode = useGameState((state) => state.gameMode);
  const setGameMode = useGameState((state) => state.setGameMode);
  
  const score = useGameState((state) => state.score);
  const highScore = useGameState((state) => state.highScore);
  const coins = useGameState((state) => state.coins);
  const currentLevel = useGameState((state) => state.currentLevel);
  const setCurrentLevel = useGameState((state) => state.setCurrentLevel);
  const levelElapsedTime = useGameState((state) => state.levelElapsedTime);
  
  const levelStars = useGameState((state) => state.levelStars);
  const levelBestTimes = useGameState((state) => state.levelBestTimes);
  
  const soundEnabled = useGameState((state) => state.soundEnabled);
  const toggleSound = useGameState((state) => state.toggleSound);
  const darkMode = useGameState((state) => state.darkMode);
  const toggleDarkMode = useGameState((state) => state.toggleDarkMode);

  // Play button click sounds
  const playClickSound = () => {
    if (soundEnabled) {
      uiSound.currentTime = 0;
      uiSound.play().catch(() => {});
    }
  };

  const handleStartEndless = () => {
    playClickSound();
    setGameMode('endless');
    setPhase('ready');
  };

  const handleRetry = () => {
    playClickSound();
    setPhase('ready');
  };

  const handleNextLevel = () => {
    playClickSound();
    if (currentLevel < LEVELS.length) {
      setCurrentLevel(currentLevel + 1);
      setPhase('ready');
    } else {
      setPhase('level-select');
    }
  };

  const renderVictoryStars = (lvlNum: number) => {
    const starsCount = levelStars[lvlNum] || 1;
    return (
      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', margin: '20px 0' }}>
        {[1, 2, 3].map((s) => (
          <span 
            key={s} 
            style={{
              color: s <= starsCount ? '#fbbf24' : 'rgba(255,255,255,0.08)',
              fontSize: '38px',
              transition: 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
              transform: s <= starsCount ? 'scale(1.1)' : 'scale(0.9)',
              textShadow: s <= starsCount ? '0 0 15px rgba(251, 191, 36, 0.5)' : 'none'
            }}
          >
            ★
          </span>
        ))}
      </div>
    );
  };

  const currentLevelData = LEVELS.find(l => l.levelNumber === currentLevel) || LEVELS[0];
  const levelRewardCoins = currentLevelData.coinsReward;

  // Dark/Light Theme Customizations for overlay panels
  const modalThemeClass = darkMode ? '' : 'light-mode-modal';

  return (
    <>
      {/* 3D WebGL Canvas Layer */}
      <GameCanvas />

      {/* Heads-up display for live gameplay overlay */}
      <HUD />

      {/* Main Menu overlay view */}
      {phase === 'menu' && (
        <div className={`ui-modal ${modalThemeClass}`}>
          <div className="menu-overlay">
            <h1 className="title-glow">ZIG ZAG</h1>
            <p style={{ 
              fontSize: '13px', 
              fontWeight: 700, 
              letterSpacing: '5px', 
              opacity: 0.8, 
              color: darkMode ? '#a78bfa' : '#4f46e5',
              margin: '6px 0 0 0',
              textTransform: 'uppercase'
            }}>
              Omega Edition
            </p>

            <div className="menu-btn-group">
              <button 
                onClick={() => { playClickSound(); setPhase('level-select'); }} 
                className="menu-btn menu-btn-primary"
              >
                <span>Campaign Levels</span>
                <span>🏆</span>
              </button>
              <button 
                onClick={handleStartEndless} 
                className="menu-btn"
              >
                <span>Endless Run</span>
                <span>♾️</span>
              </button>
              <button 
                onClick={() => { playClickSound(); setPhase('store'); }} 
                className="menu-btn"
              >
                <span>Skins Customizer</span>
                <span>✨</span>
              </button>
            </div>

            <div style={{ display: 'flex', gap: '16px', marginTop: '36px' }}>
              <button 
                onClick={() => { playClickSound(); toggleSound(); }} 
                className="menu-btn" 
                style={{ borderRadius: '50%', width: '48px', height: '48px', padding: 0, justifyContent: 'center' }}
              >
                {soundEnabled ? '🔊' : '🔇'}
              </button>
              <button 
                onClick={() => { playClickSound(); toggleDarkMode(); }} 
                className="menu-btn" 
                style={{ borderRadius: '50%', width: '48px', height: '48px', padding: 0, justifyContent: 'center' }}
              >
                {darkMode ? '🌙' : '☀️'}
              </button>
            </div>

            <div className="menu-footer">
              <p style={{ margin: 0 }}>Computer Graphics Course Project • Rebuilt with Three.js</p>
            </div>
          </div>
        </div>
      )}

      {/* Campaign selection selector popup */}
      {phase === 'level-select' && <LevelSelect />}

      {/* Customizer customization store view */}
      {phase === 'store' && <Store />}

      {/* Ready Tap-to-play overlay catching click events */}
      {phase === 'ready' && (
        <div className="ui-modal ready-overlay">
          <div className="tap-indicator">
            {window.innerWidth < 768 ? 'TAP SCREEN TO START' : 'CLICK OR PRESS ENTER TO START'}
          </div>
          {gameMode === 'level' && (
            <div style={{ 
              color: 'rgba(255, 255, 255, 0.6)', 
              fontSize: '15px', 
              marginTop: '12px',
              letterSpacing: '1px',
              fontWeight: 500,
              textShadow: '0 2px 4px rgba(0,0,0,0.5)'
            }}>
              Level {currentLevel}: {currentLevelData.name}
            </div>
          )}
        </div>
      )}

      {/* Game Over screen overlay */}
      {phase === 'gameover' && (
        <div className="ui-modal" style={{ background: 'rgba(10, 15, 30, 0.35)', backdropFilter: 'blur(8px)' }}>
          <div className={`game-over-panel ${modalThemeClass}`}>
            <h1 style={{ 
              margin: '0 0 10px 0', 
              fontSize: '36px', 
              fontWeight: 800, 
              letterSpacing: '2px',
              color: '#ef4444',
              textShadow: '0 0 15px rgba(239, 68, 68, 0.25)'
            }}>
              GAME OVER
            </h1>
            
            <div style={{ 
              margin: '28px 0', 
              fontSize: '15px', 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '12px',
              textAlign: 'left',
              background: darkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
              padding: '20px 24px',
              borderRadius: '16px',
              border: darkMode ? '1px solid rgba(255,255,255,0.05)' : '1px solid rgba(0,0,0,0.05)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ opacity: 0.65 }}>Mode:</span>
                <strong>{gameMode === 'level' ? `Level ${currentLevel}` : 'Endless'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ opacity: 0.65 }}>Score:</span>
                <strong style={{ fontSize: '18px', color: '#8b5cf6' }}>{score}</strong>
              </div>
              {gameMode === 'endless' ? (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ opacity: 0.65 }}>Best Score:</span>
                  <strong>{highScore}</strong>
                </div>
              ) : (
                levelBestTimes[currentLevel] && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ opacity: 0.65 }}>Best Level Time:</span>
                    <strong>{levelBestTimes[currentLevel]}s</strong>
                  </div>
                )
              )}
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                borderTop: darkMode ? '1px solid rgba(255,255,255,0.06)' : '1px solid rgba(0,0,0,0.06)',
                paddingTop: '10px',
                marginTop: '4px',
                color: '#fbbf24' 
              }}>
                <span>Coins Collected:</span>
                <strong>+{gameMode === 'endless' ? Math.floor(score * 0.1) : score} 🟡</strong>
              </div>
              <div style={{ fontSize: '12px', opacity: 0.5, textAlign: 'center', marginTop: '4px' }}>
                Total Balance: {coins} Coins
              </div>
            </div>

            <div style={{ display: 'flex', gap: '14px', marginTop: '24px' }}>
              <button 
                onClick={handleRetry} 
                className="menu-btn menu-btn-primary" 
                style={{ flex: 1, padding: '14px', justifyContent: 'center' }}
              >
                Retry
              </button>
              <button 
                onClick={() => { playClickSound(); setPhase('menu'); }} 
                className="menu-btn" 
                style={{ flex: 1, padding: '14px', justifyContent: 'center' }}
              >
                Main Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Victory Level Finished screen overlay */}
      {phase === 'victory' && (
        <div className="ui-modal" style={{ background: 'rgba(10, 15, 30, 0.35)', backdropFilter: 'blur(8px)' }}>
          <div className={`victory-panel ${modalThemeClass}`}>
            <h1 style={{ 
              margin: '0 0 4px 0', 
              fontSize: '34px', 
              fontWeight: 800, 
              letterSpacing: '1px',
              color: '#10b981',
              textShadow: '0 0 15px rgba(16, 185, 129, 0.25)'
            }}>
              LEVEL COMPLETE!
            </h1>
            <p style={{ opacity: 0.65, fontSize: '14px', margin: 0 }}>Level {currentLevel}: {currentLevelData.name}</p>

            {renderVictoryStars(currentLevel)}

            <div style={{ 
              margin: '20px 0', 
              fontSize: '15px', 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '12px',
              textAlign: 'left',
              background: darkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
              padding: '20px 24px',
              borderRadius: '16px',
              border: darkMode ? '1px solid rgba(255,255,255,0.05)' : '1px solid rgba(0,0,0,0.05)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ opacity: 0.65 }}>Time Taken:</span>
                <strong>{levelElapsedTime.toFixed(2)}s</strong>
              </div>
              {levelBestTimes[currentLevel] && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', opacity: 0.8 }}>
                  <span style={{ opacity: 0.65 }}>Personal Best:</span>
                  <strong>{levelBestTimes[currentLevel]}s</strong>
                </div>
              )}
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between',
                borderTop: darkMode ? '1px solid rgba(255,255,255,0.06)' : '1px solid rgba(0,0,0,0.06)',
                paddingTop: '10px',
                marginTop: '4px',
                color: '#fbbf24', 
                fontSize: '17px' 
              }}>
                <span>Reward:</span>
                <strong>+{levelRewardCoins + score} 🟡</strong>
              </div>
              <div style={{ fontSize: '12px', opacity: 0.5, textAlign: 'center' }}>
                ({levelRewardCoins} Base + {score} Gem Pickups)
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '24px' }}>
              {currentLevel < LEVELS.length ? (
                <button 
                  onClick={handleNextLevel} 
                  className="menu-btn menu-btn-primary"
                  style={{ padding: '15px', justifyContent: 'center' }}
                >
                  Next Level
                </button>
              ) : (
                <button 
                  onClick={() => { playClickSound(); setPhase('level-select'); }} 
                  className="menu-btn menu-btn-primary"
                  style={{ padding: '15px', justifyContent: 'center' }}
                >
                  Level Campaign
                </button>
              )}
              
              <div style={{ display: 'flex', gap: '12px' }}>
                <button 
                  onClick={handleRetry} 
                  className="menu-btn" 
                  style={{ flex: 1, padding: '12px', justifyContent: 'center' }}
                >
                  Retry
                </button>
                <button 
                  onClick={() => { playClickSound(); setPhase('menu'); }} 
                  className="menu-btn" 
                  style={{ flex: 1, padding: '12px', justifyContent: 'center' }}
                >
                  Main Menu
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
