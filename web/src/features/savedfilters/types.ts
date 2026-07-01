/** Types for the Saved Filters feature (Engagement.SavedFilters). */

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
}

/** DevTracker.Engagement.SavedFilters.SavedFilterDto */
export interface SavedFilterDto {
  id: string;
  creationTime: string;
  creatorId: string | null;
  userId: string;
  name: string;
  entityType: string | null;
  queryJson: string | null;
  isShared: boolean;
}

/** DevTracker.Engagement.SavedFilters.CreateUpdateSavedFilterDto */
export interface CreateUpdateSavedFilterDto {
  name: string;
  entityType: string;
  queryJson: string;
  isShared: boolean;
}
