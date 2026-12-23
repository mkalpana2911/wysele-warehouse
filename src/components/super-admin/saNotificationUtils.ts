import type { NotificationDropdownItem } from '../layout/NotificationBellDropdown';
import type {
  SaasAnnouncement,
  SaasSupportTicket,
  TenantAccount,
} from '../../types/saas';

export function buildSaNotificationItems({
  tenants,
  tickets,
  announcements,
  readMap,
}: {
  tenants: TenantAccount[];
  tickets: SaasSupportTicket[];
  announcements: SaasAnnouncement[];
  readMap: Record<string, boolean>;
}): NotificationDropdownItem[] {
  return [
    ...tenants
      .filter(
        (t) =>
          t.status === 'Pending Approval' ||
          t.agreementStatus === 'Sent to Owner'
      )
      .map((t) => ({
        id: `sa-ten-${t.id}`,
        title: `Onboarding: ${t.businessName}`,
        message: `${t.ownerName} (${t.ownerEmail}) — Status: ${t.status}`,
        timestamp: t.registeredAt,
        read: Boolean(readMap[`sa-ten-${t.id}`]),
        priority: 'High' as const,
      })),
    ...tickets.map((tk) => ({
      id: `sa-tkt-${tk.id}`,
      title: `Support Ticket: ${tk.subject}`,
      message: `${tk.businessName} — ${tk.status} (${tk.priority})`,
      timestamp: tk.createdAt,
      read: tk.status === 'Resolved' || Boolean(readMap[`sa-tkt-${tk.id}`]),
      priority: (tk.priority === 'High' ? 'High' : 'Normal') as
        | 'High'
        | 'Normal',
    })),
    ...announcements.map((a) => ({
      id: `sa-ann-${a.id}`,
      title: `Broadcast: ${a.title}`,
      message: a.message,
      timestamp: a.createdAt,
      read: Boolean(readMap[`sa-ann-${a.id}`]),
      priority: 'Normal' as const,
    })),
  ];
}
