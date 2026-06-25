import { useEffect, useState } from 'react';
import { CalendarDays, MapPin, Plus } from 'lucide-react';
import { eventsApi } from '../api';
import { useAuth } from '../hooks/useAuth.jsx';
import EventForm from '../components/EventForm.jsx';

export default function Eventos() {
  const { isAdmin } = useAuth();
  const [events, setEvents] = useState([]);
  const [showForm, setShowForm] = useState(false);

  function reload() {
    eventsApi.list().then(({ data }) => setEvents(data));
  }

  useEffect(() => {
    reload();
  }, []);

  const now = new Date();
  const upcoming = events.filter((e) => new Date(e.startDate) >= now);
  const past = events.filter((e) => new Date(e.startDate) < now);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-2xl text-gold">Eventos y rallies</h1>
        {isAdmin && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1 bg-gold text-charcoal font-semibold rounded-md px-3 py-2 text-sm hover:bg-gold/90"
          >
            <Plus size={16} /> Nuevo evento
          </button>
        )}
      </div>

      <section>
        <h2 className="font-serif text-xl text-gold mb-3 flex items-center gap-2">
          <CalendarDays size={20} /> Próximos eventos
        </h2>
        <EventList events={upcoming} empty="No hay eventos próximos." />
      </section>

      <section>
        <h2 className="font-serif text-xl text-gold mb-3">Eventos pasados</h2>
        <EventList events={past} empty="Sin eventos pasados registrados." />
      </section>

      {showForm && (
        <EventForm onClose={() => setShowForm(false)} onCreated={() => reload()} />
      )}
    </div>
  );
}

function EventList({ events, empty }) {
  if (events.length === 0) return <p className="text-gray-400">{empty}</p>;

  return (
    <div className="space-y-3">
      {events.map((ev) => (
        <div key={ev.id} className="bg-charcoal2 border border-white/10 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg text-gray-100">{ev.name}</h3>
            <span className="text-sm text-gray-400">
              {new Date(ev.startDate).toLocaleDateString('es-ES')}
              {ev.endDate ? ` – ${new Date(ev.endDate).toLocaleDateString('es-ES')}` : ''}
            </span>
          </div>
          {ev.location && (
            <p className="text-sm text-gray-400 flex items-center gap-1 mt-1">
              <MapPin size={14} /> {ev.location}
            </p>
          )}
          {ev.description && <p className="text-gray-300 mt-2">{ev.description}</p>}
          {ev.cars?.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {ev.cars.map((ec) => (
                <span key={ec.id} className="badge badge-ok">
                  {ec.car?.brand} {ec.car?.model}
                  {ec.kmDriven ? ` · ${ec.kmDriven} km` : ''}
                  {ec.result ? ` · ${ec.result}` : ''}
                </span>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
