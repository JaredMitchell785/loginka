import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useFetch } from '../lib/useFetch.js';
import { fmtMoney } from '../lib/workflow.js';
import { Badge, Button, Card, ErrorBox, Kpis, PageHeader, Spinner, Table, inputCls } from '../components/ui.jsx';

const ESTADOS = ['REGISTRADO', 'REVISADO', 'APROBADO', 'OBSERVADO', 'RECHAZADO'];

export default function OrdenesList() {
  const { user } = useAuth();
  const [q, setQ] = useState('');
  const [estado, setEstado] = useState('');
  const { data, loading, error } = useFetch(() => api.ordenes.list({ q: q || undefined, estado: estado || undefined }), [q, estado]);
  const count = (e) => (data || []).filter((o) => o.estado === e).length;
  const tag = { ALMACENERO: 'ALMACENERO · CU-03', COORDINADOR: 'COORDINADOR · CU-05', ADMINISTRADOR: 'ADMINISTRADOR · CU-06' }[user.rol];

  return (
    <>
      <PageHeader tag={tag} crumb="Órdenes de compra" title="Órdenes de compra"
        desc={user.rol === 'COORDINADOR' ? 'Revisa las órdenes registradas por el almacén.' : user.rol === 'ADMINISTRADOR' ? 'Aprueba o rechaza las órdenes revisadas.' : 'Revisa en qué etapa está cada orden que registraste.'}
        actions={['ALMACENERO', 'COORDINADOR'].includes(user.rol) && <Link to="/ordenes/nueva"><Button>Nueva orden de compra</Button></Link>} />
      <Kpis items={[[count('REGISTRADO'), 'Por revisar'], [count('REVISADO'), 'Por aprobar'], [count('APROBADO'), 'Aprobadas']]} />
      <Card title="Órdenes registradas">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input className={`${inputCls()} w-full sm:w-[300px]`} placeholder="Buscar por Nº de orden…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className={`${inputCls()} w-full sm:w-[200px]`} value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="">Todos los estados</option>
            {ESTADOS.map((e) => <option key={e} value={e}>{e[0] + e.slice(1).toLowerCase()}</option>)}
          </select>
        </div>
        <ErrorBox message={error} />
        {loading ? <Spinner /> : (
          <Table cols={['Nº OC', 'Proveedor', 'Fecha', 'Total', 'Estado', 'Acción']}
            rows={(data || []).map((o) => [
              <span className="font-medium text-brand">{o.codigo}</span>, o.proveedor.nombre,
              new Date(o.creadoEn).toLocaleDateString('es-PE'), fmtMoney(o.total), <Badge estado={o.estado} />,
              <Link to={`/ordenes/${o.id}`}><Button kind="s" sm>Ver</Button></Link>,
            ])} />
        )}
      </Card>
    </>
  );
}
