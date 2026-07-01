export interface ReferenceLinkDto {
  id: string;
  creationTime: string;
  creatorId: string | null;
  lastModificationTime: string | null;
  lastModifierId: string | null;
  entityType: string | null;
  entityId: string;
  title: string | null;
  url: string | null;
  ownerId: string | null;
}

export interface CreateUpdateReferenceLinkDto {
  entityType: string;
  entityId: string;
  title: string;
  url: string;
}
