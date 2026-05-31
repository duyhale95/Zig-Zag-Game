import { useState } from 'react';
import { useGameState } from '../hooks/useGameState';
import type { Skin, CosmeticItem } from '../game/types';

type StoreTab = 'skins' | 'trails' | 'portals' | 'weathers' | 'colors';

export default function Store() {
  const setPhase = useGameState((state) => state.setPhase);
  const coins = useGameState((state) => state.coins);
  const darkMode = useGameState((state) => state.darkMode);

  // States from Zustand store
  const skins = useGameState((state) => state.skins);
  const buySkin = useGameState((state) => state.buySkin);
  const equipSkin = useGameState((state) => state.equipSkin);

  const trails = useGameState((state) => state.trails);
  const buyTrail = useGameState((state) => state.buyTrail);
  const equipTrail = useGameState((state) => state.equipTrail);

  const portals = useGameState((state) => state.portals);
  const buyPortal = useGameState((state) => state.buyPortal);
  const equipPortal = useGameState((state) => state.equipPortal);

  const weathers = useGameState((state) => state.weathers);
  const buyWeather = useGameState((state) => state.buyWeather);
  const equipWeather = useGameState((state) => state.equipWeather);

  // Premium colors
  const premiumGlowColor = useGameState((state) => state.premiumGlowColor);
  const setPremiumGlowColor = useGameState((state) => state.setPremiumGlowColor);
  
  const premiumShadowColor = useGameState((state) => state.premiumShadowColor);
  const setPremiumShadowColor = useGameState((state) => state.setPremiumShadowColor);

  const premiumTrailColor = useGameState((state) => state.premiumTrailColor);
  const setPremiumTrailColor = useGameState((state) => state.setPremiumTrailColor);

  // Local tab switcher state
  const [activeTab, setActiveTab] = useState<StoreTab>('skins');

  const handleAction = (item: Skin | CosmeticItem, type: 'skin' | 'trail' | 'portal' | 'weather') => {
    if (item.unlocked) {
      if (type === 'skin') equipSkin(item.id);
      else if (type === 'trail') equipTrail(item.id);
      else if (type === 'portal') equipPortal(item.id);
      else if (type === 'weather') equipWeather(item.id);
    } else {
      if (type === 'skin') buySkin(item.id);
      else if (type === 'trail') buyTrail(item.id);
      else if (type === 'portal') buyPortal(item.id);
      else if (type === 'weather') buyWeather(item.id);
    }
  };

  const getSkinPreview = (skin: Skin) => {
    if (skin.category === 'color') {
      return (
        <div style={{
          width: '52px',
          height: '52px',
          background: `radial-gradient(circle at 35% 35%, #ffffff, ${skin.value} 55%, #000000)`,
          borderRadius: '50%',
          boxShadow: '0 8px 16px rgba(0, 0, 0, 0.25)',
          marginBottom: '14px'
        }} />
      );
    }

    if (skin.category === 'material') {
      let bg = 'radial-gradient(circle at 35% 35%, #ffffff, #eeeeee 45%, #9e9e9e 85%)';
      let border = 'none';
      let shadow = '0 8px 16px rgba(0, 0, 0, 0.25)';

      if (skin.id === 'skin_metal') {
        bg = 'radial-gradient(circle at 30% 30%, #ffffff 0%, #dcdcdc 35%, #8c8c8c 75%, #404040 100%)';
      } else if (skin.id === 'skin_ice_mat') {
        bg = 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.9) 0%, rgba(224,247,250,0.5) 45%, rgba(0,229,255,0.15) 85%)';
        border = '1.5px solid rgba(255,255,255,0.5)';
      } else if (skin.id === 'skin_lava_mat') {
        bg = 'radial-gradient(circle at 35% 35%, #ffe082, #ff3d00 65%, #1a0505)';
      } else if (skin.id === 'skin_crystal_mat') {
        bg = 'radial-gradient(circle at 35% 35%, #ea80fc, #6a1b9a 65%, #311b92)';
      } else if (skin.id === 'skin_carbon_mat') {
        bg = 'repeating-linear-gradient(45deg, #111 0px, #111 2px, #222 2px, #222 4px)';
        border = '1px solid #333';
      } else if (skin.id === 'skin_neon_mat') {
        bg = 'radial-gradient(circle at 35% 35%, #ffffff, #00e5ff 60%, #002d32)';
        shadow = '0 8px 22px rgba(0,229,255,0.4)';
      }

      return (
        <div style={{
          width: '52px',
          height: '52px',
          background: bg,
          border: border,
          borderRadius: '50%',
          boxShadow: shadow,
          marginBottom: '14px'
        }} />
      );
    }

    if (skin.category === 'texture') {
      let bg = 'radial-gradient(circle at 35% 35%, #ffffff, #eeeeee)';
      if (skin.value === 'football') bg = 'repeating-conic-gradient(#fff 0% 25%, #111 0% 50%) 50% / 12px 12px';
      else if (skin.value === 'marble') bg = 'radial-gradient(circle at 35% 35%, #fcf8f2, #dfd5c6 70%, #8d6e63)';
      else if (skin.value === 'galaxy') bg = 'radial-gradient(circle at 35% 35%, #ea80fc, #00e5ff 70%, #050010)';
      else if (skin.value === 'circuit') bg = 'radial-gradient(circle at 35% 35%, #00e676, #0f2a1d 80%, #000)';
      else if (skin.value === 'wood') bg = 'radial-gradient(circle at 35% 35%, #8d6e63, #5d4037 80%)';
      else if (skin.value === 'stone') bg = 'radial-gradient(circle at 35% 35%, #78909c, #455a64 80%)';

      return (
        <div style={{
          width: '52px',
          height: '52px',
          background: bg,
          borderRadius: '50%',
          boxShadow: '0 8px 16px rgba(0, 0, 0, 0.25)',
          marginBottom: '14px'
        }} />
      );
    }

    return <div style={{ width: '52px', height: '52px', background: '#94a3b8', borderRadius: '50%', marginBottom: '14px' }} />;
  };

  const getCosmeticPreview = (id: string, tab: string) => {
    let color1 = '#fff';
    let color2 = '#000';

    if (tab === 'trails') {
      if (id === 'trail_fire') { color1 = '#ff3d00'; color2 = '#ffab00'; }
      else if (id === 'trail_ice') { color1 = '#00e5ff'; color2 = '#006064'; }
      else if (id === 'trail_crystal') { color1 = '#e040fb'; color2 = '#4a148c'; }
      else if (id === 'trail_neon') { color1 = '#00e676'; color2 = '#004d40'; }
      else if (id === 'trail_galaxy') { color1 = '#d500f9'; color2 = '#00e5ff'; }
      else { color1 = '#94a3b8'; color2 = '#475569'; }

      return (
        <div style={{ display: 'flex', gap: '4px', marginBottom: '16px' }}>
          {[3, 2, 1].map((idx) => (
            <div key={idx} style={{
              width: `${12 + idx * 4}px`,
              height: `${12 + idx * 4}px`,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${color1}, ${color2})`,
              opacity: idx * 0.3,
              boxShadow: `0 0 10px ${color1}`
            }} />
          ))}
        </div>
      );
    }

    if (tab === 'portals') {
      if (id === 'portal_ancient') { color1 = '#8d6e63'; color2 = '#ffe082'; }
      else if (id === 'portal_crystal') { color1 = '#4a148c'; color2 = '#00e5ff'; }
      else if (id === 'portal_ocean') { color1 = '#006064'; color2 = '#00e5ff'; }
      else if (id === 'portal_cyber') { color1 = '#1a1a1a'; color2 = '#d500f9'; }
      else if (id === 'portal_football') { color1 = '#2e7d32'; color2 = '#ffd700'; }
      else { color1 = '#311b92'; color2 = '#d500f9'; }

      return (
        <div style={{
          width: '50px',
          height: '50px',
          borderRadius: '50%',
          border: `3px solid ${color1}`,
          background: `radial-gradient(circle, ${color2} 20%, transparent 80%)`,
          boxShadow: `0 0 12px ${color2}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '16px'
        }}>
          <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: color2, filter: 'blur(2px)' }} />
        </div>
      );
    }

    if (tab === 'weathers') {
      if (id === 'weather_snow') return <div style={{ fontSize: '32px', marginBottom: '16px' }}>❄️</div>;
      if (id === 'weather_sand') return <div style={{ fontSize: '32px', marginBottom: '16px' }}>🏜️</div>;
      if (id === 'weather_neon') return <div style={{ fontSize: '32px', marginBottom: '16px' }}>⚡</div>;
      if (id === 'weather_fireflies') return <div style={{ fontSize: '32px', marginBottom: '16px' }}>🐝</div>;
      if (id === 'weather_leaves') return <div style={{ fontSize: '32px', marginBottom: '16px' }}>🍁</div>;
      if (id === 'weather_mist') return <div style={{ fontSize: '32px', marginBottom: '16px' }}>🌫️</div>;
      return <div style={{ fontSize: '32px', marginBottom: '16px' }}>☀️</div>;
    }

    return null;
  };

  const overlayThemeClass = darkMode ? '' : 'light-mode-modal';

  return (
    <div className={`ui-modal ${overlayThemeClass}`} style={{ 
      overflowY: 'auto', 
      padding: '36px 24px', 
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
          marginBottom: '20px'
        }}>
          <h1 style={{ 
            fontSize: '34px', 
            fontWeight: 850, 
            margin: 0, 
            letterSpacing: '1px',
            color: darkMode ? '#ffffff' : '#0f172a'
          }}>
            Remastered Customizer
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
            <span style={{ fontWeight: 800, fontSize: '17px', color: '#fbbf24' }}>{coins} Coins</span>
          </div>
        </div>

        {/* Tab Buttons Selection */}
        <div style={{
          display: 'flex',
          gap: '8px',
          overflowX: 'auto',
          paddingBottom: '8px',
          marginBottom: '28px',
          borderBottom: darkMode ? '1px solid rgba(255,255,255,0.05)' : '1px solid rgba(0,0,0,0.05)'
        }}>
          {([
            { id: 'skins', name: 'Ball Skins ✨' },
            { id: 'trails', name: 'Trail Effects 🔥' },
            { id: 'portals', name: 'Portal Styles 🌀' },
            { id: 'weathers', name: 'Weather Themes ❄️' },
            { id: 'colors', name: 'Premium Colors 🎨' }
          ] satisfies Array<{ id: StoreTab; name: string }>).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                border: 'none',
                padding: '10px 18px',
                borderRadius: '12px',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                background: activeTab === tab.id 
                  ? '#6366f1' 
                  : (darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'),
                color: activeTab === tab.id ? '#ffffff' : (darkMode ? '#94a3b8' : '#475569'),
                transition: 'all 0.2s ease',
                whiteSpace: 'nowrap'
              }}
            >
              {tab.name}
            </button>
          ))}
        </div>

        {/* Dynamic Tab Body rendering */}
        {activeTab === 'skins' && (
          <div>
            {['color', 'material', 'texture'].map((category) => {
              const catSkins = skins.filter(s => s.category === category);
              const categoryTitle = category === 'color' ? 'Solid Color Spheres' : category === 'material' ? 'Advanced Materials (Gloss/Refract/Fabric)' : 'Procedural Textures';

              return (
                <div key={category} style={{ marginBottom: '32px' }}>
                  <h2 style={{
                    fontSize: '15px',
                    fontWeight: 700,
                    marginBottom: '16px',
                    color: darkMode ? '#e2e8f0' : '#1e293b',
                    letterSpacing: '0.5px',
                    textTransform: 'uppercase'
                  }}>
                    {categoryTitle}
                  </h2>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
                    gap: '16px'
                  }}>
                    {catSkins.map((skin) => {
                      const canBuy = coins >= skin.price;
                      const buttonText = skin.equipped ? 'Equipped' : skin.unlocked ? 'Equip' : `${skin.price} Coins`;
                      const buttonBgColor = skin.equipped ? '#10b981' : skin.unlocked ? '#6366f1' : canBuy ? '#f59e0b' : 'rgba(255,255,255,0.05)';
                      const buttonTextColor = skin.equipped || skin.unlocked || canBuy ? '#ffffff' : 'rgba(255,255,255,0.3)';

                      return (
                        <div
                          key={skin.id}
                          style={{
                            borderRadius: '16px',
                            padding: '20px 14px 14px 14px',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            boxSizing: 'border-box',
                            background: darkMode ? 'rgba(15, 23, 42, 0.45)' : 'rgba(255,255,255,0.7)',
                            border: skin.equipped ? '1.5px solid #fbbf24' : '1px solid rgba(255,255,255,0.08)',
                            boxShadow: skin.equipped ? '0 0 16px rgba(251, 191, 36, 0.2)' : '0 4px 12px rgba(0,0,0,0.08)',
                          }}
                        >
                          {getSkinPreview(skin)}
                          <h3 style={{ margin: '0 0 12px 0', fontSize: '13px', fontWeight: 600, color: darkMode ? '#f1f5f9' : '#0f172a' }}>
                            {skin.name}
                          </h3>
                          <button
                            disabled={!skin.unlocked && !canBuy}
                            onClick={() => handleAction(skin, 'skin')}
                            style={{
                              border: 'none',
                              borderRadius: '10px',
                              padding: '8px 0',
                              width: '100%',
                              fontSize: '12px',
                              fontWeight: 750,
                              backgroundColor: buttonBgColor,
                              color: buttonTextColor,
                              cursor: (skin.unlocked || canBuy) ? 'pointer' : 'not-allowed',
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
          </div>
        )}

        {/* Render Trails Tab */}
        {activeTab === 'trails' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: '16px' }}>
            {trails.map((item) => {
              const canBuy = coins >= item.price;
              const buttonText = item.equipped ? 'Equipped' : item.unlocked ? 'Equip' : `${item.price} Coins`;
              const buttonBgColor = item.equipped ? '#10b981' : item.unlocked ? '#6366f1' : canBuy ? '#f59e0b' : 'rgba(255,255,255,0.05)';
              const buttonTextColor = item.equipped || item.unlocked || canBuy ? '#ffffff' : 'rgba(255,255,255,0.3)';

              return (
                <div
                  key={item.id}
                  style={{
                    borderRadius: '16px',
                    padding: '20px 14px 14px 14px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    boxSizing: 'border-box',
                    background: darkMode ? 'rgba(15, 23, 42, 0.45)' : 'rgba(255,255,255,0.7)',
                    border: item.equipped ? '1.5px solid #fbbf24' : '1px solid rgba(255,255,255,0.08)',
                    boxShadow: item.equipped ? '0 0 16px rgba(251, 191, 36, 0.2)' : '0 4px 12px rgba(0,0,0,0.08)',
                  }}
                >
                  {getCosmeticPreview(item.id, 'trails')}
                  <h3 style={{ margin: '0 0 12px 0', fontSize: '13px', fontWeight: 600, color: darkMode ? '#f1f5f9' : '#0f172a' }}>
                    {item.name}
                  </h3>
                  <button
                    disabled={!item.unlocked && !canBuy}
                    onClick={() => handleAction(item, 'trail')}
                    style={{
                      border: 'none',
                      borderRadius: '10px',
                      padding: '8px 0',
                      width: '100%',
                      fontSize: '12px',
                      fontWeight: 750,
                      backgroundColor: buttonBgColor,
                      color: buttonTextColor,
                      cursor: (item.unlocked || canBuy) ? 'pointer' : 'not-allowed',
                    }}
                  >
                    {buttonText}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Render Portals Tab */}
        {activeTab === 'portals' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: '16px' }}>
            {portals.map((item) => {
              const canBuy = coins >= item.price;
              const buttonText = item.equipped ? 'Equipped' : item.unlocked ? 'Equip' : `${item.price} Coins`;
              const buttonBgColor = item.equipped ? '#10b981' : item.unlocked ? '#6366f1' : canBuy ? '#f59e0b' : 'rgba(255,255,255,0.05)';
              const buttonTextColor = item.equipped || item.unlocked || canBuy ? '#ffffff' : 'rgba(255,255,255,0.3)';

              return (
                <div
                  key={item.id}
                  style={{
                    borderRadius: '16px',
                    padding: '20px 14px 14px 14px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    boxSizing: 'border-box',
                    background: darkMode ? 'rgba(15, 23, 42, 0.45)' : 'rgba(255,255,255,0.7)',
                    border: item.equipped ? '1.5px solid #fbbf24' : '1px solid rgba(255,255,255,0.08)',
                    boxShadow: item.equipped ? '0 0 16px rgba(251, 191, 36, 0.2)' : '0 4px 12px rgba(0,0,0,0.08)',
                  }}
                >
                  {getCosmeticPreview(item.id, 'portals')}
                  <h3 style={{ margin: '0 0 12px 0', fontSize: '13px', fontWeight: 600, color: darkMode ? '#f1f5f9' : '#0f172a' }}>
                    {item.name}
                  </h3>
                  <button
                    disabled={!item.unlocked && !canBuy}
                    onClick={() => handleAction(item, 'portal')}
                    style={{
                      border: 'none',
                      borderRadius: '10px',
                      padding: '8px 0',
                      width: '100%',
                      fontSize: '12px',
                      fontWeight: 750,
                      backgroundColor: buttonBgColor,
                      color: buttonTextColor,
                      cursor: (item.unlocked || canBuy) ? 'pointer' : 'not-allowed',
                    }}
                  >
                    {buttonText}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Render Weathers Tab */}
        {activeTab === 'weathers' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: '16px' }}>
            {weathers.map((item) => {
              const canBuy = coins >= item.price;
              const buttonText = item.equipped ? 'Equipped' : item.unlocked ? 'Equip' : `${item.price} Coins`;
              const buttonBgColor = item.equipped ? '#10b981' : item.unlocked ? '#6366f1' : canBuy ? '#f59e0b' : 'rgba(255,255,255,0.05)';
              const buttonTextColor = item.equipped || item.unlocked || canBuy ? '#ffffff' : 'rgba(255,255,255,0.3)';

              return (
                <div
                  key={item.id}
                  style={{
                    borderRadius: '16px',
                    padding: '20px 14px 14px 14px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    boxSizing: 'border-box',
                    background: darkMode ? 'rgba(15, 23, 42, 0.45)' : 'rgba(255,255,255,0.7)',
                    border: item.equipped ? '1.5px solid #fbbf24' : '1px solid rgba(255,255,255,0.08)',
                    boxShadow: item.equipped ? '0 0 16px rgba(251, 191, 36, 0.2)' : '0 4px 12px rgba(0,0,0,0.08)',
                  }}
                >
                  {getCosmeticPreview(item.id, 'weathers')}
                  <h3 style={{ margin: '0 0 12px 0', fontSize: '13px', fontWeight: 600, color: darkMode ? '#f1f5f9' : '#0f172a' }}>
                    {item.name}
                  </h3>
                  <button
                    disabled={!item.unlocked && !canBuy}
                    onClick={() => handleAction(item, 'weather')}
                    style={{
                      border: 'none',
                      borderRadius: '10px',
                      padding: '8px 0',
                      width: '100%',
                      fontSize: '12px',
                      fontWeight: 750,
                      backgroundColor: buttonBgColor,
                      color: buttonTextColor,
                      cursor: (item.unlocked || canBuy) ? 'pointer' : 'not-allowed',
                    }}
                  >
                    {buttonText}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Render Premium Colors Tab */}
        {activeTab === 'colors' && (
          <div style={{
            background: darkMode ? 'rgba(15, 23, 42, 0.45)' : 'rgba(255,255,255,0.7)',
            padding: '28px',
            borderRadius: '20px',
            border: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            flexDirection: 'column',
            gap: '24px'
          }}>
            <h2 style={{ fontSize: '16px', fontWeight: 700, color: darkMode ? '#ffffff' : '#0f172a', margin: 0 }}>
              Premium Cosmetics Customizer
            </h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
              
              {/* Ball Glow Color Override */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span style={{ fontSize: '13px', fontWeight: 600, opacity: 0.8, color: darkMode ? '#e2e8f0' : '#475569' }}>
                  Ball Glow Color 💡
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <input
                    type="color"
                    value={premiumGlowColor}
                    onChange={(e) => setPremiumGlowColor(e.target.value)}
                    style={{
                      border: 'none',
                      width: '44px',
                      height: '44px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      background: 'none'
                    }}
                  />
                  <span style={{ fontFamily: 'monospace', fontSize: '14px' }}>{premiumGlowColor.toUpperCase()}</span>
                </div>
              </div>

              {/* Custom Trail Color Override */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span style={{ fontSize: '13px', fontWeight: 600, opacity: 0.8, color: darkMode ? '#e2e8f0' : '#475569' }}>
                  Custom Trail Color ⚡
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <input
                    type="color"
                    value={premiumTrailColor}
                    onChange={(e) => setPremiumTrailColor(e.target.value)}
                    style={{
                      border: 'none',
                      width: '44px',
                      height: '44px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      background: 'none'
                    }}
                  />
                  <span style={{ fontFamily: 'monospace', fontSize: '14px' }}>{premiumTrailColor.toUpperCase()}</span>
                </div>
                <div style={{ fontSize: '11px', opacity: 0.5 }}>Applies to Equipped Neon Trail only</div>
              </div>

              {/* Shadow Bias Color Override */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span style={{ fontSize: '13px', fontWeight: 600, opacity: 0.8, color: darkMode ? '#e2e8f0' : '#475569' }}>
                  Dynamic Ambient Shadow Color 👤
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <input
                    type="color"
                    value={premiumShadowColor}
                    onChange={(e) => setPremiumShadowColor(e.target.value)}
                    style={{
                      border: 'none',
                      width: '44px',
                      height: '44px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      background: 'none'
                    }}
                  />
                  <span style={{ fontFamily: 'monospace', fontSize: '14px' }}>{premiumShadowColor.toUpperCase()}</span>
                </div>
              </div>

            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '36px' }}>
          <button 
            onClick={() => setPhase('menu')} 
            className="menu-btn"
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              padding: '12px 36px',
              borderRadius: '12px',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
              justifyContent: 'center',
              display: 'inline-flex',
            }}
          >
            Back to Menu
          </button>
        </div>
      </div>
    </div>
  );
}
