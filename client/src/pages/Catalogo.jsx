import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus } from 'lucide-react';
import { carsApi, carStatusesApi } from '../api';
import { useAuth } from '../hooks/useAuth.jsx';

export default function Catalogo() {
  const { isAdmin } = useAuth();
  const [cars, setCars] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [filters, setFilters] = useState({ q: '', status: '', bodyType: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    carStatusesApi.list().then(({ data }) => setStatuses(data));
  }, []);

  useEffect(() => {
    setLoading(true);
    carsApi
      .list(filters)
      .then(({ data }) => setCars(data))
      .finally(() => setLoading(false));
  }, [filters]);

  const statusLabels = Object.fromEntries(statuses.map((s) => [s.value, s.label]));

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="font-serif text-2xl text-gold">Catálogo</h1>
        {isAdmin && (
          <Link
            to="/catalogo/nuevo"
            className="flex items-center gap-1 bg-gold text-charcoal font-semibold rounded-md px-3 py-2 text-sm hover:bg-gold/90"
          >
            <Plus size={16} /> Añadir coche
          </Link>
        )}
      </div>
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            placeholder="Buscar por marca, modelo, matrícula…"
            className="w-full bg-charcoal2 border border-white/10 rounded-md pl-9 pr-3 py-2 text-gray-100 focus:outline-none focus:border-gold"
            value={filters.q}
            onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
          />
        </div>
        <select
          className="bg-charcoal2 border border-white/10 rounded-md px-3 py-2 text-gray-100"
          value={filters.status}
          onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
        >
          <option value="">Todos los estados</option>
          {statuses.map((s) => (
            <option key={s.id} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-gray-400">Cargando catálogo…</p>
      ) : cars.length === 0 ? (
        <p className="text-gray-400">No se han encontrado coches con esos filtros.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {cars.map((car) => {
            const primary = car.photos?.find((p) => p.isPrimary) || car.photos?.[0];
            return (
              <Link
                key={car.id}
                to={`/coches/${car.id}`}
                className="bg-charcoal2 border border-white/10 rounded-xl overflow-hidden hover:border-gold transition-colors group"
              >
                <div className="aspect-video bg-black/30 overflow-hidden">
                  {primary ? (
                    <img
                      src={primary.url}
                      alt={`${car.brand} ${car.model}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-600">
                      Sin foto
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-serif text-lg text-gray-100">
                    {car.brand} {car.model}
                  </h3>
                  <p className="text-sm text-gray-400">{car.year}</p>
                  <span className="badge badge-ok mt-2">{statusLabels[car.status] || car.status}</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
