import { useEffect, useState } from 'react';
import { carStatusesApi } from '../api';

const FIELDS = [
  'brand', 'model', 'year', 'licensePlate', 'vin', 'color', 'bodyType',
  'engineCC', 'power', 'fuelType', 'seats', 'description', 'status',
  'estimatedValue', 'currentKm', 'oilIntervalKm', 'oilIntervalMonths',
  'insuranceDueDate', 'taxDueDate',
];

function toDateInput(value) {
  if (!value) return '';
  return new Date(value).toISOString().slice(0, 10);
}

export function carToFormState(car) {
  const state = {};
  FIELDS.forEach((f) => {
    if (f === 'insuranceDueDate' || f === 'taxDueDate') {
      state[f] = toDateInput(car?.[f]);
    } else {
      state[f] = car?.[f] ?? '';
    }
  });
  return state;
}

export default function CarForm({ initial, photos = false, onSubmit, onCancel, submitLabel = 'Guardar' }) {
  const [form, setForm] = useState(initial);
  const [photoFiles, setPhotoFiles] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [statusOptions, setStatusOptions] = useState([]);

  useEffect(() => {
    carStatusesApi.list().then(({ data }) => setStatusOptions(data));
  }, []);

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
        if (payload[k] === '') payload[k] = null;
      });
      await onSubmit(payload, photoFiles);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al guardar el coche');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-burgundy/20 border border-burgundy text-red-200 text-sm rounded-md px-3 py-2">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Marca" required value={form.brand} onChange={(v) => update('brand', v)} />
        <Field label="Modelo" required value={form.model} onChange={(v) => update('model', v)} />
        <Field label="Año" type="number" required value={form.year} onChange={(v) => update('year', v)} />
        <Field label="Matrícula" value={form.licensePlate} onChange={(v) => update('licensePlate', v)} />
        <Field label="Bastidor (VIN)" value={form.vin} onChange={(v) => update('vin', v)} />
        <Field label="Color" value={form.color} onChange={(v) => update('color', v)} />
        <Field label="Carrocería" value={form.bodyType} onChange={(v) => update('bodyType', v)} />
        <Field label="Motor (cc)" type="number" value={form.engineCC} onChange={(v) => update('engineCC', v)} />
        <Field label="Potencia" value={form.power} onChange={(v) => update('power', v)} />
        <Field label="Combustible" value={form.fuelType} onChange={(v) => update('fuelType', v)} />
        <Field label="Plazas" type="number" value={form.seats} onChange={(v) => update('seats', v)} />
        <div>
          <label className="block text-sm text-gray-300 mb-1">Estado</label>
          <select
            className="w-full bg-charcoal2 border border-white/10 rounded-md px-3 py-2 text-gray-100"
            value={form.status}
            onChange={(e) => update('status', e.target.value)}
          >
            {statusOptions.map((o) => (
              <option key={o.id} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <Field label="Km actuales" type="number" value={form.currentKm} onChange={(v) => update('currentKm', v)} />
        <Field
          label="Valoración estimada (€)"
          type="number"
          value={form.estimatedValue}
          onChange={(v) => update('estimatedValue', v)}
        />
        <Field
          label="Intervalo cambio aceite (km)"
          type="number"
          value={form.oilIntervalKm}
          onChange={(v) => update('oilIntervalKm', v)}
        />
        <Field
          label="Intervalo cambio aceite (meses)"
          type="number"
          value={form.oilIntervalMonths}
          onChange={(v) => update('oilIntervalMonths', v)}
        />
        <Field
          label="Seguro vence el"
          type="date"
          value={form.insuranceDueDate}
          onChange={(v) => update('insuranceDueDate', v)}
        />
        <Field label="Impuesto vence el" type="date" value={form.taxDueDate} onChange={(v) => update('taxDueDate', v)} />
      </div>

      <div>
        <label className="block text-sm text-gray-300 mb-1">Descripción / historia</label>
        <textarea
          className="w-full bg-charcoal2 border border-white/10 rounded-md px-3 py-2 text-gray-100 h-24"
          value={form.description}
          onChange={(e) => update('description', e.target.value)}
        />
      </div>

      {photos && (
        <div>
          <label className="block text-sm text-gray-300 mb-1">Fotos</label>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => setPhotoFiles(Array.from(e.target.files))}
            className="text-gray-300 text-sm"
          />
          {photoFiles.length > 0 && (
            <p className="text-xs text-gray-500 mt-1">{photoFiles.length} foto(s) seleccionadas</p>
          )}
        </div>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="bg-gold text-charcoal font-semibold rounded-md px-5 py-2 hover:bg-gold/90 disabled:opacity-50"
        >
          {saving ? 'Guardando…' : submitLabel}
        </button>
        <button type="button" onClick={onCancel} className="text-gray-400 hover:text-gray-200 px-5 py-2">
          Cancelar
        </button>
      </div>
    </form>
  );
}

function Field({ label, value, onChange, type = 'text', required = false }) {
  return (
    <div>
      <label className="block text-sm text-gray-300 mb-1">
        {label} {required && <span className="text-burgundy">*</span>}
      </label>
      <input
        type={type}
        required={required}
        className="w-full bg-charcoal2 border border-white/10 rounded-md px-3 py-2 text-gray-100 focus:outline-none focus:border-gold"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
