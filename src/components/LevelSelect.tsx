import { useGameState } from '../hooks/useGameState';
import { LEVELS } from '../game/constants';
import type { LevelConfig } from '../game/types';

export default function LevelSelect() {
  const setPhase = useGameState((state) => state.setPhase);
  const setCurrentLevel = useGameState((state) => state.setCurrentLevel);
  const setGameMode = useGameState((state) => state.setGameMode);
  
  const unlockedLevels = useGameState((state) => state.unlockedLevels);
  const completedLevels = useGameState((state) => state.completedLevels);
  const levelStars = useGameState((state) => state.levelStars);
  const levelBestTimes = useGameState((state) => state.levelBestTimes);
  const darkMode = useGameState((state) => state.darkMode);

  const handleSelectLevel = (config: LevelConfig) => {
    if (!unlockedLevels.includes(config.levelNumber)) return;
    
    setGameMode('level');
    setCurrentLevel(config.levelNumber);
    setPhase('ready');
  };

  const renderStars = (levelNum: number) => {
    const starsCount = levelStars[levelNum] || 0;
    return (
      <div style={{ display: 'flex', gap: '3px', marginTop: '6px' }}>
        {[1, 2, 3].map((s) => (
          <span 
            key={s} 
            style={{
              color: s <= starsCount ? '#fbbf24' : 'rgba(255,255,255,0.12)',
              fontSize: '15px',
              textShadow: s <= starsCount ? '0 0 10px rgba(251, 191, 36, 0.4)' : 'none'
            }}
          >
            ★
          </span>
        ))}
      </div>
    );
  };

  const overlayThemeClass = darkMode ? '' : 'light-mode-modal';

  return (
    <div className={`ui-modal ${overlayThemeClass}`} style={{ 
      overflowY: 'auto', 
      padding: '48px 24px', 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center',
      justifyContent: 'flex-start',
      background: darkMode ? 'rgba(8, 10, 18, 0.45)' : 'rgba(240, 244, 248, 0.45)',
      backdropFilter: 'blur(24px)',
      WebkitBackdropFilter: 'blur(24px)'
    }}>
      <div style={{ maxWidth: '850px', width: '100%', textAlign: 'center' }}>
        <h1 style={{ 
          fontSize: '38px', 
          fontWeight: 800, 
          margin: '0 0 6px 0', 
          letterSpacing: '1px',
          color: darkMode ? '#ffffff' : '#0f172a'
        }}>
          Campaign Levels
        </h1>
        <p style={{ 
          fontSize: '14px', 
          margin: '0 0 40px 0', 
          opacity: 0.65,
          fontWeight: 500,
          color: darkMode ? '#94a3b8' : '#64748b'
        }}>
          Complete paths to unlock rewards and showcase your high-performance graphics configurations
        </p>

        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fill, minmax(185px, 1fr))', 
          gap: '18px', 
          marginBottom: '40px' 
        }}>
          {LEVELS.map((lvl) => {
            const isUnlocked = unlockedLevels.includes(lvl.levelNumber);
            const isCompleted = completedLevels.includes(lvl.levelNumber);
            const bestTime = levelBestTimes[lvl.levelNumber];

            return (
              <div
                key={lvl.levelNumber}
                onClick={() => handleSelectLevel(lvl)}
                style={{
                  position: 'relative',
                  border: isUnlocked 
                    ? (isCompleted ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(255,255,255,0.08)') 
                    : '1px solid rgba(255,255,255,0.03)',
                  borderRadius: '20px',
                  padding: '24px 16px 16px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  minHeight: '145px',
                  boxSizing: 'border-box',
                  background: isUnlocked 
                    ? (darkMode ? 'rgba(15, 23, 42, 0.45)' : 'rgba(255,255,255,0.7)')
                    : 'rgba(255,255,255,0.02)',
                  backdropFilter: isUnlocked ? 'blur(10px)' : 'none',
                  WebkitBackdropFilter: isUnlocked ? 'blur(10px)' : 'none',
                  cursor: isUnlocked ? 'pointer' : 'not-allowed',
                  opacity: isUnlocked ? 1 : 0.45,
                  transition: 'transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease',
                  boxShadow: isUnlocked ? '0 4px 16px rgba(0,0,0,0.12)' : 'none'
                }}
                onMouseEnter={(e) => {
                  if (isUnlocked) {
                    e.currentTarget.style.transform = 'translateY(-3px)';
                    e.currentTarget.style.borderColor = isCompleted ? 'rgba(16, 185, 129, 0.5)' : 'rgba(139, 92, 246, 0.4)';
                    e.currentTarget.style.boxShadow = '0 10px 24px rgba(0,0,0,0.2)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (isUnlocked) {
                    e.currentTarget.style.transform = 'none';
                    e.currentTarget.style.borderColor = isCompleted ? 'rgba(16, 185, 129, 0.3)' : 'rgba(255,255,255,0.08)';
                    e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.12)';
                  }
                }}
              >
                {/* Level Badge Tag */}
                <div style={{
                  position: 'absolute',
                  top: '10px',
                  left: '12px',
                  fontSize: '9px',
                  fontWeight: 800,
                  backgroundColor: isCompleted ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255,255,255,0.06)',
                  color: isCompleted ? '#10b981' : (darkMode ? 'rgba(255,255,255,0.6)' : '#64748b'),
                  padding: '2px 8px',
                  borderRadius: '6px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  Lvl {lvl.levelNumber}
                </div>

                <h3 style={{
                  margin: '10px 0 3px 0',
                  fontSize: '15px',
                  fontWeight: 700,
                  color: darkMode ? '#f8fafc' : '#0f172a'
                }}>
                  {lvl.name}
                </h3>
                
                <div style={{
                  fontSize: '11px',
                  opacity: 0.55,
                  marginBottom: '10px',
                  textTransform: 'capitalize'
                }}>
                  {lvl.theme}
                </div>

                {isUnlocked ? (
                  <div style={{
                    marginTop: 'auto',
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    {renderStars(lvl.levelNumber)}
                    {bestTime && (
                      <div style={{ fontSize: '11px', opacity: 0.8, color: '#10b981', fontWeight: 600 }}>
                        🏆 {bestTime}s
                      </div>
                    )}
                  </div>
                ) : (
                  <div style={{
                    marginTop: 'auto',
                    fontSize: '12px',
                    fontWeight: 700,
                    opacity: 0.6,
                    color: '#94a3b8',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    <span>🔒</span> Locked
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <button 
          onClick={() => setPhase('menu')} 
          className="menu-btn"
          style={{
            margin: '0 auto',
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            padding: '12px 32px',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: 600,
            cursor: 'pointer',
            justifyContent: 'center',
            display: 'inline-flex',
            maxWidth: '180px'
          }}
        >
          Back to Menu
        </button>
      </div>
    </div>
  );
}
