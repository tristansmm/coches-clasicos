import { useState } from 'react';
import { X } from 'lucide-react';
import { maintenanceApi } from '../api';

const TYPE_OPTIONS = [
  { value: 'oil_change', label: 'Cambio de aceite' },
  { value: 'itv', label: 'ITV' },
  { value: 'revision', label: 'Revisión general' },
  { value: 'repair', label: 'Reparación' },
  { value: 'bodywork', label: 'Carrocería / pintura' },
  { value: 'other', label: 'Otro' },
];

const EMPTY = {
  type: 'oil_change',
  date: new Date().toISOString().slice(0, 10),
  km: '',
  description: '',
  workshop: '',
  cost: '',
  itvResult: '',
  itvNextDate: '',
};

export default function MaintenanceForm({ carId, onClose, onCreated }) {
  const [form, setForm] = useState(EMPTY);
  const [files, setFiles] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = { ...form };
      Object.keys(payload).forEach((k) => {
        if (payload[k] === '') delete payload[k];
      });
      const { data } = await maintenanceApi.create(carId, payload, files);
      onCreated(data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Error al guardar el registro');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-30">
      <div className="bg-charcoal2 border border-white/10 rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-xl text-gold">Nuevo registro de mantenimiento</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-200">
            <X size={20} />
          </button>
        </div>

        {error && (
          <div className="bg-burgundy/20 border border-burgundy text-red-200 text-sm rounded-md px-3 py-2 mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-300 mb-1">Tipo de intervención</label>
            <select
              className="w-full bg-charcoal border border-white/10 rounded-md px-3 py-2 text-gray-100"
              value={form.type}
              onChange={(e) => update('type', e.target.value)}
            >
              {TYPE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-gray-300 mb-1">Fecha</label>
              <input
                type="date"
                required
                className="w-full bg-charcoal border border-white/10 rounded-md px-3 py-2 text-gray-100"
                value={form.date}
                onChange={(e) => update('date', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">Km del vehículo</label>
              <input
                type="number"
                className="w-full bg-charcoal border border-white/10 rounded-md px-3 py-2 text-gray-100"
                value={form.km}
                onChange={(e) => update('km', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Descripción</label>
            <textarea
              required
              className="w-full bg-charcoal border border-white/10 rounded-md px-3 py-2 text-gray-100 h-20"
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-gray-300 mb-1">Taller / responsable</label>
              <input
                className="w-full bg-charcoal border border-white/10 rounded-md px-3 py-2 text-gray-100"
                value={form.workshop}
                onChange={(e) => update('workshop', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">Coste (€)</label>
              <input
                type="number"
                className="w-full bg-charcoal border border-white/10 rounded-md px-3 py-2 text-gray-100"
                value={form.cost}
                onChange={(e) => update('cost', e.target.value)}
              />
            </div>
          </div>

          {form.type === 'itv' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-gray-300 mb-1">Resultado ITV</label>
                <select
                  className="w-full bg-charcoal border border-white/10 rounded-md px-3 py-2 text-gray-100"
                  value={form.itvResult}
                  onChange={(e) => update('itvResult', e.target.value)}
                >
                  <option value="">—</option>
                  <option value="apto">Apto</option>
                  <option value="no_apto">No apto</option>
                  <option value="con_defectos">Apto con defectos</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-1">Próxima ITV</label>
                <input
                  type="date"
                  className="w-full bg-charcoal border border-white/10 rounded-md px-3 py-2 text-gray-100"
                  value={form.itvNextDate}
                  onChange={(e) => update('itvNextDate', e.target.value)}
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm text-gray-300 mb-1">Adjuntos (fotos, facturas)</label>
            <input
              type="file"
              multiple
              onChange={(e) => setFiles(Array.from(e.target.files))}
              className="text-gray-300 text-sm"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="bg-gold text-charcoal font-semibold rounded-md px-5 py-2 hover:bg-gold/90 disabled:opacity-50"
            >
              {saving ? 'Guardando…' : 'Guardar'}
            </button>
            <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-200 px-5 py-2">
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
