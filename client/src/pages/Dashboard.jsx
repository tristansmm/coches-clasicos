import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Car, Wrench, CalendarDays, AlertTriangle } from 'lucide-react';
import { dashboardApi } from '../api';
import AlertBadge from '../components/AlertBadge.jsx';
import { useAuth } from '../hooks/useAuth.jsx';

export default function Dashboard() {
  const { isAdmin } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    dashboardApi
      .get()
      .then(({ data }) => setData(data))
      .catch(() => setError('No se ha podido cargar el dashboard'));
  }, []);

  if (error) return <p className="text-red-300">{error}</p>;
  if (!data) return <p className="text-gray-400">Cargando…</p>;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={<Car size={20} />} label="Coches en la colección" value={data.carCount} />
        {isAdmin && (
          <StatCard
            icon={<span className="text-gold">€</span>}
            label="Valor estimado total"
            value={data.totalValue ? `${data.totalValue.toLocaleString('es-ES')} €` : '—'}
          />
        )}
        <StatCard
          icon={<AlertTriangle size={20} />}
          label="Avisos activos"
          value={data.alerts.length}
        />
      </div>

      <section>
        <h2 className="font-serif text-xl text-gold mb-3 flex items-center gap-2">
          <AlertTriangle size={20} /> Avisos
        </h2>
        {data.alerts.length === 0 ? (
          <p className="text-gray-400">Todo al día, sin avisos pendientes.</p>
        ) : (
          <div className="space-y-2">
            {data.alerts.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between bg-charcoal2 border border-white/10 rounded-md px-4 py-3"
              >
                <div>
                  <p className="text-gray-100">{a.message}</p>
                  <Link to={`/coches/${a.carId}`} className="text-sm text-gold hover:underline">
                    {a.car?.brand} {a.car?.model}
                  </Link>
                </div>
                <AlertBadge alert={a} />
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="font-serif text-xl text-gold mb-3 flex items-center gap-2">
          <CalendarDays size={20} /> Próximos eventos
        </h2>
        {data.upcomingEvents.length === 0 ? (
          <p className="text-gray-400">No hay eventos en los próximos 30 días.</p>
        ) : (
          <div className="space-y-2">
            {data.upcomingEvents.map((ev) => (
              <div key={ev.id} className="bg-charcoal2 border border-white/10 rounded-md px-4 py-3">
                <p className="text-gray-100 font-medium">{ev.name}</p>
                <p className="text-sm text-gray-400">
                  {new Date(ev.startDate).toLocaleDateString('es-ES')} · {ev.location}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="font-serif text-xl text-gold mb-3 flex items-center gap-2">
          <Wrench size={20} /> Últimos trabajos
        </h2>
        {data.recentMaintenance.length === 0 ? (
          <p className="text-gray-400">Sin registros de mantenimiento todavía.</p>
        ) : (
          <div className="space-y-2">
            {data.recentMaintenance.map((m) => (
              <div key={m.id} className="bg-charcoal2 border border-white/10 rounded-md px-4 py-3">
                <p className="text-gray-100">{m.description}</p>
                <p className="text-sm text-gray-400">
                  {m.car?.brand} {m.car?.model} · {new Date(m.date).toLocaleDateString('es-ES')}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <div className="bg-charcoal2 border border-white/10 rounded-xl p-5 flex items-center gap-4">
      <div className="text-gold">{icon}</div>
      <div>
        <p className="text-2xl font-serif text-gray-100">{value}</p>
        <p className="text-sm text-gray-400">{label}</p>
      </div>
    </div>
  );
}
