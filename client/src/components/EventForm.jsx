import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { carsApi, eventsApi } from '../api';

const EMPTY = {
  name: '',
  startDate: '',
  endDate: '',
  location: '',
  description: '',
};

export default function EventForm({ onClose, onCreated }) {
  const [form, setForm] = useState(EMPTY);
  const [cars, setCars] = useState([]);
  const [selectedCarIds, setSelectedCarIds] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    carsApi.list().then(({ data }) => setCars(data));
  }, []);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function toggleCar(id) {
    setSelectedCarIds((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = { ...form, carIds: selectedCarIds };
      if (!payload.endDate) payload.endDate = null;
      const { data } = await eventsApi.create(payload);
      onCreated(data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Error al guardar el evento');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-30">
      <div className="bg-charcoal2 border border-white/10 rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-xl text-gold">Nuevo evento</h2>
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
            <label className="block text-sm text-gray-300 mb-1">Nombre del evento</label>
            <input
              required
              className="w-full bg-charcoal border border-white/10 rounded-md px-3 py-2 text-gray-100"
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-gray-300 mb-1">Fecha inicio</label>
              <input
                type="date"
                required
                className="w-full bg-charcoal border border-white/10 rounded-md px-3 py-2 text-gray-100"
                value={form.startDate}
                onChange={(e) => update('startDate', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">Fecha fin (opcional)</label>
              <input
                type="date"
                className="w-full bg-charcoal border border-white/10 rounded-md px-3 py-2 text-gray-100"
                value={form.endDate}
                onChange={(e) => update('endDate', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Lugar / ruta</label>
            <input
              className="w-full bg-charcoal border border-white/10 rounded-md px-3 py-2 text-gray-100"
              value={form.location}
              onChange={(e) => update('location', e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Descripción</label>
            <textarea
              className="w-full bg-charcoal border border-white/10 rounded-md px-3 py-2 text-gray-100 h-20"
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-2">Coches participantes</label>
            <div className="flex flex-wrap gap-2">
              {cars.map((car) => (
                <button
                  type="button"
                  key={car.id}
                  onClick={() => toggleCar(car.id)}
                  className={`badge ${
                    selectedCarIds.includes(car.id) ? 'badge-soon' : 'badge-ok'
                  }`}
                >
                  {car.brand} {car.model}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="bg-gold text-charcoal font-semibold rounded-md px-5 py-2 hover:bg-gold/90 disabled:opacity-50"
            >
              {saving ? 'Guardando…' : 'Guardar evento'}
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
