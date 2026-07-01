/** Git integration types, mirrored from the backend Git context DTOs. */

export interface CommitDto {
  id: string;
  sha: string;
  message: string;
  authorName: string;
  authorEmail: string | null;
  repository: string | null;
  branch: string | null;
  committedAt: string;
  workItemId: string | null;
  projectId: string | null;
  creationTime: string;
}
