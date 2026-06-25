import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Catalogo from './pages/Catalogo.jsx';
import FichaCoche from './pages/FichaCoche.jsx';
import Eventos from './pages/Eventos.jsx';
import NuevoCoche from './pages/NuevoCoche.jsx';
import EditarCoche from './pages/EditarCoche.jsx';
import Ajustes from './pages/Ajustes.jsx';

export default function App() {
  return (
    <div className="min-h-screen bg-charcoal">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-6">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/catalogo"
            element={
              <ProtectedRoute>
                <Catalogo />
              </ProtectedRoute>
            }
          />
          <Route
            path="/catalogo/nuevo"
            element={
              <ProtectedRoute>
                <NuevoCoche />
              </ProtectedRoute>
            }
          />
          <Route
            path="/coches/:id/editar"
            element={
              <ProtectedRoute>
                <EditarCoche />
              </ProtectedRoute>
            }
          />
          <Route
            path="/coches/:id"
            element={
              <ProtectedRoute>
                <FichaCoche />
              </ProtectedRoute>
            }
          />
          <Route
            path="/eventos"
            element={
              <ProtectedRoute>
                <Eventos />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ajustes"
            element={
              <ProtectedRoute>
                <Ajustes />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
    </div>
  );
}
