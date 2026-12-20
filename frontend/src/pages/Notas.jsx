import { api } from '../api/services.js';
import { useFetch } from '../lib/useFetch.js';
import { fmtDate, fmtMoney } from '../lib/workflow.js';
import { Card, ErrorBox, Note, PageHeader, Spinner, Table } from '../components/ui.jsx';

export default function Notas() {
  const { data, loading, error } = useFetch(api.notas.list, []);
  return (
    <>
      <PageHeader tag="ALMACENERO · CU-07" crumb="Notas de entrada" title="Notas de entrada" desc="Ingresos al inventario de órdenes de compra aprobadas." />
      <Note>Para registrar una nota de entrada, abre una orden Aprobada y usa «Registrar nota de entrada».</Note>
      <Card title="Notas registradas">
        <ErrorBox message={error} />
        {loading ? <Spinner /> : <Table cols={['Nº Nota', 'Orden', 'Proveedor', 'Total', 'Fecha', 'Registró']}
          rows={data.map((n) => [<span className="font-medium text-brand">{n.codigo}</span>, n.orden.codigo, n.orden.proveedor.nombre, fmtMoney(n.orden.total), fmtDate(n.creadoEn), n.creadoPor.nombre])} />}
      </Card>
    </>
  );
}
