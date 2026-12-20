import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useFetch } from '../lib/useFetch.js';
import AccionesDoc from '../components/AccionesDoc.jsx';
import { Badge, Button, Card, ErrorBox, Note, PageHeader, Spinner, Table } from '../components/ui.jsx';

const MSG = { REVISAR: 'Requerimiento revisado', OBSERVAR: 'Requerimiento observado', APROBAR: 'Requerimiento aprobado y notificado', RECHAZAR: 'Requerimiento rechazado y notificado' };
const PRI = { BAJA: 'Baja', MEDIA: 'Media', ALTA: 'Alta' };

export default function RequerimientoDetalle() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { data: r, loading, error, reload } = useFetch(() => api.requerimientos.get(id), [id]);
  if (loading) return <Spinner />;
  if (error) return <ErrorBox message={error} />;
  const actuar = async (accion, motivo) => { await api.requerimientos.accion(r.id, { accion, motivo }); toast(MSG[accion], r.codigo); reload(); };

  return (
    <>
      <PageHeader tag="REQUERIMIENTO" crumb={`Requerimientos › ${r.codigo}`} title={r.codigo} desc={`${r.solicitante.nombre} · Prioridad ${PRI[r.prioridad]}`}
        actions={<>
          <Link to="/requerimientos"><Button kind="s">Volver</Button></Link>
          {r.estado === 'OBSERVADO' && r.creadoPor.id === user.id && <Button kind="o" onClick={() => navigate(`/requerimientos/${r.id}/editar`)}>Corregir requerimiento</Button>}
          {['ALMACENERO', 'COORDINADOR'].includes(user.rol) && r.estado === 'APROBADO' && !r.guia && user.almacen.id === r.origen.id && <Button onClick={() => navigate(`/guias/nueva?req=${r.id}`)}>Generar guía</Button>}
          {user.almacen.id === r.origen.id && <AccionesDoc estado={r.estado} rol={user.rol} onAction={actuar} labelDoc="requerimiento" puedeRevisar={r.revision.permitida} />}
        </>} />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_320px]">
        <Card title="Productos requeridos">
          <Table cols={['Código', 'Producto', 'Cantidad', 'Unidad']} rows={r.items.map((i) => [i.producto.codigo, i.producto.nombre, i.cantidad, i.producto.unidad])} />
        </Card>
        <div className="space-y-4">
          <Card title="Datos">
            {[['Estado', <Badge estado={r.estado} />], ['Solicitante', r.solicitante.nombre], ['Atiende', r.origen.nombre], ['Registrado por', r.creadoPor.nombre], ['Guía', r.guia?.codigo || '—']].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between text-[13px]"><span className="text-xs text-mute">{k}</span><span className="font-medium">{v}</span></div>
            ))}
          </Card>
          {user.almacen.id !== r.origen.id && <Note>Solo puedes consultar el estado. Lo revisa, aprueba y atiende {r.origen.nombre}.</Note>}
          {user.almacen.id === r.origen.id && r.estado === 'REGISTRADO' && !r.revision.permitida && ['COORDINADOR', 'ADMINISTRADOR'].includes(user.rol) && <Note>{r.revision.motivo}</Note>}
          {r.motivo && <Note><b>Motivo del pedido: </b>{r.motivo}</Note>}
          {r.observacion && <Note><b>Observación / rechazo: </b>{r.observacion}</Note>}
        </div>
      </div>
    </>
  );
}
