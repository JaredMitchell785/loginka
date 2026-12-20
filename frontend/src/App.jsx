import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import { HOME } from './lib/workflow.js';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import OrdenesList from './pages/OrdenesList.jsx';
import OrdenForm from './pages/OrdenForm.jsx';
import OrdenDetalle from './pages/OrdenDetalle.jsx';
import RequerimientosList from './pages/RequerimientosList.jsx';
import RequerimientoForm from './pages/RequerimientoForm.jsx';
import RequerimientoDetalle from './pages/RequerimientoDetalle.jsx';
import Inventario from './pages/Inventario.jsx';
import Usuarios from './pages/Usuarios.jsx';
import Historial from './pages/Historial.jsx';
import Notas from './pages/Notas.jsx';
import Guias from './pages/Guias.jsx';
import GuiaForm from './pages/GuiaForm.jsx';

const STAFF = ['ALMACENERO', 'COORDINADOR', 'ADMINISTRADOR'];

export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={HOME[user.rol]} replace /> : <Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/inventario" element={<Inventario />} />
          <Route path="/requerimientos" element={<RequerimientosList />} />
          <Route path="/requerimientos/:id" element={<RequerimientoDetalle />} />
          <Route element={<ProtectedRoute roles={['ALMACENERO', 'COORDINADOR']} />}>
            <Route path="/requerimientos/nueva" element={<RequerimientoForm />} />
            <Route path="/requerimientos/:id/editar" element={<RequerimientoForm />} />
          </Route>
          <Route element={<ProtectedRoute roles={STAFF} />}>
            <Route path="/ordenes" element={<OrdenesList />} />
            <Route path="/ordenes/:id" element={<OrdenDetalle />} />
          </Route>
          <Route element={<ProtectedRoute roles={['ALMACENERO', 'COORDINADOR']} />}>
            <Route path="/ordenes/nueva" element={<OrdenForm />} />
            <Route path="/ordenes/:id/editar" element={<OrdenForm />} />
            <Route path="/notas" element={<Notas />} />
            <Route path="/guias" element={<Guias />} />
            <Route path="/guias/nueva" element={<GuiaForm />} />
          </Route>
          <Route element={<ProtectedRoute roles={['ADMINISTRADOR']} />}>
            <Route path="/usuarios" element={<Usuarios />} />
            <Route path="/historial" element={<Historial />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to={user ? HOME[user.rol] : '/login'} replace />} />
    </Routes>
  );
}
