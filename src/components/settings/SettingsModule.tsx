import { useState } from 'react';
import { Info, Save, Settings } from 'lucide-react';
import type { SecurityPolicySettings } from '../../types/users';

interface SettingsModuleProps {
  settings: SecurityPolicySettings;
  onSaveSettings: (next: SecurityPolicySettings) => void;
  onNotify: (message: string) => void;
}

export function SettingsModule({
  settings,
  onSaveSettings,
  onNotify,
}: SettingsModuleProps) {
  const [form, setForm] = useState<SecurityPolicySettings>(settings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(form);
    onNotify('Demo security policy settings saved to local state.');
  };

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
          Workspace &amp; Security Settings
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Configure user invitation, session, and account lifecycle policies
          for StockFlow.
        </p>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50/70 p-4 text-xs text-sky-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
        <span>
          <strong>Frontend Demonstration Settings:</strong> These settings are
          stored in local state for demonstration purposes only. Actual
          enforcement of password policies, session timeouts, and account
          lockouts will happen in the backend later.
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs space-y-5"
      >
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Settings className="h-4 w-4 text-indigo-600" />
          <h3 className="text-sm font-semibold text-slate-900">
            Authentication &amp; Account Lifecycle Policies
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Invitation Expiry Duration (Hours)
            </label>
            <input
              type="number"
              min={1}
              value={form.invitationExpiryHours}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  invitationExpiryHours: Number(e.target.value) || 24,
                }))
              }
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Session Timeout (Minutes)
            </label>
            <input
              type="number"
              min={5}
              value={form.sessionTimeoutMinutes}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  sessionTimeoutMinutes: Number(e.target.value) || 30,
                }))
              }
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Account Inactivity Lock (Days)
            </label>
            <input
              type="number"
              min={1}
              value={form.inactivityLockDays}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  inactivityLockDays: Number(e.target.value) || 30,
                }))
              }
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Password Policy Description
            </label>
            <textarea
              rows={2}
              value={form.passwordPolicyDescription}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  passwordPolicyDescription: e.target.value,
                }))
              }
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Login Attempt Policy Description
            </label>
            <textarea
              rows={2}
              value={form.loginAttemptPolicyDescription}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  loginAttemptPolicyDescription: e.target.value,
                }))
              }
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-100 pt-4">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Demo Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
}
