'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '../api/stockflowApi';
import type { DemoSessionUser } from '../types/auth';
import type {
  ModulePermissionActions,
  SaasAnnouncement,
  SaasModuleKey,
  SaasSupportTicket,
  SubscriptionPlan,
  TenantAccount,
  TenantAuditRecord,
  TenantEmployee,
  TenantInventoryItem,
  TenantRoleDefinition,
  TenantStatus,
  TenantTask,
  TenantWarehouse,
} from '../types/saas';

interface SaasBootstrapResponse {
  source: 'postgresql' | 'local-store';
  data: {
    tenants: TenantAccount[];
    warehouses: TenantWarehouse[];
    roles: TenantRoleDefinition[];
    employees: TenantEmployee[];
    inventory: TenantInventoryItem[];
    tasks: TenantTask[];
    audits: TenantAuditRecord[];
    tickets: SaasSupportTicket[];
    announcements: SaasAnnouncement[];
  };
}

const EMPTY_STATE: SaasBootstrapResponse['data'] = {
  tenants: [],
  warehouses: [],
  roles: [],
  employees: [],
  inventory: [],
  tasks: [],
  audits: [],
  tickets: [],
  announcements: [],
};

export function useSaasTenantStore(tenantId?: string | null, enabled = true) {
  const queryClient = useQueryClient();
  const queryKey = ['saas-bootstrap', tenantId ?? 'all'] as const;

  const { data, error, isLoading, isFetching } = useQuery({
    queryKey,
    queryFn: async () => {
      const qs = tenantId ? `?tenantId=${encodeURIComponent(tenantId)}` : '';
      return apiRequest<SaasBootstrapResponse>(`/api/saas/bootstrap${qs}`);
    },
    enabled,
    staleTime: 10000,
    refetchInterval: enabled ? 30000 : false,
  });

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ['saas-bootstrap'] });

  const tenantActionMutation = useMutation({
    mutationFn: (vars: {
      tenantId: string;
      action: 'approve' | 'status' | 'plan' | 'markPaid' | 'resendOwnerActivation';
      status?: TenantStatus;
      plan?: SubscriptionPlan;
      reason?: string;
    }) =>
      apiRequest<{
        ok: boolean;
        emailSent?: boolean;
        emailError?: string;
        missingConfig?: string[];
      }>(`/api/saas/tenants/${vars.tenantId}`, {
        method: 'PATCH',
        body: JSON.stringify(vars),
      }),
    onSuccess: invalidate,
  });

  const createTenantMutation = useMutation({
    mutationFn: (input: {
      businessName: string;
      ownerName: string;
      ownerEmail: string;
      ownerPhone: string;
      country: string;
      plan: SubscriptionPlan;
      autoApprove: boolean;
      registrationNumber?: string;
      businessAddress?: string;
      warehouseName?: string;
      warehouseCode?: string;
      warehouseCity?: string;
      warehouseState?: string;
      capacityUnits?: number;
      contractYears?: number;
      addressProofType?: string;
      addressProofFileName?: string;
      addressProofDataUrl?: string;
      agreementAccepted?: boolean;
      agreementVersion?: string;
      paymentStatus?: 'Paid' | 'Pending';
      razorpayOrderId?: string;
      razorpayPaymentId?: string;
      razorpaySignature?: string;
      paidAt?: string;
    }) =>
      apiRequest('/api/saas/tenants', {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    onSuccess: invalidate,
  });

  const addWarehouseMutation = useMutation({
    mutationFn: (vars: {
      tenantId: string;
      actor: DemoSessionUser;
      warehouse: Omit<TenantWarehouse, 'id' | 'tenantId'>;
    }) =>
      apiRequest('/api/saas/warehouses', {
        method: 'POST',
        body: JSON.stringify({
          tenantId: vars.tenantId,
          actorName: vars.actor.name,
          actorRole: vars.actor.role,
          warehouse: vars.warehouse,
        }),
      }),
    onSuccess: invalidate,
  });

  const addEmployeeMutation = useMutation({
    mutationFn: (vars: {
      tenantId: string;
      actor: DemoSessionUser;
      employee: Omit<TenantEmployee, 'id' | 'tenantId' | 'createdAt' | 'lastLogin'>;
    }) =>
      apiRequest<{
        ok: boolean;
        emailSent: boolean;
        emailError?: string;
        missingConfig?: string[];
        employee: TenantEmployee;
        employees: TenantEmployee[];
        invite?: {
          ok: boolean;
          deliveredVia?: string;
          providerMessageId?: string;
          error?: string;
          missingConfig?: string[];
          expiresAt: string;
        };
      }>('/api/saas/employees', {
        method: 'POST',
        body: JSON.stringify({
          tenantId: vars.tenantId,
          actorName: vars.actor.name,
          actorRole: vars.actor.role,
          employee: vars.employee,
        }),
      }),
    onSuccess: invalidate,
  });

  const toggleEmployeeMutation = useMutation({
    mutationFn: (vars: {
      tenantId: string;
      empId: string;
      action?: 'toggleStatus' | 'updateAccess' | 'resendInvite';
      status?: TenantEmployee['status'];
      roleId?: string;
      assignedWarehouseIds?: string[];
      allWarehouses?: boolean;
    }) =>
      apiRequest<{
        ok: boolean;
        emailSent?: boolean;
        emailError?: string;
        missingConfig?: string[];
        employees: TenantEmployee[];
        invite?: {
          ok: boolean;
          deliveredVia?: string;
          providerMessageId?: string;
          error?: string;
          missingConfig?: string[];
          expiresAt: string;
        };
      }>('/api/saas/employees', {
        method: 'PATCH',
        body: JSON.stringify(vars),
      }),
    onSuccess: invalidate,
  });

  const createRoleMutation = useMutation({
    mutationFn: (vars: {
      tenantId: string;
      role: Omit<TenantRoleDefinition, 'id' | 'tenantId' | 'isSystem'>;
    }) =>
      apiRequest('/api/saas/roles', {
        method: 'POST',
        body: JSON.stringify(vars),
      }),
    onSuccess: invalidate,
  });

  const updatePermMutation = useMutation({
    mutationFn: (vars: {
      tenantId: string;
      roleId: string;
      moduleKey: SaasModuleKey;
      action: keyof ModulePermissionActions;
      value: boolean;
    }) =>
      apiRequest('/api/saas/roles', {
        method: 'PATCH',
        body: JSON.stringify(vars),
      }),
    onSuccess: invalidate,
  });

  const addSkuMutation = useMutation({
    mutationFn: (vars: {
      tenantId: string;
      item: Omit<TenantInventoryItem, 'id' | 'tenantId'>;
    }) =>
      apiRequest('/api/saas/inventory', {
        method: 'POST',
        body: JSON.stringify(vars),
      }),
    onSuccess: invalidate,
  });

  const adjustSkuMutation = useMutation({
    mutationFn: (vars: {
      tenantId: string;
      actor: DemoSessionUser;
      itemId: string;
      delta: number;
      reason: string;
    }) =>
      apiRequest('/api/saas/inventory', {
        method: 'PATCH',
        body: JSON.stringify({
          tenantId: vars.tenantId,
          actorName: vars.actor.name,
          actorRole: vars.actor.role,
          itemId: vars.itemId,
          delta: vars.delta,
          reason: vars.reason,
        }),
      }),
    onSuccess: invalidate,
  });

  const createTaskMutation = useMutation({
    mutationFn: (vars: {
      tenantId: string;
      task: Omit<TenantTask, 'id' | 'tenantId'>;
    }) =>
      apiRequest('/api/saas/tasks', {
        method: 'POST',
        body: JSON.stringify(vars),
      }),
    onSuccess: invalidate,
  });

  const updateTaskMutation = useMutation({
    mutationFn: (vars: {
      tenantId: string;
      taskId: string;
      status: TenantTask['status'];
    }) =>
      apiRequest('/api/saas/tasks', {
        method: 'PATCH',
        body: JSON.stringify(vars),
      }),
    onSuccess: invalidate,
  });

  const replyTicketMutation = useMutation({
    mutationFn: (vars: { ticketId: string; reply: string; resolve: boolean }) =>
      apiRequest('/api/saas/support', {
        method: 'POST',
        body: JSON.stringify(vars),
      }),
    onSuccess: invalidate,
  });

  const publishAnnouncementMutation = useMutation({
    mutationFn: (input: {
      title: string;
      audience: SaasAnnouncement['audience'];
      message: string;
    }) =>
      apiRequest('/api/saas/support', {
        method: 'PUT',
        body: JSON.stringify(input),
      }),
    onSuccess: invalidate,
  });

  const state = data?.data ?? EMPTY_STATE;

  return {
    source: data?.source ?? 'local-store',
    error: error instanceof Error ? error.message : null,
    isLoading,
    isFetching,
    refresh: invalidate,
    tenants: state.tenants,
    warehouses: state.warehouses,
    roles: state.roles,
    employees: state.employees,
    inventory: state.inventory,
    tasks: state.tasks,
    audits: state.audits,
    tickets: state.tickets,
    announcements: state.announcements,
    approveTenant: (id: string) =>
      tenantActionMutation.mutateAsync({ tenantId: id, action: 'approve' }),
    updateTenantStatus: (id: string, status: TenantStatus, reason?: string) =>
      tenantActionMutation.mutateAsync({
        tenantId: id,
        action: 'status',
        status,
        reason,
      }),
    updateTenantPlan: (id: string, plan: SubscriptionPlan) =>
      tenantActionMutation.mutateAsync({ tenantId: id, action: 'plan', plan }),
    markTenantPaid: (id: string) =>
      tenantActionMutation.mutateAsync({ tenantId: id, action: 'markPaid' }),
    createTenant: (input: {
      businessName: string;
      ownerName: string;
      ownerEmail: string;
      ownerPhone: string;
      country: string;
      plan: SubscriptionPlan;
      autoApprove: boolean;
      registrationNumber?: string;
      businessAddress?: string;
      warehouseName?: string;
      warehouseCode?: string;
      warehouseCity?: string;
      warehouseState?: string;
      capacityUnits?: number;
      contractYears?: number;
      addressProofType?: string;
      addressProofFileName?: string;
      addressProofDataUrl?: string;
      agreementAccepted?: boolean;
      agreementVersion?: string;
      paymentStatus?: 'Paid' | 'Pending';
      razorpayOrderId?: string;
      razorpayPaymentId?: string;
      razorpaySignature?: string;
      paidAt?: string;
    }) => createTenantMutation.mutate(input),
    replyTicket: (ticketId: string, reply: string, resolve: boolean) =>
      replyTicketMutation.mutate({ ticketId, reply, resolve }),
    publishAnnouncement: (input: {
      title: string;
      audience: SaasAnnouncement['audience'];
      message: string;
    }) => publishAnnouncementMutation.mutate(input),
    addWarehouse: (
      id: string,
      actor: DemoSessionUser,
      warehouse: Omit<TenantWarehouse, 'id' | 'tenantId'>
    ) => addWarehouseMutation.mutate({ tenantId: id, actor, warehouse }),
    addEmployee: (
      id: string,
      actor: DemoSessionUser,
      employee: Omit<TenantEmployee, 'id' | 'tenantId' | 'createdAt' | 'lastLogin'>
    ) => addEmployeeMutation.mutateAsync({ tenantId: id, actor, employee }),
    toggleEmployeeStatus: (id: string, empId: string) =>
      toggleEmployeeMutation.mutateAsync({
        tenantId: id,
        empId,
        action: 'toggleStatus',
      }),
    updateEmployeeAccess: (
      id: string,
      empId: string,
      patch: {
        status?: TenantEmployee['status'];
        roleId?: string;
        assignedWarehouseIds?: string[];
        allWarehouses?: boolean;
      }
    ) =>
      toggleEmployeeMutation.mutateAsync({
        tenantId: id,
        empId,
        action: 'updateAccess',
        ...patch,
      }),
    resendEmployeeInvite: (id: string, empId: string) =>
      toggleEmployeeMutation.mutateAsync({
        tenantId: id,
        empId,
        action: 'resendInvite',
      }),
    createCustomRole: (
      id: string,
      role: Omit<TenantRoleDefinition, 'id' | 'tenantId' | 'isSystem'>
    ) => createRoleMutation.mutateAsync({ tenantId: id, role }),
    updateRolePermission: (
      id: string,
      roleId: string,
      moduleKey: SaasModuleKey,
      action: keyof ModulePermissionActions,
      value: boolean
    ) =>
      updatePermMutation.mutateAsync({
        tenantId: id,
        roleId,
        moduleKey,
        action,
        value,
      }),
    adjustInventory: (
      id: string,
      actor: DemoSessionUser,
      itemId: string,
      delta: number,
      reason: string
    ) =>
      adjustSkuMutation.mutate({
        tenantId: id,
        actor,
        itemId,
        delta,
        reason,
      }),
    addInventoryItem: (
      id: string,
      item: Omit<TenantInventoryItem, 'id' | 'tenantId'>
    ) => addSkuMutation.mutate({ tenantId: id, item }),
    updateTaskStatus: (
      id: string,
      taskId: string,
      status: TenantTask['status']
    ) => updateTaskMutation.mutate({ tenantId: id, taskId, status }),
    createTask: (id: string, task: Omit<TenantTask, 'id' | 'tenantId'>) =>
      createTaskMutation.mutate({ tenantId: id, task }),
  };
}
