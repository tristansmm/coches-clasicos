import { useEffect, useState } from 'react';
import { Settings, Users, Tag, AlertTriangle, Plus, Trash2, Pencil, Check, X } from 'lucide-react';
import { usersApi, carStatusesApi, settingsApi } from '../api';

const TABS = [
  { id: 'usuarios', label: 'Usuarios', icon: Users },
  { id: 'estados', label: 'Estados de coche', icon: Tag },
  { id: 'avisos', label: 'Avisos', icon: AlertTriangle },
];

export default function Ajustes() {
  const [tab, setTab] = useState('usuarios');

  return (
    <div className="max-w-3xl">
      <h1 className="font-serif text-2xl text-gold mb-6 flex items-center gap-2">
        <Settings size={24} /> Ajustes
      </h1>

      <div className="flex gap-1 mb-6 border-b border-white/10">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2 text-sm border-b-2 transition-colors ${
                tab === t.id ? 'border-gold text-gold' : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              <Icon size={16} /> {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'usuarios' && <UsuariosTab />}
      {tab === 'estados' && <EstadosTab />}
      {tab === 'avisos' && <AvisosTab />}
    </div>
  );
}

function UsuariosTab() {
  const [users, setUsers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ username: '', password: '', role: 'viewer' });
  const [error, setError] = useState('');

  function reload() {
    usersApi.list().then(({ data }) => setUsers(data));
  }

  useEffect(() => {
    reload();
  }, []);

  function startCreate() {
    setEditingId(null);
    setForm({ username: '', password: '', role: 'viewer' });
    setError('');
    setShowForm(true);
  }

  function startEdit(user) {
    setEditingId(user.id);
    setForm({ username: user.username, password: '', role: user.role });
    setError('');
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        const payload = { username: form.username, role: form.role };
        if (form.password) payload.password = form.password;
        await usersApi.update(editingId, payload);
      } else {
        await usersApi.create(form);
      }
      setShowForm(false);
      reload();
    } catch (err) {
      setError(err.response?.data?.error || 'Error al guardar el usuario');
    }
  }

  async function handleDelete(user) {
    if (!window.confirm(`¿Eliminar al usuario "${user.username}"?`)) return;
    try {
      await usersApi.remove(user.id);
      reload();
    } catch (err) {
      window.alert(err.response?.data?.error || 'Error al eliminar el usuario');
    }
  }

  return (
    <div>
      <div className="flex justify-end mb-3">
        <button
          onClick={startCreate}
          className="flex items-center gap-1 bg-gold text-charcoal font-semibold rounded-md px-3 py-1.5 text-sm hover:bg-gold/90"
        >
          <Plus size={14} /> Nuevo usuario
        </button>
      </div>

      <div className="space-y-2">
        {users.map((u) => (
          <div key={u.id} className="flex items-center justify-between bg-charcoal2 border border-white/10 rounded-md px-4 py-3">
            <div>
              <p className="text-gray-100">{u.username}</p>
              <span className={`badge ${u.role === 'admin' ? 'badge-soon' : 'badge-ok'}`}>
                {u.role === 'admin' ? 'Administrador' : 'Familia (solo lectura)'}
              </span>
            </div>
            <div className="flex gap-2">
              <button onClick={() => startEdit(u)} className="text-gray-400 hover:text-gold">
                <Pencil size={16} />
              </button>
              <button onClick={() => handleDelete(u)} className="text-gray-400 hover:text-burgundy">
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-30">
          <div className="bg-charcoal2 border border-white/10 rounded-xl p-6 w-full max-w-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-xl text-gold">{editingId ? 'Editar usuario' : 'Nuevo usuario'}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-200">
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
                <label className="block text-sm text-gray-300 mb-1">Usuario</label>
                <input
                  required
                  className="w-full bg-charcoal border border-white/10 rounded-md px-3 py-2 text-gray-100"
                  value={form.username}
                  onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-1">
                  Contraseña {editingId && <span className="text-gray-500">(dejar en blanco para no cambiar)</span>}
                </label>
                <input
                  type="password"
                  required={!editingId}
                  className="w-full bg-charcoal border border-white/10 rounded-md px-3 py-2 text-gray-100"
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-1">Rol</label>
                <select
                  className="w-full bg-charcoal border border-white/10 rounded-md px-3 py-2 text-gray-100"
                  value={form.role}
                  onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                >
                  <option value="viewer">Familia (solo lectura)</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="bg-gold text-charcoal font-semibold rounded-md px-5 py-2 hover:bg-gold/90"
                >
                  Guardar
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-200 px-5 py-2">
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function EstadosTab() {
  const [statuses, setStatuses] = useState([]);
  const [newStatus, setNewStatus] = useState({ value: '', label: '' });
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editLabel, setEditLabel] = useState('');

  function reload() {
    carStatusesApi.list().then(({ data }) => setStatuses(data));
  }

  useEffect(() => {
    reload();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError('');
    try {
      await carStatusesApi.create({
        value: newStatus.value.trim().toLowerCase().replace(/\s+/g, '_'),
        label: newStatus.label.trim(),
        order: statuses.length,
      });
      setNewStatus({ value: '', label: '' });
      reload();
    } catch (err) {
      setError(err.response?.data?.error || 'Error al crear el estado');
    }
  }

  async function handleSaveEdit(status) {
    await carStatusesApi.update(status.id, { label: editLabel });
    setEditingId(null);
    reload();
  }

  async function handleDelete(status) {
    if (!window.confirm(`¿Eliminar el estado "${status.label}"?`)) return;
    try {
      await carStatusesApi.remove(status.id);
      reload();
    } catch (err) {
      window.alert(err.response?.data?.error || 'Error al eliminar el estado');
    }
  }

  return (
    <div>
      <p className="text-gray-400 text-sm mb-4">
        Estos estados aparecen como opciones al crear o editar un coche.
      </p>

      <div className="space-y-2 mb-6">
        {statuses.map((s) => (
          <div key={s.id} className="flex items-center justify-between bg-charcoal2 border border-white/10 rounded-md px-4 py-2.5">
            {editingId === s.id ? (
              <input
                autoFocus
                className="bg-charcoal border border-white/10 rounded-md px-2 py-1 text-gray-100 flex-1 mr-2"
                value={editLabel}
                onChange={(e) => setEditLabel(e.target.value)}
              />
            ) : (
              <div>
                <p className="text-gray-100">{s.label}</p>
                <p className="text-xs text-gray-500">valor interno: {s.value}</p>
              </div>
            )}
            <div className="flex gap-2">
              {editingId === s.id ? (
                <button onClick={() => handleSaveEdit(s)} className="text-gray-400 hover:text-gold">
                  <Check size={16} />
                </button>
              ) : (
                <button
                  onClick={() => {
                    setEditingId(s.id);
                    setEditLabel(s.label);
                  }}
                  className="text-gray-400 hover:text-gold"
                >
                  <Pencil size={16} />
                </button>
              )}
              <button onClick={() => handleDelete(s)} className="text-gray-400 hover:text-burgundy">
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleCreate} className="bg-charcoal2 border border-white/10 rounded-md p-4 space-y-3">
        <p className="text-sm text-gray-300">Añadir nuevo estado</p>
        {error && <p className="text-red-300 text-sm">{error}</p>}
        <div className="flex gap-2">
          <input
            required
            placeholder="Nombre visible (ej. En venta)"
            className="flex-1 bg-charcoal border border-white/10 rounded-md px-3 py-2 text-gray-100"
            value={newStatus.label}
            onChange={(e) => setNewStatus((f) => ({ ...f, label: e.target.value, value: e.target.value }))}
          />
          <button type="submit" className="bg-gold text-charcoal font-semibold rounded-md px-4 py-2 hover:bg-gold/90">
            <Plus size={16} />
          </button>
        </div>
      </form>
    </div>
  );
}

function AvisosTab() {
  const [settings, setSettings] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    settingsApi.get().then(({ data }) => setSettings(data));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    const { data } = await settingsApi.update({
      urgentDays: Number(settings.urgentDays),
      soonDays: Number(settings.soonDays),
    });
    setSettings(data);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  if (!settings) return <p className="text-gray-400">Cargando…</p>;

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-4">
      <p className="text-gray-400 text-sm">
        Define a partir de cuántos días un aviso se considera "urgente" (rojo) o "próximo" (naranja)
        en el dashboard. Por debajo del umbral urgente, o si ya venció, se marca en rojo.
      </p>

      <div>
        <label className="block text-sm text-gray-300 mb-1">Umbral urgente (días)</label>
        <input
          type="number"
          min="0"
          required
          className="w-full bg-charcoal2 border border-white/10 rounded-md px-3 py-2 text-gray-100"
          value={settings.urgentDays}
          onChange={(e) => setSettings((s) => ({ ...s, urgentDays: e.target.value }))}
        />
      </div>

      <div>
        <label className="block text-sm text-gray-300 mb-1">Umbral próximo (días)</label>
        <input
          type="number"
          min="0"
          required
          className="w-full bg-charcoal2 border border-white/10 rounded-md px-3 py-2 text-gray-100"
          value={settings.soonDays}
          onChange={(e) => setSettings((s) => ({ ...s, soonDays: e.target.value }))}
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          className="bg-gold text-charcoal font-semibold rounded-md px-5 py-2 hover:bg-gold/90"
        >
          Guardar
        </button>
        {saved && <span className="text-sm text-gray-400">Guardado</span>}
      </div>
    </form>
  );
}
