import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/services.js';
import { errorMessage } from '../api/http.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useFetch } from '../lib/useFetch.js';
import { fmtMoney } from '../lib/workflow.js';
import AccionesDoc from '../components/AccionesDoc.jsx';
import { Badge, Button, Card, ErrorBox, Note, PageHeader, Spinner, Table } from '../components/ui.jsx';

const MSG = { REVISAR: 'Orden revisada', OBSERVAR: 'Orden observada', APROBAR: 'Orden aprobada', RECHAZAR: 'Orden rechazada' };

export default function OrdenDetalle() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { data: o, loading, error, reload } = useFetch(() => api.ordenes.get(id), [id]);
  if (loading) return <Spinner />;
  if (error) return <ErrorBox message={error} />;

  const actuar = async (accion, motivo) => { await api.ordenes.accion(o.id, { accion, motivo }); toast(MSG[accion], o.codigo); reload(); };
  const registrarNota = async () => {
    try { const n = await api.notas.create({ ordenId: o.id }); toast('Nota de entrada registrada', `${n.codigo}: el stock se actualizó.`); reload(); }
    catch (e) { toast('No se pudo registrar', errorMessage(e), 'error'); }
  };

  return (
    <>
      <PageHeader tag="ORDEN DE COMPRA" crumb={`Órdenes de compra › ${o.codigo}`} title={o.codigo} desc={`${o.proveedor.nombre} · ${o.items.length} productos`}
        actions={<>
          <Link to="/ordenes"><Button kind="s">Volver</Button></Link>
          {['ALMACENERO', 'COORDINADOR'].includes(user.rol) && o.estado === 'OBSERVADO' && <Button kind="o" onClick={() => navigate(`/ordenes/${o.id}/editar`)}>Corregir orden</Button>}
          {['ALMACENERO', 'COORDINADOR'].includes(user.rol) && o.estado === 'APROBADO' && !o.nota && <Button onClick={registrarNota}>Registrar nota de entrada</Button>}
          <AccionesDoc estado={o.estado} rol={user.rol} onAction={actuar} labelDoc="orden" puedeRevisar={o.revision.permitida} />
        </>} />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_320px]">
        <Card title="Productos">
          <Table cols={['Código', 'Producto', 'Cant.', 'P. unit. (S/)', 'Subtotal (S/)']}
            rows={o.items.map((i) => [i.producto.codigo, i.producto.nombre, i.cantidad, Number(i.precioUnitario).toFixed(2), (i.cantidad * Number(i.precioUnitario)).toFixed(2)])} />
        </Card>
        <div className="space-y-4">
          <Card title="Datos de la orden">
            {[['Estado', <Badge estado={o.estado} />], ['Registrada por', o.creadoPor.nombre], ['Condiciones', o.condiciones || '—'], ['Total', fmtMoney(o.total)], ['Nota de entrada', o.nota?.codigo || '—']].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between text-[13px]"><span className="text-xs text-mute">{k}</span><span className="font-medium">{v}</span></div>
            ))}
          </Card>
          {o.estado === 'REGISTRADO' && !o.revision.permitida && ['COORDINADOR', 'ADMINISTRADOR'].includes(user.rol) && <Note>{o.revision.motivo}</Note>}
          {o.observacion && <Note><b>Motivo: </b>{o.observacion}</Note>}
        </div>
      </div>
    </>
  );
}
