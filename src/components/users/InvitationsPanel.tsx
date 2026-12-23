import { useState } from 'react';
import { CheckCircle2, Mail, RefreshCw, Send, XCircle } from 'lucide-react';
import type { SystemRole, SystemUser } from '../../types/users';
import type { WarehouseRecord } from '../../types/warehouses';

interface InvitationsPanelProps {
  users: SystemUser[];
  warehouses: WarehouseRecord[];
  currentRole: SystemRole;
  onSendInvitation: (payload: {
    fullName: string;
    email: string;
    role: SystemRole;
    warehouseId: string;
  }) => void;
  onResendInvitation: (user: SystemUser) => void;
  onCancelInvitation: (user: SystemUser) => void;
  onAcceptInvitation: (user: SystemUser) => void;
}

export function InvitationsPanel({
  users,
  warehouses,
  currentRole,
  onSendInvitation,
  onResendInvitation,
  onCancelInvitation,
  onAcceptInvitation,
}: InvitationsPanelProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<SystemRole>('Warehouse Operator');
  const [warehouseId, setWarehouseId] = useState(warehouses[0]?.id ?? 'wh-01');
  const [error, setError] = useState<string | null>(null);

  const isAdmin = currentRole === 'Admin';
  const pendingUsers = users.filter((u) => u.status === 'Pending Invitation');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError('Full name is required.');
      return;
    }
    const emailTrimmed = email.trim().toLowerCase();
    if (!emailTrimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      setError('Enter a valid email address.');
      return;
    }
    if (users.some((u) => u.email.toLowerCase() === emailTrimmed)) {
      setError('A user with this email already exists.');
      return;
    }

    onSendInvitation({
      fullName: fullName.trim(),
      email: email.trim(),
      role,
      warehouseId,
    });
    setFullName('');
    setEmail('');
  };

  return (
    <div className="space-y-6">
      {isAdmin && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Mail className="h-4 w-4 text-indigo-600" />
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Send User Invitation (Simulated)
              </h3>
              <p className="text-xs text-slate-500">
                Invite a user; pending accounts must accept the invitation
                before signing in
              </p>
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 items-end"
          >
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Meera Iyer"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="meera@stockflow.in"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as SystemRole)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              >
                <option value="Warehouse Operator">Warehouse Operator</option>
                <option value="Fulfilment Manager">Fulfilment Manager</option>
                <option value="Auditor">Auditor</option>
                <option value="Customer">Customer</option>
                <option value="Admin">Admin</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Warehouse
              </label>
              <select
                disabled={role === 'Customer'}
                value={warehouseId}
                onChange={(e) => setWarehouseId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs disabled:bg-slate-50"
              >
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.code}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Send Invite</span>
            </button>
          </form>
        </div>
      )}

      {/* Pending Invitations List */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h3 className="text-sm font-semibold text-slate-900">
            Pending Invitations ({pendingUsers.length})
          </h3>
        </div>

        {pendingUsers.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-500">
            No pending invitations.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {pendingUsers.map((user) => (
              <li
                key={user.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">
                      {user.fullName}
                    </span>
                    <span className="font-mono text-[11px] text-indigo-600">
                      {user.id}
                    </span>
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700">
                      Pending Invitation
                    </span>
                  </div>
                  <p className="mt-0.5 text-slate-600">
                    {user.email} &middot; {user.role} &middot; Sent{' '}
                    {user.invitationSentAt ?? user.createdDate}
                  </p>
                </div>

                {isAdmin && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onAcceptInvitation(user)}
                      className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      <span>Simulate Accept</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onResendInvitation(user)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>Resend</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onCancelInvitation(user)}
                      className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-medium text-rose-700 hover:bg-rose-100 cursor-pointer"
                    >
                      <XCircle className="h-3 w-3" />
                      <span>Cancel</span>
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
