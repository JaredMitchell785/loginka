import { useState } from 'react';
import { api } from '../api/services.js';
import { useFetch } from '../lib/useFetch.js';
import { Badge, Card, ErrorBox, Kpis, PageHeader, Spinner, Table, inputCls } from '../components/ui.jsx';

export default function Inventario() {
  const [q, setQ] = useState('');
  const [estado, setEstado] = useState('');
  const { data, loading, error } = useFetch(() => api.inventario({ q: q || undefined, estado: estado || undefined }), [q, estado]);
  return (
    <>
      <PageHeader tag="CU-15" crumb="Inventario › Stock" title="Inventario" desc="Consulta el stock actual por producto y almacén." />
      <Kpis items={[[data?.resumen.total ?? '—', 'Registros de stock'], [data?.resumen.bajoMinimo ?? '—', 'Bajo el stock mínimo'], [data ? data.resumen.total - data.resumen.bajoMinimo : '—', 'Con stock suficiente']]} />
      <Card title="Stock por producto y almacén">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input className={`${inputCls()} w-full sm:w-[300px]`} placeholder="Buscar por código o producto…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className={`${inputCls()} w-full sm:w-[200px]`} value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="">Todos los estados</option><option value="SUFICIENTE">Stock suficiente</option><option value="BAJO_MINIMO">Bajo mínimo</option>
          </select>
        </div>
        <ErrorBox message={error} />
        {loading ? <Spinner /> : (
          <Table cols={['Código', 'Producto', 'Unidad', 'Almacén', 'Stock', 'Mínimo', 'Estado']}
            rows={data.items.map((f) => [<span className="font-medium text-brand">{f.producto.codigo}</span>, f.producto.nombre, f.producto.unidad, f.almacen.nombre, f.stock, f.stockMinimo, <Badge estado={f.estado} />])} />
        )}
      </Card>
    </>
  );
}
