import { useState } from 'react';
import { api } from '../api/services.js';
import { useFetch } from '../lib/useFetch.js';
import { ROL_LABEL, fmtDate } from '../lib/workflow.js';
import { Badge, Card, ErrorBox, PageHeader, Spinner, Table, inputCls } from '../components/ui.jsx';

export default function Historial() {
  const [q, setQ] = useState('');
  const [tipo, setTipo] = useState('');
  const { data, loading, error } = useFetch(() => api.historial({ q: q || undefined, tipo: tipo || undefined }), [q, tipo]);
  return (
    <>
      <PageHeader tag="ADMINISTRADOR · CU-18" crumb="Auditoría › Historial" title="Historial de acciones" desc="Trazabilidad de cada documento: quién hizo qué y cuándo." />
      <Card title="Acciones registradas">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input className={`${inputCls()} w-full sm:w-[300px]`} placeholder="Buscar por documento o usuario…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className={`${inputCls()} w-full sm:w-[220px]`} value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option value="">Todos los documentos</option><option value="ORDEN_COMPRA">Órdenes de compra</option><option value="REQUERIMIENTO">Requerimientos</option>
            <option value="NOTA_ENTRADA">Notas de entrada</option><option value="GUIA">Guías</option>
          </select>
        </div>
        <ErrorBox message={error} />
        {loading ? <Spinner /> : <Table cols={['Fecha y hora', 'Documento', 'Acción', 'Usuario', 'Rol', 'Estado resultante']}
          rows={data.map((h) => [fmtDate(h.creadoEn), <span className="font-medium text-brand">{h.documentoCodigo}</span>, <>{h.accion}{h.detalle && <span className="block text-xs text-mute">{h.detalle}</span>}</>, h.usuario.nombre, ROL_LABEL[h.usuario.rol], h.estadoResultante ? <Badge estado={h.estadoResultante} /> : '—'])} />}
      </Card>
    </>
  );
}
