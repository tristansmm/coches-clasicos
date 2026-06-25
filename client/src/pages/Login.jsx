import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Car } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-charcoal px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-charcoal2 border border-white/10 rounded-xl p-8 shadow-xl"
      >
        <div className="flex flex-col items-center mb-6">
          <Car size={36} className="text-gold mb-2" />
          <h1 className="font-serif text-2xl text-gold">Garaje Clásico</h1>
          <p className="text-gray-400 text-sm mt-1">Acceso privado</p>
        </div>

        {error && (
          <div className="bg-burgundy/20 border border-burgundy text-red-200 text-sm rounded-md px-3 py-2 mb-4">
            {error}
          </div>
        )}

        <label className="block text-sm text-gray-300 mb-1">Usuario</label>
        <input
          className="w-full bg-charcoal border border-white/10 rounded-md px-3 py-2 mb-4 text-gray-100 focus:outline-none focus:border-gold"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoFocus
        />

        <label className="block text-sm text-gray-300 mb-1">Contraseña</label>
        <input
          type="password"
          className="w-full bg-charcoal border border-white/10 rounded-md px-3 py-2 mb-6 text-gray-100 focus:outline-none focus:border-gold"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          disabled={loading}
          className="w-full bg-gold text-charcoal font-semibold rounded-md py-2 hover:bg-gold/90 disabled:opacity-50"
        >
          {loading ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </div>
  );
}
