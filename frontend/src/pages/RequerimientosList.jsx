import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useFetch } from '../lib/useFetch.js';
import { Badge, Button, Card, ErrorBox, Kpis, PageHeader, Spinner, Table, inputCls } from '../components/ui.jsx';

const ESTADOS = ['REGISTRADO', 'REVISADO', 'APROBADO', 'OBSERVADO', 'RECHAZADO'];
const PRI = { BAJA: 'Baja', MEDIA: 'Media', ALTA: 'Alta' };

export default function RequerimientosList() {
  const { user } = useAuth();
  const [q, setQ] = useState('');
  const [estado, setEstado] = useState('');
  const { data, loading, error } = useFetch(() => api.requerimientos.list({ q: q || undefined, estado: estado || undefined }), [q, estado]);
  const count = (e) => (data || []).filter((r) => r.estado === e).length;
  const puedeCrear = ['ALMACENERO', 'COORDINADOR'].includes(user.rol);
  const titulo = { COORDINADOR: 'Requerimientos por revisar', ADMINISTRADOR: 'Aprobar requerimientos', ALMACENERO: 'Requerimientos' }[user.rol];

  return (
    <>
      <PageHeader tag={{ COORDINADOR: 'COORDINADOR · CU-10', ADMINISTRADOR: 'ADMINISTRADOR · CU-11', ALMACENERO: 'ALMACENERO · CU-09' }[user.rol]}
        crumb="Requerimientos" title={titulo} desc="Consulta en qué etapa del flujo está cada requerimiento."
        actions={puedeCrear && <Link to="/requerimientos/nueva"><Button>Nuevo requerimiento</Button></Link>} />
      <Kpis items={[[count('REGISTRADO'), 'Registrados'], [count('REVISADO'), 'Revisados'], [count('APROBADO'), 'Aprobados']]} />
      <Card title="Requerimientos">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input className={`${inputCls()} w-full sm:w-[300px]`} placeholder="Buscar por Nº de requerimiento…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className={`${inputCls()} w-full sm:w-[200px]`} value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="">Todos los estados</option>
            {ESTADOS.map((e) => <option key={e} value={e}>{e[0] + e.slice(1).toLowerCase()}</option>)}
          </select>
        </div>
        <ErrorBox message={error} />
        {loading ? <Spinner /> : (
          <Table cols={['Nº Req.', 'Solicitante', 'Fecha', 'Prioridad', 'Productos', 'Estado', 'Acción']}
            rows={(data || []).map((r) => [
              <span className="font-medium text-brand">{r.codigo}</span>, r.solicitante.nombre, new Date(r.creadoEn).toLocaleDateString('es-PE'),
              PRI[r.prioridad], r.items.length, <Badge estado={r.estado} />,
              <Link to={`/requerimientos/${r.id}`}><Button kind="s" sm>Ver</Button></Link>,
            ])} />
        )}
      </Card>
    </>
  );
}
