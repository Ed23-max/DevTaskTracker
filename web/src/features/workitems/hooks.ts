import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useApi } from '@/lib/useApi';
import type { PagedResult } from '@/features/hierarchy/types';
import type {
  ActivityLogDto,
  AttachmentDownloadDto,
  AttachmentDto,
  ChecklistDto,
  CommentDto,
  CreateUpdateCommentDto,
  CreateUpdateWorkItemDto,
  TimeLogDto,
  WorkItemDto,
  WorkItemLinkDto,
  WorkItemLinkType,
  WorkItemPriority,
  WorkItemStatus,
  WorkItemType,
} from './types';

const MAX = 200;
const ENTITY_TYPE = 'WorkItem';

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

function invalidateWorkItems(qc: ReturnType<typeof useQueryClient>, id?: string) {
  qc.invalidateQueries({ queryKey: ['work-items'] });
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
    onSuccess: (_d, vars) => invalidateWorkItems(qc, vars.id),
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
  return useMutation({
    mutationFn: (text: string) =>
      api.post<CommentDto>('/app/comment', {
        entityType: ENTITY_TYPE,
        entityId: workItemId,
        text,
      } satisfies CreateUpdateCommentDto),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['comments', workItemId] }),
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
  return useMutation({
    mutationFn: ({ checklistId, text }: { checklistId: string; text: string }) =>
      api.post(`/app/checklist/${checklistId}/item`, { text }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['checklists', workItemId] }),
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
    onSuccess: () => qc.invalidateQueries({ queryKey: ['attachments', workItemId] }),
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
  return useMutation({
    mutationFn: (dto: { userId: string; minutes: number; workedOn: string; notes?: string }) =>
      api.post<TimeLogDto>('/app/time-log', { workItemId, ...dto }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['time-logs', workItemId] });
      qc.invalidateQueries({ queryKey: ['work-item', workItemId] });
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
