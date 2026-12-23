import { useState } from 'react';
import {
  Bell,
  Check,
  Edit3,
  KeyRound,
  LogOut,
  User,
} from 'lucide-react';
import type { DemoSessionUser } from '../../types/auth';
import type {
  CustomerNotification,
  CustomerNotificationPrefs,
  CustomerNotificationType,
} from '../../types/customer';
export { CustomerAddressesPage } from './CustomerAddressesPage';

/* -------------------------------------------------------------------------- */
/* 1. Customer Notifications                                                  */
/* -------------------------------------------------------------------------- */

interface CustomerNotificationsPageProps {
  notifications: CustomerNotification[];
  onToggleRead: (id: string) => void;
  onMarkAllRead: () => void;
  onViewOrder?: (orderId: string) => void;
}

export function CustomerNotificationsPage({
  notifications,
  onToggleRead,
  onMarkAllRead,
  onViewOrder,
}: CustomerNotificationsPageProps) {
  const [filterType, setFilterType] = useState<'All' | CustomerNotificationType>(
    'All'
  );
  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered = notifications.filter(
    (n) => filterType === 'All' || n.type === filterType
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EDE3D4] bg-white p-4 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <Bell className="h-4 w-4 text-[#C99A45]" />
          <span className="text-sm font-bold text-[#2B1E12]">
            Notifications ({unreadCount} unread)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filterType}
            onChange={(e) =>
              setFilterType(e.target.value as 'All' | CustomerNotificationType)
            }
            className="h-8 rounded-lg border border-[#EDE3D4] bg-white px-2.5 text-xs"
          >
            <option value="All">All Types</option>
            <option value="Order Placed">Order Placed</option>
            <option value="Stock Reserved">Stock Reserved</option>
            <option value="Shipment Dispatched">Shipment Dispatched</option>
            <option value="Order Delivered">Order Delivered</option>
            <option value="Cancellation Updated">Cancellation Updated</option>
            <option value="Return Request Updated">Return Request Updated</option>
          </select>

          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-1 rounded-lg border border-[#E5C98E] bg-[#FBF0D9] px-3 py-1.5 text-xs font-semibold text-[#493722] hover:bg-[#EFE2CC] cursor-pointer"
          >
            <Check className="h-3.5 w-3.5" />
            Mark All Read
          </button>
        </div>
      </div>

      <div className="divide-y divide-slate-100 rounded-xl border border-[#EDE3D4] bg-white shadow-2xs">
        {filtered.length === 0 ? (
          <p className="p-8 text-center text-xs text-slate-500">
            No notifications match your filter.
          </p>
        ) : (
          filtered.map((n) => (
            <div
              key={n.id}
              className={`flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between ${
                n.read ? 'bg-white' : 'bg-[#FBF0D9]/40'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {!n.read && (
                    <span className="h-2 w-2 rounded-full bg-[#C99A45]" />
                  )}
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                    {n.type}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {n.timestamp}
                  </span>
                </div>
                <p className="text-xs font-bold text-slate-900">{n.title}</p>
                <p className="text-xs text-slate-600">{n.message}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {n.orderId && onViewOrder && (
                  <button
                    type="button"
                    onClick={() => onViewOrder(n.orderId!)}
                    className="rounded-lg border border-[#EDE3D4] px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    View Order
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onToggleRead(n.id)}
                  className="rounded-lg border border-[#EDE3D4] px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {n.read ? 'Mark Unread' : 'Mark Read'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Customer Profile                                                        */
/* -------------------------------------------------------------------------- */

interface CustomerProfilePageProps {
  currentUser: DemoSessionUser;
  phone: string;
  onUpdateProfile: (data: {
    name: string;
    email: string;
    phone: string;
  }) => void;
  onNotify: (msg: string) => void;
}

export function CustomerProfilePage({
  currentUser,
  phone,
  onUpdateProfile,
  onNotify,
}: CustomerProfilePageProps) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(currentUser.name);
  const [email, setEmail] = useState(currentUser.email);
  const [phoneVal, setPhoneVal] = useState(phone);
  const [error, setError] = useState<string | null>(null);

  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdMessage, setPwdMessage] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError('Full Name is required.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Valid email is required.');
      return;
    }
    if (phoneVal.replace(/\D/g, '').length < 7) {
      setError('Valid phone number is required.');
      return;
    }
    onUpdateProfile({
      name: name.trim(),
      email: email.trim(),
      phone: phoneVal.trim(),
    });
    setEditing(false);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <section className="lg:col-span-7 rounded-xl border border-[#EDE3D4] bg-white p-6 shadow-2xs space-y-5">
        <div className="flex items-center justify-between border-b border-[#EDE3D4] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#C99A45] text-sm font-bold text-white">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#2B1E12]">
                {currentUser.name}
              </h2>
              <p className="font-mono text-xs text-[#8A611E]">
                Customer ID: {currentUser.id}
              </p>
            </div>
          </div>

          {!editing && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#EDE3D4] px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Edit Profile
            </button>
          )}
        </div>

        {error && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {error}
          </p>
        )}

        {editing ? (
          <form onSubmit={handleSave} className="space-y-3.5 text-xs">
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-9 w-full rounded-lg border border-[#EDE3D4] px-3"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Email (Demo)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-9 w-full rounded-lg border border-[#EDE3D4] px-3"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={phoneVal}
                onChange={(e) => setPhoneVal(e.target.value)}
                className="h-9 w-full rounded-lg border border-[#EDE3D4] px-3"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-lg border border-[#EDE3D4] px-4 py-2 font-medium text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#C99A45] px-4 py-2 font-semibold text-white hover:bg-[#B48534] cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        ) : (
          <dl className="grid gap-4 sm:grid-cols-2 text-xs">
            <div>
              <dt className="text-slate-500">Email Address</dt>
              <dd className="mt-1 font-semibold text-slate-900">
                {currentUser.email}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Phone Number</dt>
              <dd className="mt-1 font-semibold text-slate-900">{phone}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Account Status</dt>
              <dd className="mt-1 font-semibold text-[#5D7A54]">Active</dd>
            </div>
            <div>
              <dt className="text-slate-500">Role</dt>
              <dd className="mt-1 font-semibold text-slate-900">
                {currentUser.role}
              </dd>
            </div>
          </dl>
        )}
      </section>

      {/* Change Password */}
      <section className="lg:col-span-5 rounded-xl border border-[#EDE3D4] bg-white p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-[#C99A45]" />
          <h3 className="text-sm font-bold text-[#2B1E12]">
            Change Password
          </h3>
        </div>
        <div className="space-y-3 text-xs">
          <input
            type="password"
            placeholder="Current Password"
            value={currentPwd}
            onChange={(e) => setCurrentPwd(e.target.value)}
            className="h-9 w-full rounded-lg border border-[#EDE3D4] px-3"
          />
          <input
            type="password"
            placeholder="New Password (min 8 chars)"
            value={newPwd}
            onChange={(e) => setNewPwd(e.target.value)}
            className="h-9 w-full rounded-lg border border-[#EDE3D4] px-3"
          />
          <input
            type="password"
            placeholder="Confirm New Password"
            value={confirmPwd}
            onChange={(e) => setConfirmPwd(e.target.value)}
            className="h-9 w-full rounded-lg border border-[#EDE3D4] px-3"
          />
          {pwdMessage && (
            <p className="text-[11px] font-medium text-[#8A611E]">{pwdMessage}</p>
          )}
          <button
            type="button"
            onClick={async () => {
              if (!currentPwd || newPwd.length < 8 || newPwd !== confirmPwd) {
                setPwdMessage(
                  'Ensure current password is entered and new passwords match (min 8 chars).'
                );
                return;
              }
              try {
                const res = await fetch('/api/saas/auth/change-password', {
                  method: 'POST',
                  credentials: 'include',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    currentPassword: currentPwd,
                    newPassword: newPwd,
                  }),
                });
                const json = (await res.json()) as { ok?: boolean; error?: string };
                if (!res.ok) {
                  setPwdMessage(json.error ?? 'Failed to update password.');
                  return;
                }
                setCurrentPwd('');
                setNewPwd('');
                setConfirmPwd('');
                setPwdMessage('Password updated successfully.');
                onNotify('Password updated successfully.');
              } catch {
                setPwdMessage('Network error while updating password.');
              }
            }}
            className="w-full rounded-lg bg-[#2B1E12] py-2 font-semibold text-white hover:bg-[#1C140D] cursor-pointer"
          >
            Update Password
          </button>
        </div>
      </section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Customer Settings                                                       */
/* -------------------------------------------------------------------------- */

interface CustomerSettingsPageProps {
  currentUser: DemoSessionUser;
  prefs: CustomerNotificationPrefs;
  onSavePrefs: (prefs: CustomerNotificationPrefs) => void;
  onLogout: () => void;
}

export function CustomerSettingsPage({
  currentUser,
  prefs,
  onSavePrefs,
  onLogout,
}: CustomerSettingsPageProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <section className="lg:col-span-7 rounded-xl border border-[#EDE3D4] bg-white p-6 shadow-2xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900">
          Notification Preferences
        </h2>
        <div className="space-y-3 text-xs">
          {(
            [
              { key: 'orderUpdates', label: 'Order confirmation & status updates' },
              { key: 'shipmentAlerts', label: 'Shipment dispatch & delivery tracking alerts' },
              { key: 'cancellationNotices', label: 'Cancellation & return request updates' },
              { key: 'stockBackInAlerts', label: 'Product back-in-stock reminders' },
            ] as const
          ).map((item) => (
            <label
              key={item.key}
              className="flex items-center justify-between rounded-lg border border-[#EDE3D4] p-3 cursor-pointer"
            >
              <span className="font-medium text-slate-800">{item.label}</span>
              <input
                type="checkbox"
                checked={prefs[item.key]}
                onChange={(e) =>
                  onSavePrefs({ ...prefs, [item.key]: e.target.checked })
                }
                className="h-4 w-4 accent-[#C99A45]"
              />
            </label>
          ))}
        </div>
      </section>

      <section className="lg:col-span-5 rounded-xl border border-[#EDE3D4] bg-white p-6 shadow-2xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900">Account Session</h2>
        <div className="space-y-2 text-xs text-slate-600">
          <p>
            <strong>Account:</strong> {currentUser.name}
          </p>
          <p>
            <strong>Email:</strong> {currentUser.email}
          </p>
          <p>
            <strong>Portal Scope:</strong> Customer Portal Only
          </p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Sign Out of StockFlow
        </button>
      </section>
    </div>
  );
}
