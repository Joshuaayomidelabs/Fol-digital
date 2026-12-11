import { isSupabaseConfigured, supabase } from './supabase';

export type LevelKey =
  | 'learner'
  | 'builder'
  | 'professional'
  | 'leader'
  | 'mentor';

export type BadgeKey =
  | 'first_title'
  | 'perfect_score'
  | 'three_titles'
  | 'five_titles';

export interface LevelInfo {
  key: LevelKey;
  name: string;
  sort: number;
  min_points: number;
}

export interface BadgeEarned {
  key: BadgeKey;
  earned_at: string;
}

export interface UserProgress {
  total_points: number;
  level: LevelInfo;
  next_level: LevelInfo | null;
  completed_item_ids: string[];
  badges: BadgeEarned[];
}

export interface QuizQuestionPublic {
  id: string;
  position: number;
  question: string;
  options: [string, string, string, string];
}

export interface QuizQuestionResult {
  correct: boolean;
  explanation: string | null;
}

export interface QuizSubmitResult {
  score: number;
  total: number;
  passed: boolean;
  already_completed: boolean;
  points_awarded: number;
  total_points: number;
  leveled_up: boolean;
  level: {
    key: LevelKey;
    name: string;
    sort: number;
  };
  new_badges: BadgeKey[];
  results: QuizQuestionResult[];
}

export interface LevelVisualMeta {
  key: LevelKey;
  name: string;
  sort: number;
  stars: 1 | 2 | 3 | 4 | 5;
  color: string;
  hasGoldRing: boolean;
  defaultMinPoints: number;
}

export const LEVEL_CONFIG: Record<LevelKey, LevelVisualMeta> = {
  learner: {
    key: 'learner',
    name: 'Learner',
    sort: 1,
    stars: 1,
    color: '#27C393',
    hasGoldRing: false,
    defaultMinPoints: 0,
  },
  builder: {
    key: 'builder',
    name: 'Builder',
    sort: 2,
    stars: 2,
    color: '#C9853A',
    hasGoldRing: false,
    defaultMinPoints: 100,
  },
  professional: {
    key: 'professional',
    name: 'Professional',
    sort: 3,
    stars: 3,
    color: '#3F7FD9',
    hasGoldRing: false,
    defaultMinPoints: 250,
  },
  leader: {
    key: 'leader',
    name: 'Leader',
    sort: 4,
    stars: 4,
    color: '#E0A91F',
    hasGoldRing: false,
    defaultMinPoints: 500,
  },
  mentor: {
    key: 'mentor',
    name: 'Mentor',
    sort: 5,
    stars: 5,
    color: '#0B7A5A',
    hasGoldRing: true,
    defaultMinPoints: 1000,
  },
};

export interface BadgeMeta {
  key: BadgeKey;
  name: string;
  hint: string;
  accentColor: string;
}

export const BADGE_LIST: BadgeMeta[] = [
  {
    key: 'first_title',
    name: 'First Steps',
    hint: 'Pass your first title quiz',
    accentColor: '#27C393',
  },
  {
    key: 'perfect_score',
    name: 'Perfect Score',
    hint: 'Get 5 out of 5 on any quiz',
    accentColor: '#E0A91F',
  },
  {
    key: 'three_titles',
    name: 'Steady Learner',
    hint: 'Complete 3 titles',
    accentColor: '#3F7FD9',
  },
  {
    key: 'five_titles',
    name: 'Dedicated Reader',
    hint: 'Complete 5 titles',
    accentColor: '#0B7A5A',
  },
];

export const BADGE_MAP: Record<BadgeKey, BadgeMeta> = {
  first_title: BADGE_LIST[0],
  perfect_score: BADGE_LIST[1],
  three_titles: BADGE_LIST[2],
  five_titles: BADGE_LIST[3],
};

export const FALLBACK_LEVELS: LevelInfo[] = (
  Object.values(LEVEL_CONFIG) as LevelVisualMeta[]
)
  .slice()
  .sort((a, b) => a.sort - b.sort)
  .map((meta) => ({
    key: meta.key,
    name: meta.name,
    sort: meta.sort,
    min_points: meta.defaultMinPoints,
  }));

export function normalizeLevelKey(value: unknown): LevelKey {
  if (
    value === 'learner' ||
    value === 'builder' ||
    value === 'professional' ||
    value === 'leader' ||
    value === 'mentor'
  ) {
    return value;
  }
  return 'learner';
}

export function normalizeBadgeKey(value: unknown): BadgeKey | null {
  if (
    value === 'first_title' ||
    value === 'perfect_score' ||
    value === 'three_titles' ||
    value === 'five_titles'
  ) {
    return value;
  }
  return null;
}

export function getLevelMeta(key: unknown): LevelVisualMeta {
  return LEVEL_CONFIG[normalizeLevelKey(key)];
}

function parseLevelInfo(raw: unknown): LevelInfo | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const key = normalizeLevelKey(obj.key);
  const fallback = LEVEL_CONFIG[key];
  return {
    key,
    name: typeof obj.name === 'string' && obj.name.trim() ? obj.name : fallback.name,
    sort: typeof obj.sort === 'number' && Number.isFinite(obj.sort) ? obj.sort : fallback.sort,
    min_points:
      typeof obj.min_points === 'number' && Number.isFinite(obj.min_points)
        ? obj.min_points
        : fallback.defaultMinPoints,
  };
}

export function createEmptyProgress(): UserProgress {
  const first = FALLBACK_LEVELS[0];
  const second = FALLBACK_LEVELS[1] ?? null;
  return {
    total_points: 0,
    level: first,
    next_level: second,
    completed_item_ids: [],
    badges: [],
  };
}

export async function fetchQuiz(
  itemId: string
): Promise<{ data: QuizQuestionPublic[]; error: boolean }> {
  if (!supabase || !isSupabaseConfigured || !itemId) {
    return { data: [], error: false };
  }

  try {
    const { data, error } = await supabase.rpc('get_quiz', {
      p_item_id: itemId,
    });

    if (error) {
      return { data: [], error: true };
    }

    if (!Array.isArray(data)) {
      return { data: [], error: false };
    }

    const parsed: QuizQuestionPublic[] = [];
    for (const rawItem of data) {
      if (!rawItem || typeof rawItem !== 'object') continue;
      const row = rawItem as Record<string, unknown>;
      const rawOptions = Array.isArray(row.options) ? row.options : [];
      if (rawOptions.length !== 4) continue;
      const options: [string, string, string, string] = [
        String(rawOptions[0] ?? ''),
        String(rawOptions[1] ?? ''),
        String(rawOptions[2] ?? ''),
        String(rawOptions[3] ?? ''),
      ];
      const question = typeof row.question === 'string' ? row.question : '';
      const id = typeof row.id === 'string' ? row.id : `q-${parsed.length + 1}`;
      const position =
        typeof row.position === 'number' && Number.isFinite(row.position)
          ? row.position
          : parsed.length + 1;

      if (!question.trim()) continue;
      parsed.push({ id, position, question, options });
    }

    parsed.sort((a, b) => a.position - b.position);
    return { data: parsed, error: false };
  } catch {
    return { data: [], error: true };
  }
}

export async function submitQuiz(
  itemId: string,
  answers: number[]
): Promise<{ data: QuizSubmitResult | null; error: string | null }> {
  if (!supabase || !isSupabaseConfigured) {
    return {
      data: null,
      error: 'Quiz submission is not available right now.',
    };
  }

  try {
    const { data, error } = await supabase.rpc('submit_quiz', {
      p_item_id: itemId,
      p_answers: answers,
    });

    if (error || !data || typeof data !== 'object') {
      return {
        data: null,
        error: 'Unable to submit your quiz right now. Please try again.',
      };
    }

    const obj = data as Record<string, unknown>;
    const rawLevel =
      obj.level && typeof obj.level === 'object'
        ? (obj.level as Record<string, unknown>)
        : {};
    const levelKey = normalizeLevelKey(rawLevel.key);
    const levelFallback = LEVEL_CONFIG[levelKey];

    const rawBadges = Array.isArray(obj.new_badges) ? obj.new_badges : [];
    const new_badges: BadgeKey[] = [];
    for (const b of rawBadges) {
      const normalized = normalizeBadgeKey(b);
      if (normalized && !new_badges.includes(normalized)) {
        new_badges.push(normalized);
      }
    }

    const rawResults = Array.isArray(obj.results) ? obj.results : [];
    const results: QuizQuestionResult[] = rawResults.map((entry) => {
      if (!entry || typeof entry !== 'object') {
        return { correct: false, explanation: null };
      }
      const r = entry as Record<string, unknown>;
      return {
        correct: Boolean(r.correct),
        explanation:
          typeof r.explanation === 'string' && r.explanation.trim()
            ? r.explanation.trim()
            : null,
      };
    });

    const total =
      typeof obj.total === 'number' && Number.isFinite(obj.total)
        ? obj.total
        : results.length || answers.length;
    const score =
      typeof obj.score === 'number' && Number.isFinite(obj.score)
        ? obj.score
        : 0;

    return {
      data: {
        score,
        total,
        passed: Boolean(obj.passed),
        already_completed: Boolean(obj.already_completed),
        points_awarded:
          typeof obj.points_awarded === 'number' &&
          Number.isFinite(obj.points_awarded)
            ? obj.points_awarded
            : 0,
        total_points:
          typeof obj.total_points === 'number' &&
          Number.isFinite(obj.total_points)
            ? obj.total_points
            : 0,
        leveled_up: Boolean(obj.leveled_up),
        level: {
          key: levelKey,
          name:
            typeof rawLevel.name === 'string' && rawLevel.name.trim()
              ? rawLevel.name
              : levelFallback.name,
          sort:
            typeof rawLevel.sort === 'number' && Number.isFinite(rawLevel.sort)
              ? rawLevel.sort
              : levelFallback.sort,
        },
        new_badges,
        results,
      },
      error: null,
    };
  } catch {
    return {
      data: null,
      error: 'Unable to submit your quiz right now. Please try again.',
    };
  }
}

export async function fetchMyProgress(): Promise<{
  data: UserProgress | null;
  error: boolean;
}> {
  if (!supabase || !isSupabaseConfigured) {
    return { data: null, error: true };
  }

  try {
    const { data, error } = await supabase.rpc('get_my_progress');
    if (error || !data || typeof data !== 'object') {
      return { data: null, error: true };
    }

    const obj = data as Record<string, unknown>;
    const level = parseLevelInfo(obj.level) ?? FALLBACK_LEVELS[0];
    const next_level = obj.next_level ? parseLevelInfo(obj.next_level) : null;

    const completed_item_ids = Array.isArray(obj.completed_item_ids)
      ? obj.completed_item_ids.filter(
          (id): id is string => typeof id === 'string' && id.length > 0
        )
      : [];

    const badges: BadgeEarned[] = [];
    if (Array.isArray(obj.badges)) {
      for (const entry of obj.badges) {
        if (!entry || typeof entry !== 'object') continue;
        const b = entry as Record<string, unknown>;
        const key = normalizeBadgeKey(b.key);
        if (!key) continue;
        badges.push({
          key,
          earned_at: typeof b.earned_at === 'string' ? b.earned_at : '',
        });
      }
    }

    return {
      data: {
        total_points:
          typeof obj.total_points === 'number' &&
          Number.isFinite(obj.total_points)
            ? obj.total_points
            : 0,
        level,
        next_level,
        completed_item_ids,
        badges,
      },
      error: false,
    };
  } catch {
    return { data: null, error: true };
  }
}

export async function fetchLevels(): Promise<{
  data: LevelInfo[];
  error: boolean;
}> {
  if (!supabase || !isSupabaseConfigured) {
    return { data: FALLBACK_LEVELS, error: true };
  }

  try {
    const { data, error } = await supabase
      .from('levels')
      .select('key, name, sort, min_points')
      .order('sort', { ascending: true });

    if (error || !Array.isArray(data) || data.length === 0) {
      return { data: FALLBACK_LEVELS, error: true };
    }

    const parsed: LevelInfo[] = [];
    for (const row of data) {
      const info = parseLevelInfo(row);
      if (info) parsed.push(info);
    }

    if (parsed.length === 0) {
      return { data: FALLBACK_LEVELS, error: true };
    }

    parsed.sort((a, b) => a.sort - b.sort);
    return { data: parsed, error: false };
  } catch {
    return { data: FALLBACK_LEVELS, error: true };
  }
}
