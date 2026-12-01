export type Difficulty = "E" | "M" | "H";
export type ItemType = "video" | "problem";

export interface Video {
  id: number;
  title: string;
  youtube_id: string;
}

export interface Problem {
  id: number;
  title: string;
  slug: string;
  difficulty: Difficulty;
}

export interface Day {
  day: number;
  phase: number;
  topic: string;
  gfg_url: string | null;
  note: string | null;
  content_videos: Video[];
  content_problems: Problem[];
}

/** Stats exactly as the RPCs return them. Some RPCs omit streak_best. */
export interface Stats {
  xp: number;
  level: number;
  streak_current: number;
  streak_best?: number;
  last_active_date?: string | null;
}

export interface ActivityDay {
  date: string;
  xp: number;
  items: number;
}

export interface DashboardData {
  stats: Stats | null;
  videos_done: number;
  videos_total: number;
  problems_done: number;
  problems_total: number;
  revisions_due: number;
  activity: ActivityDay[];
}

export interface RevisionDue {
  revision_id: number;
  problem_id: number;
  title: string;
  slug: string;
  difficulty: Difficulty;
  due_date: string;
  interval_index: number;
}

export const itemKey = (type: ItemType, id: number) => `${type}:${id}`;

export const youtubeUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
export const leetcodeUrl = (slug: string) => `https://leetcode.com/problems/${slug}/`;

export const PHASES = [
  "Foundations",
  "Core Patterns",
  "Advanced Structures",
  "Mock Interviews",
] as const;

export const phaseName = (p: number) => PHASES[p] ?? `Phase ${p + 1}`;

const PHASES_SHORT = ["Basics", "Core", "Advanced", "Mocks"] as const;
export const phaseShort = (p: number) => PHASES_SHORT[p] ?? `P${p + 1}`;

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  E: "Easy",
  M: "Medium",
  H: "Hard",
};

/**
 * XP threshold where a level starts, from the contract's documented formula
 * (level = floor(sqrt(xp/100)) + 1). Used only to draw the progress bar
 * toward the next level; the level itself always comes from the server.
 */
export const levelFloorXp = (level: number) => 100 * (level - 1) ** 2;
