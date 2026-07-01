import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useApi } from '@/lib/useApi';
import { useAuth } from '@/features/auth/auth-context';
import { toastError, toastSuccess } from '@/features/common';
import type { PagedResult } from '@/features/hierarchy/types';
import type {
  ActivityLogDto,
  AssignWorkItemLabelDto,
  AttachmentDownloadDto,
  AttachmentDto,
  ChecklistDto,
  CommentDto,
  CreateActivityLogDto,
  CreateUpdateCommentDto,
  CreateUpdateLabelDto,
  CreateUpdateWatcherDto,
  CreateUpdateWorkItemDto,
  LabelDto,
  QaFeedbackDto,
  TimeLogDto,
  WatcherDto,
  WorkItemDto,
  WorkItemLinkDto,
  WorkItemLinkType,
  WorkItemPriority,
  WorkItemStatus,
  WorkItemType,
} from './types';

/** Pull the backend's friendly message out of an ABP RemoteServiceError. */
export function apiErrorMessage(error: unknown, fallback = 'Something went wrong.'): string {
  return (
    (error as { response?: { data?: { error?: { message?: string } } } })
      ?.response?.data?.error?.message || fallback
  );
}

const MAX = 200;
const ENTITY_TYPE = 'WorkItem';

interface ListResult<T> {
  items: T[];
}

// --- Work items --------------------------------------------------------------

export interface WorkItemFilters {
  projectId?: string;
  moduleId?: string;
  assigneeId?: string;
  type?: WorkItemType;
  status?: WorkItemStatus;
  priority?: WorkItemPriority;
  filter?: string;
}

export function useWorkItems(filters: WorkItemFilters = {}, enabled = true) {
  const api = useApi();
  return useQuery({
    queryKey: ['work-items', filters],
    queryFn: () =>
      api.get<PagedResult<WorkItemDto>>('/app/work-item', {
        params: {
          ProjectId: filters.projectId || undefined,
          ModuleId: filters.moduleId || undefined,
          AssigneeId: filters.assigneeId || undefined,
          Type: filters.type,
          Status: filters.status,
          Priority: filters.priority,
          Filter: filters.filter || undefined,
          MaxResultCount: MAX,
          Sorting: 'creationTime desc',
        },
      }),
    enabled,
  });
}

export function useWorkItem(id: string | undefined) {
  const api = useApi();
  return useQuery({
    queryKey: ['work-item', id],
    queryFn: () => api.get<WorkItemDto>(`/app/work-item/${id}`),
    enabled: !!id,
  });
}

export function useChildWorkItems(parentWorkItemId: string | undefined, enabled = true) {
  const api = useApi();
  return useQuery({
    queryKey: ['work-items', 'children', parentWorkItemId],
    queryFn: () =>
      api.get<PagedResult<WorkItemDto>>('/app/work-item', {
        params: {
          ParentWorkItemId: parentWorkItemId,
          MaxResultCount: MAX,
          Sorting: 'order',
        },
      }),
    enabled: enabled && !!parentWorkItemId,
  });
}

function invalidateWorkItems(qc: ReturnType<typeof useQueryClient>, id?: string) {
  qc.invalidateQueries({ queryKey: ['work-items'] });
  // Keep the Kanban board (agile feature) in sync with drawer-driven changes.
  qc.invalidateQueries({ queryKey: ['agile', 'work-items'] });
  if (id) qc.invalidateQueries({ queryKey: ['work-item', id] });
}

export function useSaveWorkItem() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id?: string; dto: CreateUpdateWorkItemDto }) =>
      id
        ? api.put<WorkItemDto>(`/app/work-item/${id}`, dto)
        : api.post<WorkItemDto>('/app/work-item', dto),
    onSuccess: (_d, vars) => invalidateWorkItems(qc, vars.id),
  });
}

export function useDeleteWorkItem() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/app/work-item/${id}`),
    onSuccess: () => invalidateWorkItems(qc),
  });
}

export function useChangeStatus() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, target }: { id: string; target: WorkItemStatus }) =>
      api.post<WorkItemDto>(`/app/work-item/${id}/change-status`, { target }, {
        params: { target },
      }),
    onSuccess: (_d, vars) => {
      invalidateWorkItems(qc, vars.id);
      qc.invalidateQueries({ queryKey: ['qa-feedback', vars.id] });
    },
    onError: (err) => toastError('Could not change status', apiErrorMessage(err)),
  });
}

export function useAssignWorkItem() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, assigneeId }: { id: string; assigneeId: string }) =>
      api.post<WorkItemDto>(`/app/work-item/${id}/assign/${assigneeId}`),
    onSuccess: (_d, vars) => invalidateWorkItems(qc, vars.id),
  });
}

// --- Two-sided completion + QA/PO workflow -----------------------------------

/** Shared success/error handling for the single-id workflow POSTs. */
function useWorkflowAction<TVars extends { id: string }>(
  action: (vars: TVars) => Promise<WorkItemDto>,
  successTitle: string,
  errorTitle: string,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSuccess: (_d, vars) => {
      invalidateWorkItems(qc, vars.id);
      qc.invalidateQueries({ queryKey: ['qa-feedback', vars.id] });
      toastSuccess(successTitle);
    },
    onError: (err) => toastError(errorTitle, apiErrorMessage(err)),
  });
}

export function useMarkDeveloperComplete() {
  const api = useApi();
  return useWorkflowAction(
    ({ id }: { id: string }) =>
      api.post<WorkItemDto>(`/app/work-item/${id}/mark-developer-complete`),
    'Marked developer-complete',
    'Could not mark developer-complete',
  );
}

export function useQaVerify() {
  const api = useApi();
  return useWorkflowAction(
    ({ id }: { id: string }) => api.post<WorkItemDto>(`/app/work-item/${id}/qa-verify`),
    'Verified & validated by QA',
    'Could not verify item',
  );
}

export function useQaReject() {
  const api = useApi();
  return useWorkflowAction(
    ({ id, feedback }: { id: string; feedback: string }) =>
      api.post<WorkItemDto>(`/app/work-item/${id}/qa-reject`, { feedback }),
    'Bounced back to development',
    'Could not reject item',
  );
}

export function usePoSignOff() {
  const api = useApi();
  return useWorkflowAction(
    ({ id }: { id: string }) => api.post<WorkItemDto>(`/app/work-item/${id}/po-sign-off`),
    'Signed off by Product Owner',
    'Could not sign off',
  );
}

export function useProposeEstimate() {
  const api = useApi();
  return useWorkflowAction(
    ({ id, minutes }: { id: string; minutes: number }) =>
      api.post<WorkItemDto>(`/app/work-item/${id}/propose-estimate`, { minutes }),
    'Estimate proposed',
    'Could not propose estimate',
  );
}

export function useAgreeEstimate() {
  const api = useApi();
  return useWorkflowAction(
    ({ id, minutes }: { id: string; minutes: number }) =>
      api.post<WorkItemDto>(`/app/work-item/${id}/agree-estimate`, { minutes }),
    'Estimate agreed',
    'Could not agree estimate',
  );
}

export function useSetClientVisible() {
  const api = useApi();
  return useWorkflowAction(
    ({ id, visible }: { id: string; visible: boolean }) =>
      api.post<WorkItemDto>(`/app/work-item/${id}/set-client-visible`, undefined, {
        params: { visible },
      }),
    'Client visibility updated',
    'Could not update client visibility',
  );
}

/** QA feedback / bug-bounce history for a work item (GET returns a raw array). */
export function useQaFeedback(workItemId: string | undefined, enabled = true) {
  const api = useApi();
  return useQuery({
    queryKey: ['qa-feedback', workItemId],
    queryFn: () => api.get<QaFeedbackDto[]>(`/app/work-item/${workItemId}/qa-feedback`),
    enabled: enabled && !!workItemId,
  });
}

// --- Activity recording ------------------------------------------------------

/**
 * Records a client-initiated activity (comment/attachment/checklist/time) onto
 * the work item timeline. Status/assign/create are recorded server-side.
 */
export function useRecordActivity() {
  const api = useApi();
  const qc = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: (vars: { entityId: string; action: string; dataJson?: string }) =>
      api.post('/app/activity-log/record', {
        entityType: ENTITY_TYPE,
        entityId: vars.entityId,
        userId: user?.id ?? null,
        action: vars.action,
        dataJson: vars.dataJson ?? null,
      } satisfies CreateActivityLogDto),
    onSuccess: (_d, vars) =>
      qc.invalidateQueries({ queryKey: ['activity', vars.entityId] }),
  });
}

// --- Comments ----------------------------------------------------------------

export function useComments(workItemId: string | undefined, enabled = true) {
  const api = useApi();
  return useQuery({
    queryKey: ['comments', workItemId],
    queryFn: () =>
      api.get<PagedResult<CommentDto>>('/app/comment', {
        params: {
          EntityType: ENTITY_TYPE,
          EntityId: workItemId,
          MaxResultCount: MAX,
          Sorting: 'creationTime',
        },
      }),
    enabled: enabled && !!workItemId,
  });
}

export function useAddComment(workItemId: string) {
  const api = useApi();
  const qc = useQueryClient();
  const record = useRecordActivity();
  return useMutation({
    mutationFn: (text: string) =>
      api.post<CommentDto>('/app/comment', {
        entityType: ENTITY_TYPE,
        entityId: workItemId,
        text,
      } satisfies CreateUpdateCommentDto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['comments', workItemId] });
      record.mutate({ entityId: workItemId, action: 'CommentAdded' });
    },
  });
}

export function useDeleteComment(workItemId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/app/comment/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['comments', workItemId] }),
  });
}

// --- Checklists --------------------------------------------------------------

export function useChecklists(workItemId: string | undefined, enabled = true) {
  const api = useApi();
  return useQuery({
    queryKey: ['checklists', workItemId],
    queryFn: () =>
      api.get<PagedResult<ChecklistDto>>('/app/checklist', {
        params: { WorkItemId: workItemId, MaxResultCount: MAX },
      }),
    enabled: enabled && !!workItemId,
  });
}

export function useAddChecklist(workItemId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (title: string) =>
      api.post<ChecklistDto>('/app/checklist', { workItemId, title }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['checklists', workItemId] }),
  });
}

export function useDeleteChecklist(workItemId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/app/checklist/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['checklists', workItemId] }),
  });
}

export function useAddChecklistItem(workItemId: string) {
  const api = useApi();
  const qc = useQueryClient();
  const record = useRecordActivity();
  return useMutation({
    mutationFn: ({ checklistId, text }: { checklistId: string; text: string }) =>
      api.post(`/app/checklist/${checklistId}/item`, { text }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['checklists', workItemId] });
      record.mutate({ entityId: workItemId, action: 'ChecklistItemAdded' });
    },
  });
}

export function useToggleChecklistItem(workItemId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      checklistId,
      itemId,
      isDone,
    }: {
      checklistId: string;
      itemId: string;
      isDone: boolean;
    }) =>
      api.post(`/app/checklist/${checklistId}/toggle-item/${itemId}`, { isDone }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['checklists', workItemId] }),
  });
}

export function useDeleteChecklistItem(workItemId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ checklistId, itemId }: { checklistId: string; itemId: string }) =>
      api.delete(`/app/checklist/${checklistId}/item/${itemId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['checklists', workItemId] }),
  });
}

// --- Attachments -------------------------------------------------------------

export function useAttachments(workItemId: string | undefined, enabled = true) {
  const api = useApi();
  return useQuery({
    queryKey: ['attachments', workItemId],
    queryFn: () =>
      api.get<PagedResult<AttachmentDto>>('/app/attachment', {
        params: {
          EntityType: ENTITY_TYPE,
          EntityId: workItemId,
          MaxResultCount: MAX,
          Sorting: 'creationTime desc',
        },
      }),
    enabled: enabled && !!workItemId,
  });
}

export function useUploadAttachment(workItemId: string) {
  const api = useApi();
  const qc = useQueryClient();
  const record = useRecordActivity();
  return useMutation({
    mutationFn: async (file: File) => {
      const content = await fileToBase64(file);
      return api.post<AttachmentDto>('/app/attachment/upload', {
        entityType: ENTITY_TYPE,
        entityId: workItemId,
        fileName: file.name,
        contentType: file.type || 'application/octet-stream',
        content,
      });
    },
    onSuccess: (_d, file) => {
      qc.invalidateQueries({ queryKey: ['attachments', workItemId] });
      record.mutate({ entityId: workItemId, action: 'AttachmentAdded', dataJson: file.name });
    },
  });
}

export function useDeleteAttachment(workItemId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/app/attachment/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['attachments', workItemId] }),
  });
}

export function useDownloadAttachment() {
  const api = useApi();
  return useMutation({
    mutationFn: (id: string) =>
      api.post<AttachmentDownloadDto>(`/app/attachment/${id}/download`),
    onSuccess: (data) => {
      if (data.content) triggerDownload(data);
    },
  });
}

// --- Links -------------------------------------------------------------------

export function useWorkItemLinks(workItemId: string | undefined, enabled = true) {
  const api = useApi();
  return useQuery({
    queryKey: ['work-item-links', workItemId],
    queryFn: () =>
      api.get<PagedResult<WorkItemLinkDto>>('/app/work-item-link', {
        params: { SourceWorkItemId: workItemId, MaxResultCount: MAX },
      }),
    enabled: enabled && !!workItemId,
  });
}

export function useAddWorkItemLink(workItemId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      targetWorkItemId,
      type,
    }: {
      targetWorkItemId: string;
      type: WorkItemLinkType;
    }) =>
      api.post<WorkItemLinkDto>('/app/work-item-link', {
        sourceWorkItemId: workItemId,
        targetWorkItemId,
        type,
      }),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ['work-item-links', workItemId] }),
  });
}

export function useDeleteWorkItemLink(workItemId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/app/work-item-link/${id}`),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ['work-item-links', workItemId] }),
  });
}

// --- Time logs ---------------------------------------------------------------

export function useTimeLogs(workItemId: string | undefined, enabled = true) {
  const api = useApi();
  return useQuery({
    queryKey: ['time-logs', workItemId],
    queryFn: () =>
      api.get<PagedResult<TimeLogDto>>('/app/time-log', {
        params: {
          WorkItemId: workItemId,
          MaxResultCount: MAX,
          Sorting: 'workedOn desc',
        },
      }),
    enabled: enabled && !!workItemId,
  });
}

export function useAddTimeLog(workItemId: string) {
  const api = useApi();
  const qc = useQueryClient();
  const record = useRecordActivity();
  return useMutation({
    mutationFn: (dto: { userId: string; minutes: number; workedOn: string; notes?: string }) =>
      api.post<TimeLogDto>('/app/time-log', { workItemId, ...dto }),
    onSuccess: (_d, dto) => {
      qc.invalidateQueries({ queryKey: ['time-logs', workItemId] });
      qc.invalidateQueries({ queryKey: ['work-item', workItemId] });
      record.mutate({
        entityId: workItemId,
        action: 'TimeLogged',
        dataJson: String(dto.minutes),
      });
    },
  });
}

export function useDeleteTimeLog(workItemId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/app/time-log/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['time-logs', workItemId] }),
  });
}

// --- Activity ----------------------------------------------------------------

export function useActivity(workItemId: string | undefined, enabled = true) {
  const api = useApi();
  return useQuery({
    queryKey: ['activity', workItemId],
    queryFn: () =>
      api.get<PagedResult<ActivityLogDto>>('/app/activity-log', {
        params: {
          EntityType: ENTITY_TYPE,
          EntityId: workItemId,
          MaxResultCount: 50,
          Sorting: 'timestamp desc',
        },
      }),
    enabled: enabled && !!workItemId,
  });
}

// --- Labels ------------------------------------------------------------------

export function useProjectLabels(projectId: string | undefined, enabled = true) {
  const api = useApi();
  return useQuery({
    queryKey: ['labels', 'project', projectId],
    queryFn: () =>
      api.get<PagedResult<LabelDto>>('/app/label', {
        params: { ProjectId: projectId, MaxResultCount: MAX, Sorting: 'name' },
      }),
    enabled: enabled && !!projectId,
  });
}

export function useWorkItemLabels(workItemId: string | undefined, enabled = true) {
  const api = useApi();
  return useQuery({
    queryKey: ['labels', 'work-item', workItemId],
    queryFn: () =>
      api.get<ListResult<LabelDto>>(`/app/label/work-item-labels/${workItemId}`),
    enabled: enabled && !!workItemId,
  });
}

export function useSaveLabel(projectId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id?: string; dto: CreateUpdateLabelDto }) =>
      id
        ? api.put<LabelDto>(`/app/label/${id}`, dto)
        : api.post<LabelDto>('/app/label', dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['labels', 'project', projectId] }),
  });
}

export function useDeleteLabel(projectId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/app/label/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['labels', 'project', projectId] });
      qc.invalidateQueries({ queryKey: ['labels', 'work-item'] });
    },
  });
}

export function useAssignLabel(workItemId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (labelId: string) =>
      api.post('/app/label/assign-to-work-item', {
        workItemId,
        labelId,
      } satisfies AssignWorkItemLabelDto),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ['labels', 'work-item', workItemId] }),
  });
}

export function useUnassignLabel(workItemId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (labelId: string) =>
      api.delete('/app/label/from-work-item', {
        params: { WorkItemId: workItemId, LabelId: labelId },
      }),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ['labels', 'work-item', workItemId] }),
  });
}

// --- Watchers ----------------------------------------------------------------

export function useWatchers(workItemId: string | undefined, enabled = true) {
  const api = useApi();
  return useQuery({
    queryKey: ['watchers', workItemId],
    queryFn: () =>
      api.get<PagedResult<WatcherDto>>('/app/watcher', {
        params: {
          EntityType: ENTITY_TYPE,
          EntityId: workItemId,
          MaxResultCount: MAX,
        },
      }),
    enabled: enabled && !!workItemId,
  });
}

export function useAddWatcher(workItemId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) =>
      api.post<WatcherDto>('/app/watcher', {
        entityType: ENTITY_TYPE,
        entityId: workItemId,
        userId,
      } satisfies CreateUpdateWatcherDto),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['watchers', workItemId] }),
  });
}

export function useDeleteWatcher(workItemId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/app/watcher/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['watchers', workItemId] }),
  });
}

// --- Generic entity activity / attachments (Project tabs) --------------------

export function useEntityActivity(
  entityType: string,
  entityId: string | undefined,
  enabled = true,
) {
  const api = useApi();
  return useQuery({
    queryKey: ['activity', entityType, entityId],
    queryFn: () =>
      api.get<PagedResult<ActivityLogDto>>('/app/activity-log', {
        params: {
          EntityType: entityType,
          EntityId: entityId,
          MaxResultCount: MAX,
          Sorting: 'timestamp desc',
        },
      }),
    enabled: enabled && !!entityId,
  });
}

export function useEntityAttachments(
  entityType: string,
  entityId: string | undefined,
  enabled = true,
) {
  const api = useApi();
  return useQuery({
    queryKey: ['attachments', entityType, entityId],
    queryFn: () =>
      api.get<PagedResult<AttachmentDto>>('/app/attachment', {
        params: {
          EntityType: entityType,
          EntityId: entityId,
          MaxResultCount: MAX,
          Sorting: 'creationTime desc',
        },
      }),
    enabled: enabled && !!entityId,
  });
}

export function useUploadEntityAttachment(entityType: string, entityId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (file: File) => {
      const content = await fileToBase64(file);
      return api.post<AttachmentDto>('/app/attachment/upload', {
        entityType,
        entityId,
        fileName: file.name,
        contentType: file.type || 'application/octet-stream',
        content,
      });
    },
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ['attachments', entityType, entityId] }),
  });
}

export function useDeleteEntityAttachment(entityType: string, entityId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/app/attachment/${id}`),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ['attachments', entityType, entityId] }),
  });
}

// --- helpers -----------------------------------------------------------------

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Strip the "data:<type>;base64," prefix — the API wants raw base64.
      resolve(result.slice(result.indexOf(',') + 1));
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function triggerDownload(dto: AttachmentDownloadDto): void {
  const byteChars = atob(dto.content ?? '');
  const bytes = new Uint8Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) bytes[i] = byteChars.charCodeAt(i);
  const blob = new Blob([bytes], {
    type: dto.contentType || 'application/octet-stream',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = dto.fileName || 'download';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
