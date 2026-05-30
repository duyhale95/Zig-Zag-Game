import { useGameState } from '../hooks/useGameState';
import type { Skin } from '../game/types';

export default function Store() {
  const setPhase = useGameState((state) => state.setPhase);
  const skins = useGameState((state) => state.skins);
  const coins = useGameState((state) => state.coins);
  
  const buySkin = useGameState((state) => state.buySkin);
  const equipSkin = useGameState((state) => state.equipSkin);
  const darkMode = useGameState((state) => state.darkMode);

  const handleAction = (skin: Skin) => {
    if (skin.unlocked) {
      equipSkin(skin.id);
    } else {
      buySkin(skin.id);
    }
  };

  const getSkinPreview = (skin: Skin) => {
    // Style configurations for HTML-based skin preview thumbnails
    if (skin.category === 'basic') {
      return (
        <div style={{
          width: '54px',
          height: '54px',
          background: `radial-gradient(circle at 35% 35%, #ffffff, ${skin.value} 55%, #000000)`,
          borderRadius: '50%',
          boxShadow: '0 8px 16px rgba(0, 0, 0, 0.25)',
          marginBottom: '16px'
        }} />
      );
    }

    if (skin.category === 'texture') {
      switch (skin.value) {
        case 'marble':
          return (
            <div style={{
              width: '54px',
              height: '54px',
              background: 'radial-gradient(circle at 35% 35%, #ffffff, #f3f4f6 30%, #9ca3af 70%, #1f2937)',
              borderRadius: '50%',
              border: '1px solid rgba(255,255,255,0.2)',
              boxShadow: '0 8px 16px rgba(0, 0, 0, 0.25)',
              marginBottom: '16px'
            }} />
          );
        case 'metal':
          return (
            <div style={{
              width: '54px',
              height: '54px',
              background: 'radial-gradient(circle at 35% 35%, #ffffff, #cbd5e1 40%, #475569 85%, #0f172a)',
              borderRadius: '50%',
              boxShadow: '0 8px 16px rgba(0,0,0,0.3), inset 0 0 10px rgba(255,255,255,0.7)',
              marginBottom: '16px'
            }} />
          );
        case 'lava':
          return (
            <div style={{
              width: '54px',
              height: '54px',
              background: 'radial-gradient(circle at 35% 35%, #fde047, #f97316 50%, #7c2d12, #000)',
              borderRadius: '50%',
              boxShadow: '0 0 14px rgba(249, 115, 22, 0.5), 0 8px 16px rgba(0,0,0,0.25)',
              marginBottom: '16px'
            }} />
          );
        case 'ice':
          return (
            <div style={{
              width: '54px',
              height: '54px',
              background: 'radial-gradient(circle at 35% 35%, #ffffff, #bae6fd 45%, #0284c7 85%)',
              borderRadius: '50%',
              opacity: 0.85,
              border: '1px solid rgba(255,255,255,0.4)',
              boxShadow: '0 8px 16px rgba(0,0,0,0.2)',
              marginBottom: '16px'
            }} />
          );
      }
    }

    // Models
    switch (skin.value) {
      case 'cube':
        return (
          <div style={{
            width: '42px',
            height: '42px',
            background: 'linear-gradient(135deg, #e2e8f0, #475569)',
            borderRadius: '8px',
            transform: 'rotate(15deg) translateY(-2px)',
            boxShadow: '4px 6px 12px rgba(0,0,0,0.25)',
            marginBottom: '20px'
          }} />
        );
      case 'crystal':
        return (
          <div style={{
            width: '46px',
            height: '46px',
            background: 'linear-gradient(135deg, #f3e8ff, #a855f7)',
            clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
            transform: 'scale(0.95)',
            boxShadow: '0 8px 16px rgba(168, 85, 247, 0.2)',
            marginBottom: '16px'
          }} />
        );
      case 'ufo':
        return (
          <div style={{
            width: '54px',
            height: '54px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            marginBottom: '16px'
          }}>
            <div style={{ width: '44px', height: '14px', borderRadius: '50%', background: '#cffafe', position: 'absolute', border: '1.5px solid #06b6d4', boxShadow: '0 2px 6px rgba(6, 182, 212, 0.2)' }} />
            <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#0891b2', position: 'absolute', top: '8px', boxShadow: 'inset 0 2px 4px rgba(255,255,255,0.4)' }} />
          </div>
        );
      case 'star':
        return (
          <div style={{
            width: '54px',
            height: '54px',
            fontSize: '34px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fbbf24',
            textShadow: '0 0 12px rgba(251, 191, 36, 0.6)',
            marginBottom: '16px'
          }}>
            ★
          </div>
        );
    }

    return <div style={{ width: '54px', height: '54px', background: '#94a3b8', borderRadius: '50%', marginBottom: '16px' }} />;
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
      <div style={{ maxWidth: '850px', width: '100%' }}>
        
        {/* Custom Header Layout */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: darkMode ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(0,0,0,0.08)',
          paddingBottom: '16px',
          marginBottom: '8px'
        }}>
          <h1 style={{ 
            fontSize: '36px', 
            fontWeight: 800, 
            margin: 0, 
            letterSpacing: '1px',
            color: darkMode ? '#ffffff' : '#0f172a'
          }}>
            Customize Ball
          </h1>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: darkMode ? 'rgba(15, 23, 42, 0.55)' : 'rgba(255,255,255,0.85)',
            padding: '8px 20px',
            borderRadius: '16px',
            border: '1px solid rgba(251, 191, 36, 0.25)',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
          }}>
            <span style={{ fontSize: '20px' }}>🟡</span>
            <span style={{ fontWeight: 800, fontSize: '18px', color: '#fbbf24' }}>{coins} Coins</span>
          </div>
        </div>

        <p style={{
          fontSize: '14px',
          opacity: 0.65,
          margin: '12px 0 36px 0',
          color: darkMode ? '#94a3b8' : '#64748b'
        }}>
          Purchase skin modifiers using coins earned from campaigning or endless run scoring.
        </p>

        {/* Custom tabs categories rendering */}
        {['basic', 'texture', 'model'].map((category) => {
          const catSkins = skins.filter(s => s.category === category);
          const categoryTitle = category === 'basic' ? 'Solid Colors' : category === 'texture' ? 'Advanced Textures' : 'Special 3D Shapes';

          return (
            <div key={category} style={{ marginBottom: '40px' }}>
              <h2 style={{
                fontSize: '17px',
                fontWeight: 700,
                marginBottom: '20px',
                color: darkMode ? '#e2e8f0' : '#1e293b',
                letterSpacing: '0.5px',
                textTransform: 'uppercase'
              }}>
                {categoryTitle}
              </h2>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                gap: '18px'
              }}>
                {catSkins.map((skin) => {
                  const canBuy = coins >= skin.price;
                  const buttonText = skin.equipped 
                    ? 'Equipped' 
                    : skin.unlocked 
                      ? 'Equip' 
                      : `${skin.price} Coins`;

                  const buttonBgColor = skin.equipped 
                    ? '#10b981' 
                    : skin.unlocked 
                      ? '#6366f1' 
                      : canBuy 
                        ? '#f59e0b' 
                        : 'rgba(255,255,255,0.05)';

                  const buttonTextColor = skin.equipped || skin.unlocked || canBuy ? '#ffffff' : 'rgba(255,255,255,0.3)';

                  return (
                    <div
                      key={skin.id}
                      style={{
                        borderRadius: '20px',
                        padding: '24px 16px 16px 16px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        boxSizing: 'border-box',
                        background: darkMode ? 'rgba(15, 23, 42, 0.45)' : 'rgba(255,255,255,0.7)',
                        border: skin.equipped ? '1.5px solid #fbbf24' : '1px solid rgba(255,255,255,0.08)',
                        boxShadow: skin.equipped ? '0 0 16px rgba(251, 191, 36, 0.25)' : '0 4px 12px rgba(0,0,0,0.1)',
                        transition: 'transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-3px)';
                        if (!skin.equipped) {
                          e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.4)';
                        }
                        e.currentTarget.style.boxShadow = skin.equipped 
                          ? '0 6px 20px rgba(251, 191, 36, 0.35)' 
                          : '0 10px 24px rgba(0,0,0,0.25)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'none';
                        e.currentTarget.style.borderColor = skin.equipped ? '#fbbf24' : 'rgba(255,255,255,0.08)';
                        e.currentTarget.style.boxShadow = skin.equipped ? '0 0 16px rgba(251, 191, 36, 0.25)' : '0 4px 12px rgba(0,0,0,0.1)';
                      }}
                    >
                      {getSkinPreview(skin)}
                      
                      <h3 style={{
                        margin: '0 0 16px 0',
                        fontSize: '14px',
                        fontWeight: 600,
                        textAlign: 'center',
                        color: darkMode ? '#f1f5f9' : '#0f172a'
                      }}>
                        {skin.name}
                      </h3>

                      <button
                        disabled={!skin.unlocked && !canBuy}
                        onClick={() => handleAction(skin)}
                        style={{
                          border: 'none',
                          borderRadius: '12px',
                          padding: '10px 0',
                          width: '100%',
                          fontSize: '13px',
                          fontWeight: 700,
                          backgroundColor: buttonBgColor,
                          color: buttonTextColor,
                          cursor: (skin.unlocked || canBuy) ? 'pointer' : 'not-allowed',
                          transition: 'background-color 0.25s ease, transform 0.25s ease',
                          boxShadow: skin.equipped 
                            ? '0 4px 12px rgba(16, 185, 129, 0.2)' 
                            : skin.unlocked 
                              ? '0 4px 12px rgba(99, 102, 241, 0.2)'
                              : canBuy 
                                ? '0 4px 12px rgba(245, 158, 11, 0.2)'
                                : 'none'
                        }}
                        onMouseEnter={(e) => {
                          if (skin.unlocked || canBuy) {
                            e.currentTarget.style.transform = 'scale(1.02)';
                          }
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'none';
                        }}
                      >
                        {buttonText}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        <button 
          onClick={() => setPhase('menu')} 
          className="menu-btn"
          style={{
            margin: '20px auto 40px auto',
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
