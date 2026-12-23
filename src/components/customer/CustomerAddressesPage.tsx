import { useState } from 'react';
import { CheckCircle2, MapPin, Plus, Trash2 } from 'lucide-react';
import type { CustomerAddress } from '../../types/customer';

interface CustomerAddressesPageProps {
  addresses: CustomerAddress[];
  onAddAddress: (addr: Omit<CustomerAddress, 'id'>) => void;
  onUpdateAddress: (addr: CustomerAddress) => void;
  onDeleteAddress: (id: string) => void;
  onSetDefault: (id: string) => void;
}

export function CustomerAddressesPage({
  addresses,
  onAddAddress,
  onUpdateAddress,
  onDeleteAddress,
  onSetDefault,
}: CustomerAddressesPageProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [recipientName, setRecipientName] = useState('');
  const [phone, setPhone] = useState('');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('India');
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setRecipientName('');
    setPhone('');
    setAddressLine1('');
    setAddressLine2('');
    setCity('');
    setState('');
    setPostalCode('');
    setCountry('India');
    setError(null);
    setFormOpen(true);
  };

  const openEdit = (a: CustomerAddress) => {
    setEditingId(a.id);
    setRecipientName(a.recipientName);
    setPhone(a.phone);
    setAddressLine1(a.addressLine1);
    setAddressLine2(a.addressLine2 ?? '');
    setCity(a.city);
    setState(a.state);
    setPostalCode(a.postalCode);
    setCountry(a.country);
    setError(null);
    setFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !recipientName.trim() ||
      !phone.trim() ||
      !addressLine1.trim() ||
      !city.trim() ||
      !state.trim() ||
      !postalCode.trim()
    ) {
      setError('All required address fields must be filled.');
      return;
    }

    if (editingId) {
      const existing = addresses.find((a) => a.id === editingId);
      onUpdateAddress({
        id: editingId,
        recipientName: recipientName.trim(),
        phone: phone.trim(),
        addressLine1: addressLine1.trim(),
        addressLine2: addressLine2.trim() || undefined,
        city: city.trim(),
        state: state.trim(),
        postalCode: postalCode.trim(),
        country: country.trim() || 'India',
        isDefault: existing?.isDefault ?? false,
      });
    } else {
      onAddAddress({
        recipientName: recipientName.trim(),
        phone: phone.trim(),
        addressLine1: addressLine1.trim(),
        addressLine2: addressLine2.trim() || undefined,
        city: city.trim(),
        state: state.trim(),
        postalCode: postalCode.trim(),
        country: country.trim() || 'India',
        isDefault: addresses.length === 0,
      });
    }
    setFormOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-900">
          Saved Delivery Addresses ({addresses.length})
        </h2>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#C99A45] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#B48534]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Address
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSave}
          className="space-y-3 rounded-xl border border-[#EDE3D4] bg-white p-5 text-xs shadow-2xs"
        >
          <h3 className="font-bold text-slate-900">
            {editingId ? 'Edit Delivery Address' : 'New Delivery Address'}
          </h3>
          {error && <p className="text-rose-600">{error}</p>}
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              placeholder="Recipient Name *"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              className="h-9 rounded-lg border border-[#EDE3D4] px-3"
            />
            <input
              placeholder="Phone *"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="h-9 rounded-lg border border-[#EDE3D4] px-3"
            />
            <input
              placeholder="Address Line 1 *"
              value={addressLine1}
              onChange={(e) => setAddressLine1(e.target.value)}
              className="h-9 rounded-lg border border-[#EDE3D4] px-3 sm:col-span-2"
            />
            <input
              placeholder="Address Line 2 (optional)"
              value={addressLine2}
              onChange={(e) => setAddressLine2(e.target.value)}
              className="h-9 rounded-lg border border-[#EDE3D4] px-3 sm:col-span-2"
            />
            <input
              placeholder="City *"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="h-9 rounded-lg border border-[#EDE3D4] px-3"
            />
            <input
              placeholder="State *"
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="h-9 rounded-lg border border-[#EDE3D4] px-3"
            />
            <input
              placeholder="Postal Code *"
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              className="h-9 rounded-lg border border-[#EDE3D4] px-3"
            />
            <input
              placeholder="Country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="h-9 rounded-lg border border-[#EDE3D4] px-3"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="cursor-pointer rounded-lg border border-[#EDE3D4] px-4 py-2 font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-[#C99A45] px-4 py-2 font-semibold text-white hover:bg-[#B48534]"
            >
              Save Address
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {addresses.map((addr) => (
          <div
            key={addr.id}
            className="space-y-3 rounded-xl border border-[#EDE3D4] bg-white p-5 text-xs shadow-2xs"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-bold text-slate-900">{addr.recipientName}</p>
                <p className="text-slate-500">{addr.phone}</p>
              </div>
              {addr.isDefault && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FBF0D9] px-2.5 py-0.5 text-[11px] font-semibold text-[#8A611E]">
                  <CheckCircle2 className="h-3 w-3" />
                  Default
                </span>
              )}
            </div>

            <p className="flex items-start gap-1.5 text-slate-600">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C99A45]" />
              <span>
                {addr.addressLine1}
                {addr.addressLine2 ? `, ${addr.addressLine2}` : ''}, {addr.city}
                , {addr.state} {addr.postalCode}, {addr.country}
              </span>
            </p>

            <div className="flex flex-wrap items-center gap-2 border-t border-[#EDE3D4] pt-3">
              {!addr.isDefault && (
                <button
                  type="button"
                  onClick={() => onSetDefault(addr.id)}
                  className="cursor-pointer rounded-lg border border-[#E5C98E] bg-[#FBF0D9] px-2.5 py-1 font-semibold text-[#8A611E] hover:bg-[#EFE2CC]"
                >
                  Set Default
                </button>
              )}
              <button
                type="button"
                onClick={() => openEdit(addr)}
                className="cursor-pointer rounded-lg border border-[#EDE3D4] px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50"
              >
                Edit
              </button>
              <button
                type="button"
                disabled={addr.isDefault && addresses.length > 1}
                title={
                  addr.isDefault && addresses.length > 1
                    ? 'Select another default address before deleting this one'
                    : undefined
                }
                onClick={() => onDeleteAddress(addr.id)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-40"
              >
                <Trash2 className="h-3 w-3" />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
