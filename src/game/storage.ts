import type { Skin, CosmeticItem, Achievement } from './types';
import { INITIAL_SKINS, INITIAL_PORTALS, INITIAL_WEATHERS, INITIAL_ACHIEVEMENTS } from './constants';

const KEY_COINS = 'zigzag_coins';
const KEY_HIGH_SCORE = 'zigzag_high_score';
const KEY_UNLOCKED_LEVELS = 'zigzag_unlocked_levels';
const KEY_COMPLETED_LEVELS = 'zigzag_completed_levels';
const KEY_LEVEL_STARS = 'zigzag_level_stars';
const KEY_LEVEL_BEST_TIME = 'zigzag_level_best_time';
const KEY_PURCHASED_SKINS = 'zigzag_purchased_skins';
const KEY_EQUIPPED_SKIN = 'zigzag_equipped_skin';
const KEY_SOUND = 'zigzag_sound_enabled';
const KEY_DARK = 'zigzag_dark_mode';

// Remastered cosmetic keys
const KEY_PURCHASED_PORTALS = 'zigzag_purchased_portals';
const KEY_EQUIPPED_PORTAL = 'zigzag_equipped_portal';
const KEY_PURCHASED_WEATHERS = 'zigzag_purchased_weathers';
const KEY_EQUIPPED_WEATHER = 'zigzag_equipped_weather';

// Achievements key
const KEY_ACHIEVEMENTS = 'zigzag_achievements_progress';

export const storage = {
  getCoins(): number {
    const val = localStorage.getItem(KEY_COINS);
    return val ? parseInt(val, 10) : 0;
  },

  setCoins(coins: number): void {
    localStorage.setItem(KEY_COINS, coins.toString());
  },

  getHighScore(): number {
    const val = localStorage.getItem(KEY_HIGH_SCORE);
    return val ? parseInt(val, 10) : 0;
  },

  setHighScore(score: number): void {
    localStorage.setItem(KEY_HIGH_SCORE, score.toString());
  },

  getUnlockedLevels(): number[] {
    const val = localStorage.getItem(KEY_UNLOCKED_LEVELS);
    return val ? JSON.parse(val) : [1];
  },

  setUnlockedLevels(levels: number[]): void {
    localStorage.setItem(KEY_UNLOCKED_LEVELS, JSON.stringify(levels));
  },

  getCompletedLevels(): number[] {
    const val = localStorage.getItem(KEY_COMPLETED_LEVELS);
    return val ? JSON.parse(val) : [];
  },

  setCompletedLevels(levels: number[]): void {
    localStorage.setItem(KEY_COMPLETED_LEVELS, JSON.stringify(levels));
  },

  getLevelStars(): Record<number, number> {
    const val = localStorage.getItem(KEY_LEVEL_STARS);
    return val ? JSON.parse(val) : {};
  },

  setLevelStars(stars: Record<number, number>): void {
    localStorage.setItem(KEY_LEVEL_STARS, JSON.stringify(stars));
  },

  getLevelBestTimes(): Record<number, number> {
    const val = localStorage.getItem(KEY_LEVEL_BEST_TIME);
    return val ? JSON.parse(val) : {};
  },

  setLevelBestTimes(times: Record<number, number>): void {
    localStorage.setItem(KEY_LEVEL_BEST_TIME, JSON.stringify(times));
  },

  getPurchasedSkins(): string[] {
    const val = localStorage.getItem(KEY_PURCHASED_SKINS);
    return val ? JSON.parse(val) : ['skin_default'];
  },

  setPurchasedSkins(skins: string[]): void {
    localStorage.setItem(KEY_PURCHASED_SKINS, JSON.stringify(skins));
  },

  getEquippedSkin(): string {
    return localStorage.getItem(KEY_EQUIPPED_SKIN) || 'skin_default';
  },

  setEquippedSkin(skinId: string): void {
    localStorage.setItem(KEY_EQUIPPED_SKIN, skinId);
  },

  getSoundEnabled(): boolean {
    const val = localStorage.getItem(KEY_SOUND);
    return val !== 'false'; // Default to true
  },

  setSoundEnabled(enabled: boolean): void {
    localStorage.setItem(KEY_SOUND, enabled.toString());
  },

  getDarkMode(): boolean {
    const val = localStorage.getItem(KEY_DARK);
    return val === 'true'; // Default to false
  },

  setDarkMode(enabled: boolean): void {
    localStorage.setItem(KEY_DARK, enabled.toString());
  },

  // Remastered Trails

  // Remastered Portals
  getPurchasedPortals(): string[] {
    const val = localStorage.getItem(KEY_PURCHASED_PORTALS);
    return val ? JSON.parse(val) : ['portal_default'];
  },

  setPurchasedPortals(portals: string[]): void {
    localStorage.setItem(KEY_PURCHASED_PORTALS, JSON.stringify(portals));
  },

  getEquippedPortal(): string {
    return localStorage.getItem(KEY_EQUIPPED_PORTAL) || 'portal_default';
  },

  setEquippedPortal(portalId: string): void {
    localStorage.setItem(KEY_EQUIPPED_PORTAL, portalId);
  },

  // Remastered Weathers
  getPurchasedWeathers(): string[] {
    const val = localStorage.getItem(KEY_PURCHASED_WEATHERS);
    return val ? JSON.parse(val) : ['weather_default'];
  },

  setPurchasedWeathers(weathers: string[]): void {
    localStorage.setItem(KEY_PURCHASED_WEATHERS, JSON.stringify(weathers));
  },

  getEquippedWeather(): string {
    return localStorage.getItem(KEY_EQUIPPED_WEATHER) || 'weather_default';
  },

  setEquippedWeather(weatherId: string): void {
    localStorage.setItem(KEY_EQUIPPED_WEATHER, weatherId);
  },


  // Achievements Progress
  getAchievements(): Achievement[] {
    const val = localStorage.getItem(KEY_ACHIEVEMENTS);
    if (!val) return INITIAL_ACHIEVEMENTS;
    try {
      const parsed: Achievement[] = JSON.parse(val);
      // Merge with initial just in case schema changes
      return INITIAL_ACHIEVEMENTS.map(initial => {
        const saved = parsed.find(p => p.id === initial.id);
        return saved ? { ...initial, ...saved } : initial;
      });
    } catch {
      return INITIAL_ACHIEVEMENTS;
    }
  },

  setAchievements(achievements: Achievement[]): void {
    localStorage.setItem(KEY_ACHIEVEMENTS, JSON.stringify(achievements));
  },

  // Helper to load detailed structs
  loadSkinsState(): Skin[] {
    const purchased = this.getPurchasedSkins();
    const equipped = this.getEquippedSkin();

    return INITIAL_SKINS.map(skin => ({
      ...skin,
      unlocked: purchased.includes(skin.id),
      equipped: skin.id === equipped
    }));
  },


  loadPortalsState(): CosmeticItem[] {
    const purchased = this.getPurchasedPortals();
    const equipped = this.getEquippedPortal();

    return INITIAL_PORTALS.map(item => ({
      ...item,
      unlocked: purchased.includes(item.id),
      equipped: item.id === equipped
    }));
  },

  loadWeathersState(): CosmeticItem[] {
    const purchased = this.getPurchasedWeathers();
    const equipped = this.getEquippedWeather();

    return INITIAL_WEATHERS.map(item => ({
      ...item,
      unlocked: purchased.includes(item.id),
      equipped: item.id === equipped
    }));
  }
};
