'use client';

import React, { useState } from 'react';
import { apiRequest } from '../../api/stockflowApi';
import { useSaasAdminConfig } from '../../hooks/useSaasAdminConfig';
import type { DemoSessionUser } from '../../types/auth';
import type {
  SaasAnnouncement,
  SaasSupportTicket,
  SubscriptionPlan,
  TenantAccount,
  TenantEmployee,
  TenantStatus,
  TenantWarehouse,
} from '../../types/saas';
import type {
  OwnerConfirmAction,
  OwnerFormInput,
  PermissionModuleKey,
  SuperAdminAuditLog,
  SuperAdminNavId,
  SuperAdminPlanConfig,
  SuperAdminTicketNote,
} from '../../types/superAdmin';
import { buildSaNotificationItems } from '../super-admin/saNotificationUtils';
import {
  INITIAL_SA_AUDIT_LOGS,
  INITIAL_SA_MONITOR_METRICS,
  INITIAL_SA_TICKET_NOTES,
} from '../../data/mockSuperAdminData';
import { SuperAdminLayout } from '../super-admin/SuperAdminLayout';
import { SuperAdminDashboardView } from '../super-admin/SuperAdminDashboardView';
import { SuperAdminOwnersView } from '../super-admin/SuperAdminOwnersView';
import {
  SuperAdminRolesView,
  SuperAdminUsersView,
  SuperAdminWarehousesView,
} from '../super-admin/SuperAdminNetworkView';
import {
  SuperAdminPaymentsView,
  SuperAdminPlansView,
} from '../super-admin/SuperAdminFinanceView';
import {
  SuperAdminMonitoringView,
  SuperAdminNotificationsView,
  SuperAdminReportsView,
} from '../super-admin/SuperAdminMonitoringOpsView';
import {
  SuperAdminAuditView,
  SuperAdminSettingsView,
  SuperAdminSupportView,
} from '../super-admin/SuperAdminAdminView';

interface SaasAdminPortalProps {
  currentUser: DemoSessionUser;
  tenants: TenantAccount[];
  warehouses: TenantWarehouse[];
  employees: TenantEmployee[];
  tickets: SaasSupportTicket[];
  announcements: SaasAnnouncement[];
  onApproveTenant: (tenantId: string) => Promise<unknown> | void;
  onUpdateTenantStatus: (tenantId: string, status: TenantStatus, reason?: string) => Promise<unknown> | void;
  onUpdateTenantPlan: (tenantId: string, plan: SubscriptionPlan) => Promise<unknown> | void;
  onMarkTenantPaid: (tenantId: string) => Promise<unknown> | void;
  onRefreshTenants?: () => void;
  onCreateTenant: (input: {
    businessName: string; ownerName: string; ownerEmail: string; ownerPhone: string;
    country: string; plan: SubscriptionPlan; autoApprove: boolean;
    registrationNumber?: string; businessAddress?: string;
    warehouseName?: string; warehouseCode?: string; warehouseCity?: string; warehouseState?: string;
    capacityUnits?: number; contractYears?: number;
    addressProofType?: string; addressProofFileName?: string; addressProofDataUrl?: string;
    agreementAccepted?: boolean; agreementVersion?: string;
    paymentStatus?: 'Paid' | 'Pending'; razorpayOrderId?: string; razorpayPaymentId?: string;
    razorpaySignature?: string; paidAt?: string;
  }) => void;
  onReplyTicket: (ticketId: string, reply: string, resolve: boolean) => void;
  onPublishAnnouncement: (input: { title: string; audience: SaasAnnouncement['audience']; message: string }) => void;
  onLogout: () => void;
}

export function SaasAdminPortal({
  currentUser,
  tenants,
  warehouses,
  employees,
  tickets,
  announcements,
  onApproveTenant,
  onUpdateTenantStatus,
  onUpdateTenantPlan,
  onMarkTenantPaid,
  onRefreshTenants,
  onCreateTenant,
  onReplyTicket,
  onPublishAnnouncement,
  onLogout,
}: SaasAdminPortalProps) {
  const [activeNav, setActiveNav] = useState<SuperAdminNavId>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<OwnerConfirmAction | null>(null);

  const {
    plans,
    setPlans,
    payments,
    setPayments,
    roles,
    setRoles,
    settings,
    setSettings,
    persistAdminConfig,
  } = useSaasAdminConfig((msg) => setToast(msg));
  const [auditLogs, setAuditLogs] = useState<SuperAdminAuditLog[]>(INITIAL_SA_AUDIT_LOGS);
  const [ticketNotes, setTicketNotes] = useState<SuperAdminTicketNote[]>(INITIAL_SA_TICKET_NOTES);
  const [localWhOverrides, setLocalWhOverrides] = useState<Record<string, TenantWarehouse['status']>>({});
  const [localEmpOverrides, setLocalEmpOverrides] = useState<Record<string, TenantEmployee['status']>>({});
  const [localTenantEdits, setLocalTenantEdits] = useState<Record<string, Partial<TenantAccount>>>({});

  const mergedTenants = tenants.map((t) => ({ ...t, ...(localTenantEdits[t.id] ?? {}) }));
  const mergedWarehouses = warehouses.map((w) => ({ ...w, status: localWhOverrides[w.id] ?? w.status }));
  const mergedEmployees = employees.map((e) => ({ ...e, status: localEmpOverrides[e.id] ?? e.status }));

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const logAudit = (category: SuperAdminAuditLog['category'], action: string, target: string) => {
    setAuditLogs((prev) => [
      {
        id: `AUD-${Date.now()}`,
        timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
        actorName: currentUser.name,
        actorRole: currentUser.role,
        category,
        action,
        target,
        ipAddress: '103.21.58.14',
        outcome: 'Success',
      },
      ...prev,
    ]);
  };

  const handleCreateOwner = (input: OwnerFormInput) => {
    onCreateTenant({
      businessName: input.businessName,
      ownerName: input.ownerName,
      ownerEmail: input.ownerEmail,
      ownerPhone: input.ownerPhone,
      country: input.country,
      plan: input.plan,
      autoApprove: input.status === 'Active' || settings.autoApproveOwners,
      registrationNumber: input.registrationNumber,
      businessAddress: input.businessAddress,
      warehouseName: input.warehouseName || undefined,
      warehouseCode: input.warehouseCode || undefined,
      warehouseCity: input.warehouseCity || undefined,
      warehouseState: input.warehouseState || undefined,
      capacityUnits: input.capacityUnits ? Number(input.capacityUnits) : undefined,
      contractYears: input.contractYears ?? 1,
      addressProofType: input.addressProofType || undefined,
      addressProofFileName: input.addressProofFileName || undefined,
      addressProofDataUrl: input.addressProofDataUrl || undefined,
      agreementAccepted: input.agreementAccepted ?? false,
      agreementVersion: input.agreementVersion ?? 'MSA-v2.1',
      paymentStatus: input.paymentStatus,
      razorpayOrderId: input.razorpayOrderId,
      razorpayPaymentId: input.razorpayPaymentId,
      razorpaySignature: input.razorpaySignature,
      paidAt: input.paidAt,
    });
    logAudit('Account Status', 'Created warehouse owner account', input.businessName);
    notify(`Created owner ${input.businessName}`);
  };

  const handleEditOwner = async (id: string, input: OwnerFormInput) => {
    setLocalTenantEdits((prev) => ({ ...prev, [id]: input }));
    try {
      await apiRequest(`/api/saas/tenants/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          action: 'updateProfile',
          businessName: input.businessName,
          ownerName: input.ownerName,
          ownerEmail: input.ownerEmail,
          ownerPhone: input.ownerPhone,
          country: input.country,
          plan: input.plan,
          registrationNumber: input.registrationNumber,
          businessAddress: input.businessAddress,
        }),
      });
      onRefreshTenants?.();
      logAudit('Account Status', 'Updated owner profile', input.businessName);
      notify(`Updated ${input.businessName} in database`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not save owner profile.');
    }
  };

  const handleSavePlan = (plan: SuperAdminPlanConfig, isEdit: boolean) => {
    const nextPlans = isEdit ? plans.map((p) => (p.id === plan.id ? plan : p)) : [...plans, plan];
    setPlans(nextPlans);
    persistAdminConfig({ plans: nextPlans });
    logAudit('Subscription Change', isEdit ? 'Updated plan config' : 'Created subscription plan', plan.name);
    notify(`${isEdit ? 'Updated' : 'Created'} plan ${plan.name}`);
  };

  const handleTogglePermission = (roleId: string, moduleKey: PermissionModuleKey, action: 'read' | 'create' | 'update' | 'delete') => {
    const nextRoles = roles.map((r) => {
      if (r.id !== roleId || r.isSystemLocked) return r;
      return {
        ...r,
        permissions: {
          ...r.permissions,
          [moduleKey]: { ...r.permissions[moduleKey], [action]: !r.permissions[moduleKey][action] },
        },
      };
    });
    setRoles(nextRoles);
    persistAdminConfig({ roles: nextRoles });
    logAudit('Permission Change', `Toggled ${moduleKey}.${action}`, roleId);
    notify('Permission matrix updated');
  };

  const [readSaNotifs, setReadSaNotifs] = useState<Record<string, boolean>>({});
  const pendingCount = mergedTenants.filter((t) => t.status === 'Pending Approval').length;

  const saNotificationItems = buildSaNotificationItems({
    tenants: mergedTenants,
    tickets,
    announcements,
    readMap: readSaNotifs,
  });

  return (
    <SuperAdminLayout
      activeNav={activeNav}
      onSelectNav={setActiveNav}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      pendingCount={pendingCount}
      unreadAlerts={saNotificationItems.filter((n) => !n.read).length}
      notificationItems={saNotificationItems}
      onMarkNotificationRead={(id) => setReadSaNotifs((prev) => ({ ...prev, [id]: true }))}
      onMarkAllNotificationsRead={() =>
        setReadSaNotifs(Object.fromEntries(saNotificationItems.map((n) => [n.id, true])))
      }
      userName={currentUser.name}
      userEmail={currentUser.email}
      onLogout={onLogout}
    >
      {toast && (
        <div className="mb-4 rounded-xl border border-[#E5C98E] bg-[#FAF3E6] px-4 py-2.5 text-xs font-semibold text-[#493722] shadow-xs">
          {toast}
        </div>
      )}

      {activeNav === 'dashboard' && (
        <SuperAdminDashboardView
          tenants={mergedTenants}
          warehouses={mergedWarehouses}
          employees={mergedEmployees}
          payments={payments}
          auditLogs={auditLogs}
          announcements={announcements}
          onNavigate={setActiveNav}
          onOpenRegisterOwner={() => setActiveNav('owners')}
        />
      )}

      {activeNav === 'owners' && (
        <SuperAdminOwnersView
          tenants={mergedTenants}
          warehouses={mergedWarehouses}
          employees={mergedEmployees}
          auditLogs={auditLogs}
          globalSearch={searchQuery}
          onApproveTenant={async (id) => {
            try {
              const res = (await onApproveTenant(id)) as
                | { emailSent?: boolean; emailError?: string }
                | undefined;
              logAudit('Account Status', 'Approved registration', id);
              if (res?.emailSent === false) {
                notify(
                  `Owner approved, but approval email failed: ${res.emailError || 'Check SMTP settings'}`
                );
              } else {
                notify('Owner registration approved & approval email sent');
              }
            } catch (err) {
              notify(
                err instanceof Error ? err.message : 'Approval failed.'
              );
            }
          }}
          onUpdateStatus={async (id, status, reason) => {
            try {
              const res = (await onUpdateTenantStatus(id, status, reason)) as
                | { emailSent?: boolean; emailError?: string }
                | undefined;
              logAudit('Account Status', `Changed status to ${status}`, id);
              if (res?.emailSent === false) {
                notify(
                  `Status updated to ${status}, but email failed: ${res.emailError || 'Check SMTP settings'}`
                );
              } else if (res?.emailSent === true) {
                notify(`Status updated to ${status} & notification email sent`);
              } else {
                notify(`Owner status updated to ${status}`);
              }
            } catch (err) {
              notify(
                err instanceof Error ? err.message : 'Status update failed.'
              );
            }
          }}
          onCreateOwner={handleCreateOwner}
          onEditOwner={handleEditOwner}
          onAskConfirm={setConfirmAction}
          onRefreshTenants={onRefreshTenants}
        />
      )}

      {activeNav === 'warehouses' && (
        <SuperAdminWarehousesView
          warehouses={mergedWarehouses}
          tenants={mergedTenants}
          globalSearch={searchQuery}
          onToggleWarehouseStatus={(id, nextStatus) => {
            setLocalWhOverrides((prev) => ({ ...prev, [id]: nextStatus }));
            logAudit('Admin Activity', `Set warehouse status to ${nextStatus}`, id);
            notify(`Warehouse marked ${nextStatus}`);
          }}
          onAskConfirm={setConfirmAction}
        />
      )}

      {activeNav === 'employees' && (
        <SuperAdminUsersView
          employees={mergedEmployees}
          tenants={mergedTenants}
          globalSearch={searchQuery}
          onToggleUserStatus={(id) => {
            const current = mergedEmployees.find((e) => e.id === id)?.status ?? 'Active';
            const next = current === 'Active' ? 'Inactive' : 'Active';
            setLocalEmpOverrides((prev) => ({ ...prev, [id]: next }));
            logAudit('Account Status', `Set user ${next}`, id);
            notify(`User marked ${next}`);
          }}
        />
      )}

      {activeNav === 'roles' && (
        <SuperAdminRolesView
          roles={roles}
          onTogglePermission={handleTogglePermission}
          onCreateRole={(name, description, scope) => {
            const base = roles.find((r) => r.name === 'Warehouse Operator') ?? roles[1];
            const nextRoles = [...roles, { id: `role-${Date.now()}`, name, description, isSystemLocked: false, warehouseScope: scope, permissions: { ...base.permissions } }];
            setRoles(nextRoles);
            persistAdminConfig({ roles: nextRoles });
            logAudit('Permission Change', 'Created custom role', name);
            notify(`Created role ${name}`);
          }}
        />
      )}

      {activeNav === 'subscriptions' && (
        <SuperAdminPlansView
          plans={plans}
          tenants={mergedTenants}
          onSavePlan={handleSavePlan}
          onToggleArchivePlan={(planId) => {
            const nextPlans = plans.map((p) => (p.id === planId ? { ...p, status: p.status === 'Active' ? 'Archived' : 'Active' } : p)) as SuperAdminPlanConfig[];
            setPlans(nextPlans);
            persistAdminConfig({ plans: nextPlans });
            notify('Plan status updated');
          }}
          onChangeTenantPlan={(tenantId, plan) => {
            onUpdateTenantPlan(tenantId, plan);
            logAudit('Subscription Change', `Changed plan to ${plan}`, tenantId);
            notify(`Tenant plan updated to ${plan}`);
          }}
          onAskConfirm={setConfirmAction}
        />
      )}

      {activeNav === 'payments' && (
        <SuperAdminPaymentsView
          payments={payments}
          tenants={mergedTenants}
          globalSearch={searchQuery}
          onMarkPaid={(paymentId, tenantId) => {
            const nextPayments = payments.map((p) => (p.id === paymentId ? { ...p, status: 'Successful' as const } : p));
            setPayments(nextPayments);
            persistAdminConfig({ payments: nextPayments });
            onMarkTenantPaid(tenantId);
            logAudit('Subscription Change', 'Marked payment settled', paymentId);
            notify(`Payment ${paymentId} marked Successful`);
          }}
          onRefundPayment={(paymentId, reason) => {
            const nextPayments = payments.map((p) => (p.id === paymentId ? { ...p, status: 'Refunded' as const, refundReason: reason } : p));
            setPayments(nextPayments);
            persistAdminConfig({ payments: nextPayments });
            logAudit('Subscription Change', 'Issued refund', paymentId);
            notify(`Refund processed for ${paymentId}`);
          }}
          onAskConfirm={setConfirmAction}
        />
      )}

      {activeNav === 'reports' && (
        <SuperAdminReportsView tenants={mergedTenants} warehouses={mergedWarehouses} employees={mergedEmployees} payments={payments} />
      )}

      {activeNav === 'monitoring' && (
        <SuperAdminMonitoringView metrics={INITIAL_SA_MONITOR_METRICS} warehouses={mergedWarehouses} tenants={mergedTenants} />
      )}

      {activeNav === 'notifications' && (
        <SuperAdminNotificationsView
          announcements={announcements}
          tenants={mergedTenants}
          onPublishAnnouncement={(input) => {
            onPublishAnnouncement(input);
            logAudit('Admin Activity', 'Published platform notification', input.title);
            notify(`Announcement "${input.title}" sent`);
          }}
        />
      )}

      {activeNav === 'support' && (
        <SuperAdminSupportView
          tickets={tickets}
          notes={ticketNotes}
          onReplyTicket={(ticketId, reply, resolve) => {
            onReplyTicket(ticketId, reply, resolve);
            notify(resolve ? `Ticket ${ticketId} resolved` : `Reply sent on ${ticketId}`);
          }}
          onAddTicketNote={(ticketId, isInternal, message) => {
            setTicketNotes((prev) => [...prev, { id: `NOTE-${Date.now()}`, ticketId, author: currentUser.name, isInternal, message, timestamp: new Date().toISOString().slice(0, 16).replace('T', ' ') }]);
            if (isInternal) notify('Internal note saved');
          }}
        />
      )}

      {activeNav === 'audit' && <SuperAdminAuditView auditLogs={auditLogs} globalSearch={searchQuery} />}

      {activeNav === 'settings' && (
        <SuperAdminSettingsView
          settings={settings}
          onSaveSettings={(next) => {
            setSettings(next);
            persistAdminConfig({ settings: next });
            logAudit('Admin Activity', 'Updated system settings', next.platformName);
            notify('Platform system settings saved');
          }}
        />
      )}

      {confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[#EDE3D4] bg-white p-5 shadow-xl space-y-3">
            <h3 className="text-sm font-bold text-[#493722]">{confirmAction.title}</h3>
            <p className="text-xs text-[#887A68]">{confirmAction.message}</p>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setConfirmAction(null)} className="rounded-xl border border-[#EDE3D4] px-3.5 py-1.5 text-xs font-semibold text-[#887A68]">Cancel</button>
              <button
                type="button"
                onClick={() => {
                  confirmAction.onConfirm();
                  setConfirmAction(null);
                }}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white ${confirmAction.danger ? 'bg-rose-600' : 'bg-[#C99A45]'}`}
              >
                {confirmAction.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </SuperAdminLayout>
  );
}
