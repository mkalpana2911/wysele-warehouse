import type {
  AuditEvidenceItem,
  AuditorNotification,
} from '../../types/auditor';
import type { OperatorNotification } from '../../types/operator';
import type { NotificationDropdownItem } from '../layout/NotificationBellDropdown';

export const INITIAL_AUDITOR_EVIDENCE: AuditEvidenceItem[] = [
  {
    id: 'EVD-101',
    warehouseId: 'wh-01',
    fileName: 'zone-a-physical-count.jpg',
    mimeType: 'image/jpeg',
    fileType: 'JPG',
    fileSizeKb: 1240,
    category: 'Inventory Count',
    linkedAuditId: 'ASES-01',
    linkedFindingId: 'FND-01',
    transactionRef: 'TX-01',
    description: 'Physical shelf verification photo from Zone A.',
    uploadedBy: 'Warehouse Auditor',
    uploadedAt: '2026-12-21 09:30',
  },
];

export function buildAuditorNotifications(
  shared: OperatorNotification[],
  local: AuditorNotification[],
  readMap: Record<string, boolean>
): NotificationDropdownItem[] {
  return [
    ...local.map((n) => ({
      id: n.id,
      title: n.title,
      message: n.message,
      timestamp: n.timestamp,
      read: n.read || Boolean(readMap[n.id]),
      priority:
        n.category === 'Discrepancy' ? ('High' as const) : ('Normal' as const),
    })),
    ...shared.map((n) => ({
      id: n.id,
      title: n.title,
      message: n.message,
      timestamp: n.createdAt,
      read: n.read || Boolean(readMap[n.id]),
      priority:
        n.category === 'Exception' || n.category === 'Approval'
          ? ('High' as const)
          : ('Normal' as const),
    })),
  ];
}
