import type { UserProgress } from '../types';
import { createInitialProgress, sanitizeProgress } from './quizEngine';

const STORAGE_KEY = 'wonder_world_bilingual_progress_v1';

export function loadProgress(): UserProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    return sanitizeProgress(JSON.parse(raw));
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota or private-mode errors gracefully
  }
}

export function clearAllSavedProgress(): UserProgress {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return createInitialProgress();
}
