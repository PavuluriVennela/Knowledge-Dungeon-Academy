/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  points: number;
  damage: number;
}

export interface Level {
  id: string;
  title: string;
  description: string;
  isBoss: boolean;
  questions: Question[];
  monsterName: string;
  monsterHp: number;
  monsterMaxHp: number;
  rewardGold: number;
  rewardXp: number;
  rewardItem?: string;
}

export interface Course {
  id: string;
  title: string;
  category: string;
  description: string;
  iconName: string; // lucide icon identifier
  difficulty: "Beginner" | "Intermediate" | "Hard" | "Expert";
  levels: Level[];
}

export interface InventoryItem {
  id: string;
  name: string;
  description: string;
  icon: string;
  cost: number;
  type: "consumable" | "equipment";
  effect: "heal" | "shield" | "multiplier" | "hint";
  value: number; // e.g. heal 40 HP, 1.5x multi
  eqSlot?: "head" | "body" | "accessory";
  purchased: boolean;
  equipped?: boolean;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  category: string;
}

export interface PlayerStats {
  level: number;
  xp: number;
  xpToNextLevel: number;
  gold: number;
  hp: number;
  maxHp: number;
  questionsAnswered: number;
  correctAnswers: number;
  consecutiveCorrect: number;
  weakAreas: string[];
  strongAreas: string[];
}

export interface UserCredentials {
  username: string;
  password?: string;
  guildClass: string;
  avatar: string;
  title: string;
  lastLogin: string;
}

export interface PlayerState {
  stats: PlayerStats;
  inventory: InventoryItem[];
  badges: Badge[];
  unlockedLevels: string[]; // List of levelIds unlocked
  completedLevels: string[]; // List of levelIds finished
  courseProgress: Record<string, number>; // courseId -> levelIndex completed
  difficultyMultiplier: number; // 1.0 (Normal), 1.25 (Hard), 0.75 (Easy) based on adaptation
}

export interface LeaderboardEntry {
  id: string;
  rank: number;
  name: string;
  class: string;
  score: number;
  avatar: string;
  isPlayer?: boolean;
  isReal?: boolean;
}

export interface Companion {
  id: string;
  name: string;
  class: string;
  role: string;
  avatar: string;
  hp: number;
  maxHp: number;
  status: "idle" | "ready" | "casting" | "knocked_out";
  specialMove: string;
}

export interface RaidLog {
  id: string;
  timestamp: string;
  message: string;
  type: "player" | "companion" | "boss" | "system";
}
