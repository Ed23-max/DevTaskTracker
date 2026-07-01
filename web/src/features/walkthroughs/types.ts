/** Types for the Walkthroughs feature — weekly ~30-min per-builder review sessions. */

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
}

/** DevTracker.Engagement.Walkthroughs.WalkthroughNoteDto */
export interface WalkthroughNoteDto {
  id: string;
  walkthroughId: string;
  sessionDate: string;
  notes: string;
  outcome: string | null;
  authorId: string;
}

/** DevTracker.Engagement.Walkthroughs.WalkthroughDto */
export interface WalkthroughDto {
  id: string;
  creationTime: string;
  title: string;
  description: string | null;
  builderId: string;
  projectId: string | null;
  processId: string | null;
  cadence: string;
  nextSessionAt: string | null;
  durationMinutes: number;
  notes: WalkthroughNoteDto[];
}

/** DevTracker.Engagement.Walkthroughs.CreateUpdateWalkthroughDto */
export interface CreateUpdateWalkthroughDto {
  title: string;
  description?: string | null;
  builderId: string;
  projectId?: string | null;
  processId?: string | null;
  cadence: string;
  nextSessionAt?: string | null;
  durationMinutes: number;
}

/** DevTracker.Engagement.Walkthroughs.AddWalkthroughNoteDto */
export interface AddWalkthroughNoteDto {
  sessionDate: string;
  notes: string;
  outcome?: string | null;
}

/** Common cadence presets; the field also accepts free text server-side. */
export const CADENCE_OPTIONS = ['Weekly', 'Fortnightly', 'Monthly', 'Ad-hoc'] as const;
