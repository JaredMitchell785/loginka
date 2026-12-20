import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api/services.js';
import { errorMessage } from '../api/http.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useFetch } from '../lib/useFetch.js';
import { Button, Card, ErrorBox, Field, Note, PageHeader, Spinner, Table, inputCls } from '../components/ui.jsx';

const schema = z.object({
  requerimientoId: z.coerce.number({ error: 'Selecciona un requerimiento' }).int().positive('Selecciona un requerimiento'),
  transportista: z.string().trim().min(3, 'Indica el transportista').max(100),
  fechaTraslado: z.string().min(1, 'Indica la fecha de traslado'),
});

// CU-13: solo requerimientos Aprobados, sin guía y atendidos por el almacén del usuario
export default function GuiaForm() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [error, setError] = useState('');
  const { data: reqs } = useFetch(() => api.requerimientos.list({ estado: 'APROBADO' }), []);
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { requerimientoId: params.get('req') || '', transportista: '', fechaTraslado: '' },
  });
  if (!reqs) return <Spinner />;
  const disponibles = reqs.filter((r) => !r.guia && r.origen.id === user.almacen.id);
  const sel = disponibles.find((r) => r.id === Number(watch('requerimientoId')));

  const onSubmit = async (v) => {
    try {
      setError('');
      const g = await api.guias.create(v);
      toast('Guía generada', `${g.codigo} emitida para ${g.requerimiento.codigo}.`);
      navigate('/guias');
    } catch (e) { setError(errorMessage(e)); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <PageHeader tag="ALMACENERO · CU-13" crumb="Guías › Nueva guía" title="Generar guía de remisión" desc="Emite la guía de los productos de un requerimiento aprobado."
        actions={<><Button type="button" kind="s" onClick={() => navigate('/guias')}>Cancelar</Button><Button type="submit" disabled={isSubmitting}>Generar guía</Button></>} />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Card title="Datos del despacho">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Requerimiento aprobado" error={errors.requerimientoId?.message}>
                <select className={inputCls(errors.requerimientoId)} {...register('requerimientoId')}>
                  <option value="">Selecciona…</option>
                  {disponibles.map((r) => <option key={r.id} value={r.id}>{r.codigo} · {r.solicitante.nombre}</option>)}
                </select>
              </Field>
              <Field label="Almacén destino"><input className={inputCls()} value={sel?.solicitante.nombre || ''} disabled /></Field>
              <Field label="Transportista" error={errors.transportista?.message}><input className={inputCls(errors.transportista)} {...register('transportista')} /></Field>
              <Field label="Fecha de traslado" error={errors.fechaTraslado?.message}><input type="date" className={inputCls(errors.fechaTraslado)} {...register('fechaTraslado')} /></Field>
            </div>
          </Card>
          {sel && <Card title="Productos a despachar"><Table cols={['Producto', 'Cantidad', 'Unidad']} rows={sel.items.map((i) => [i.producto.nombre, i.cantidad, i.producto.unidad])} /></Card>}
        </div>
        <div className="space-y-4">
          <Note>Solo se puede generar guía de requerimientos Aprobados. Al generarla, el stock se descuenta del almacén de origen y se suma al destino.</Note>
          <ErrorBox message={error} />
        </div>
      </div>
    </form>
  );
}
