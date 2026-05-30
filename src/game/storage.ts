import type { Skin } from './types';
import { INITIAL_SKINS } from './constants';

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

  // Helper to load detailed Skin structs based on configuration
  loadSkinsState(): Skin[] {
    const purchased = this.getPurchasedSkins();
    const equipped = this.getEquippedSkin();

    return INITIAL_SKINS.map(skin => ({
      ...skin,
      unlocked: purchased.includes(skin.id),
      equipped: skin.id === equipped
    }));
  }
};
