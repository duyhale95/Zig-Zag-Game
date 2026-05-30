import { useGameState } from '../hooks/useGameState';
import { LEVELS } from '../game/constants';
import '../App.css';

export default function HUD() {
  const phase = useGameState((state) => state.phase);
  const setPhase = useGameState((state) => state.setPhase);
  const gameMode = useGameState((state) => state.gameMode);
  
  const score = useGameState((state) => state.score);
  const coins = useGameState((state) => state.coins);
  const currentLevel = useGameState((state) => state.currentLevel);
  const levelElapsedTime = useGameState((state) => state.levelElapsedTime);
  
  const soundEnabled = useGameState((state) => state.soundEnabled);
  const toggleSound = useGameState((state) => state.toggleSound);
  const darkMode = useGameState((state) => state.darkMode);
  const toggleDarkMode = useGameState((state) => state.toggleDarkMode);
  
  const paused = useGameState((state) => state.paused);
  const setPaused = useGameState((state) => state.setPaused);

  if (phase !== 'playing' && phase !== 'ready' && !paused) return null;

  const lvlConfig = gameMode === 'level' 
    ? LEVELS.find(l => l.levelNumber === currentLevel) || LEVELS[0]
    : null;

  const togglePause = () => {
    setPaused(!paused);
  };

  const handleResume = () => {
    setPaused(false);
  };

  const handleExit = () => {
    setPaused(false);
    setPhase('menu');
  };

  const modalThemeClass = darkMode ? '' : 'light-mode-modal';

  return (
    <>
      {/* HUD Top Bar */}
      <div id="hud" style={hudStyle}>
        {/* Left Side: Campaign Title & Timer */}
        <div style={sectionStyle}>
          <h2 style={{
            margin: 0,
            fontSize: '18px',
            fontWeight: 700,
            color: '#ffffff',
            textShadow: '0 2px 4px rgba(0,0,0,0.5)',
            letterSpacing: '0.5px'
          }}>
            {gameMode === 'level' ? lvlConfig?.name : 'Endless Run'}
          </h2>
          {gameMode === 'level' && (
            <div style={{
              margin: '3px 0 0 0',
              fontSize: '13px',
              fontWeight: 500,
              color: '#10b981',
              textShadow: '0 1px 2px rgba(0,0,0,0.5)'
            }}>
              Time: <span>{levelElapsedTime.toFixed(1)}s</span>
            </div>
          )}
        </div>

        {/* Center: Score Panel */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          background: 'rgba(15, 23, 42, 0.45)',
          padding: '6px 20px',
          borderRadius: '14px',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          backdropFilter: 'blur(10px)',
          boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
          pointerEvents: 'auto'
        }}>
          <div style={{
            fontSize: '9px',
            fontWeight: 700,
            color: '#94a3b8',
            letterSpacing: '1.5px',
            textTransform: 'uppercase'
          }}>
            Score
          </div>
          <div style={{
            fontSize: '24px',
            fontWeight: 850,
            color: '#ffffff',
            lineHeight: 1.1,
            marginTop: '2px'
          }}>
            {score}
          </div>
        </div>

        {/* Right Side: Balance Coins & Options */}
        <div style={rightSectionStyle}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: 'rgba(15, 23, 42, 0.45)',
            padding: '6px 14px',
            borderRadius: '12px',
            border: '1px solid rgba(251, 191, 36, 0.2)',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
          }}>
            <span style={{ fontSize: '15px' }}>🟡</span>
            <span style={{
              fontSize: '14px',
              fontWeight: 700,
              color: '#fbbf24'
            }}>
              {coins}
            </span>
          </div>
          
          <div style={{ display: 'flex', gap: '8px' }}>
            <button 
              onClick={togglePause} 
              style={iconButtonStyle} 
              title="Pause Game"
            >
              ⏸️
            </button>
          </div>
        </div>
      </div>

      {/* Paused Overlay Screen */}
      {paused && (
        <div className="ui-modal" style={{ background: 'rgba(8, 10, 18, 0.35)', backdropFilter: 'blur(12px)', zIndex: 1000 }}>
          <div className={`game-over-panel ${modalThemeClass}`} style={{ maxWidth: '340px' }}>
            <h1 style={{ 
              margin: '0 0 8px 0', 
              fontSize: '32px', 
              fontWeight: 800, 
              color: '#fbbf24',
              letterSpacing: '1px'
            }}>
              PAUSED
            </h1>
            <p style={{ opacity: 0.65, fontSize: '14px', margin: '0 0 28px 0' }}>
              Take a breath. Press resume to continue.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <button 
                onClick={handleResume} 
                className="menu-btn menu-btn-primary"
                style={{ padding: '14px', justifyContent: 'center' }}
              >
                Resume
              </button>
              
              <div style={{ display: 'flex', gap: '10px' }}>
                <button 
                  onClick={toggleSound} 
                  className="menu-btn" 
                  style={{ flex: 1, padding: '12px', justifyContent: 'center' }}
                >
                  {soundEnabled ? '🔊' : '🔇'}
                </button>
                <button 
                  onClick={toggleDarkMode} 
                  className="menu-btn" 
                  style={{ flex: 1, padding: '12px', justifyContent: 'center' }}
                >
                  {darkMode ? '🌙' : '☀️'}
                </button>
              </div>

              <button 
                onClick={handleExit} 
                className="menu-btn"
                style={{ padding: '14px', justifyContent: 'center', borderColor: 'rgba(239, 68, 68, 0.2)', color: '#ef4444' }}
              >
                Exit to Menu
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// Layout styles
const hudStyle: React.CSSProperties = {
  position: 'absolute',
  top: 0,
  left: 0,
  width: '100vw',
  boxSizing: 'border-box',
  padding: '16px 24px',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  pointerEvents: 'none',
  zIndex: 10,
  fontFamily: '"Outfit", sans-serif',
};

const sectionStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  pointerEvents: 'auto',
};

const rightSectionStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  pointerEvents: 'auto',
};

const iconButtonStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '12px',
  width: '36px',
  height: '36px',
  fontSize: '12px',
  color: '#ffffff',
  cursor: 'pointer',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  transition: 'all 0.2s ease',
  backdropFilter: 'blur(4px)',
};
