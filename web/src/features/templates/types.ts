/** Shapes for the process-template (reusability) feature — mirror the backend DTOs. */

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
}

/** WorkItemType (DevTracker.Enums.WorkItemType) — value order matches the backend enum. */
export const WORK_ITEM_TYPE_LABELS: Record<number, string> = {
  0: 'Epic',
  1: 'Feature',
  2: 'Task',
  3: 'Subtask',
  4: 'Bug',
  5: 'Change Request',
  6: 'Technical Debt',
  7: 'Spike',
  8: 'Documentation',
};

export interface ProcessTemplateItemDto {
  id: string;
  templateId: string;
  parentItemId: string | null;
  title: string;
  type: number;
  order: number;
  storyPoints: number | null;
  estimateMinutes: number | null;
}

export interface ProcessTemplateDto {
  id: string;
  name: string;
  description: string | null;
  sourceProjectId: string | null;
  ownerId: string | null;
  itemCount: number;
  items: ProcessTemplateItemDto[];
  creationTime: string;
  lastModificationTime: string | null;
}

export interface CreateUpdateProcessTemplateDto {
  name: string;
  description?: string | null;
  sourceProjectId?: string | null;
  ownerId?: string | null;
}

export interface CreateFromProcessInput {
  processId: string;
  name: string;
}

export interface InstantiateTemplateInput {
  templateId: string;
  projectId: string;
}

export interface ProcessInstantiationResultDto {
  processId: string;
  moduleCount: number;
  workItemCount: number;
}

/** Minimal project/process shapes for the selectors. */
export interface ProjectLite {
  id: string;
  title: string | null;
  key?: string | null;
}

export interface ProcessLite {
  id: string;
  title: string | null;
  projectId: string;
}
