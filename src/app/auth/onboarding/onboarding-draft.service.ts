import { Injectable } from '@angular/core';

const DRAFT_KEY = 'sportdate_onboarding_draft';

export interface OnboardingDraft {
  selectedSportIndices: number[];
  skills: { sportId: number; sportName: string; level: string }[];
  location: {
    city: string;
    birthdate: string;
    lat: number | null;
    lng: number | null;
    searchRadius: number;
  };
  availability: {
    freeSchedule: boolean;
    slots: { dayOfWeek: number; timeFrom: string; timeTo: string }[];
  };
}

@Injectable({ providedIn: 'root' })
export class OnboardingDraftService {
  save(draft: Partial<OnboardingDraft>): void {
    const current = this.load() ?? {};
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ ...current, ...draft }));
  }

  load(): OnboardingDraft | null {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as OnboardingDraft;
    } catch {
      return null;
    }
  }

  clear(): void {
    sessionStorage.removeItem(DRAFT_KEY);
  }
}
