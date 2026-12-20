import { Link } from 'react-router-dom';
import { api } from '../api/services.js';
import { useFetch } from '../lib/useFetch.js';
import { fmtDate } from '../lib/workflow.js';
import { Button, Card, ErrorBox, PageHeader, Spinner, Table } from '../components/ui.jsx';

export default function Guias() {
  const { data, loading, error } = useFetch(api.guias.list, []);
  return (
    <>
      <PageHeader tag="ALMACENERO · CU-13" crumb="Guías" title="Guías de remisión" desc="Despachos de requerimientos aprobados."
        actions={<Link to="/guias/nueva"><Button>Generar guía</Button></Link>} />
      <Card title="Guías emitidas">
        <ErrorBox message={error} />
        {loading ? <Spinner /> : <Table cols={['Nº Guía', 'Requerimiento', 'Destino', 'Transportista', 'Traslado', 'Emitió']}
          rows={data.map((g) => [<span className="font-medium text-brand">{g.codigo}</span>, g.requerimiento.codigo, g.requerimiento.solicitante.nombre, g.transportista, new Date(g.fechaTraslado).toLocaleDateString('es-PE'), g.creadoPor.nombre])} />}
      </Card>
    </>
  );
}
