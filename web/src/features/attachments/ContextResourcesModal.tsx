import { Modal } from '@/components/ui';
import { ReferenceLinksPanel } from '@/features/references';
import { AttachmentsPanel } from './AttachmentsPanel';

/**
 * Combined "context resources" modal for a container entity (Process / Module):
 * file attachments plus (optionally) external reference links, so the assignee
 * has everything they need to execute without chasing people.
 */
export function ContextResourcesModal({
  open,
  onClose,
  entityType,
  entityId,
  title,
  showReferences = true,
}: {
  open: boolean;
  onClose: () => void;
  entityType: string;
  entityId: string;
  title: string;
  showReferences?: boolean;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Resources — ${title}`}
      description="Files and reference links for context"
      className="max-w-2xl"
    >
      <div className="max-h-[70vh] space-y-6 overflow-y-auto p-5">
        <section>
          <h4 className="mb-2 text-sm font-semibold text-foreground">Attachments</h4>
          <AttachmentsPanel entityType={entityType} entityId={entityId} />
        </section>
        {showReferences && (
          <section>
            <h4 className="mb-2 text-sm font-semibold text-foreground">Reference links</h4>
            <ReferenceLinksPanel entityType={entityType} entityId={entityId} />
          </section>
        )}
      </div>
    </Modal>
  );
}
