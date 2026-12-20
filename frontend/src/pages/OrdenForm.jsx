import { useEffect, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/services.js';
import { errorMessage } from '../api/http.js';
import { useToast } from '../context/ToastContext.jsx';
import { useFetch } from '../lib/useFetch.js';
import { fmtMoney } from '../lib/workflow.js';
import { Button, Card, ErrorBox, Field, Note, PageHeader, Spinner, inputCls } from '../components/ui.jsx';

const schema = z.object({
  proveedorId: z.coerce.number({ error: 'Selecciona un proveedor' }).int().positive('Selecciona un proveedor'),
  condiciones: z.string().max(120).optional(),
  items: z.array(z.object({
    productoId: z.coerce.number({ error: 'Selecciona' }).int().positive('Selecciona un producto'),
    cantidad: z.coerce.number({ error: 'Número inválido' }).int('Entero').positive('Mayor a 0'),
    precioUnitario: z.coerce.number({ error: 'Número inválido' }).positive('Mayor a 0'),
  })).min(1, 'Agrega al menos un producto')
    .refine((it) => new Set(it.map((i) => i.productoId)).size === it.length, 'Hay productos repetidos'),
});

// CU-03 (nueva) y corrección de una orden Observada (editar)
export default function OrdenForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [error, setError] = useState('');
  const { data: cat } = useFetch(api.catalogos, []);
  const { register, control, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { proveedorId: '', condiciones: '', items: [{ productoId: '', cantidad: 1, precioUnitario: '' }] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  useEffect(() => {
    if (!id) return;
    api.ordenes.get(id).then((o) => reset({
      proveedorId: o.proveedorId, condiciones: o.condiciones || '',
      items: o.items.map((i) => ({ productoId: i.productoId, cantidad: i.cantidad, precioUnitario: Number(i.precioUnitario) })),
    })).catch((e) => setError(errorMessage(e)));
  }, [id, reset]);

  const items = watch('items');
  const total = (items || []).reduce((s, i) => s + (Number(i.cantidad) || 0) * (Number(i.precioUnitario) || 0), 0);

  const onSubmit = async (v) => {
    try {
      setError('');
      const o = id ? await api.ordenes.update(id, v) : await api.ordenes.create(v);
      toast('Orden registrada', `${o.codigo} se envió al Coordinador para su revisión.`);
      navigate(`/ordenes/${o.id}`);
    } catch (e) { setError(errorMessage(e)); }
  };

  if (!cat) return <Spinner />;
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <PageHeader tag="ALMACENERO · CU-03" crumb={`Órdenes de compra › ${id ? 'Corregir' : 'Nueva'}`}
        title={id ? 'Corregir orden de compra' : 'Registrar orden de compra'}
        desc="Completa los datos del proveedor y los productos. La orden quedará en estado Registrado."
        actions={<><Button type="button" kind="s" onClick={() => navigate('/ordenes')}>Cancelar</Button><Button type="submit" disabled={isSubmitting}>{id ? 'Reenviar orden' : 'Registrar orden'}</Button></>} />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Card title="Datos de la orden">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Proveedor" error={errors.proveedorId?.message}>
                <select className={inputCls(errors.proveedorId)} {...register('proveedorId')}>
                  <option value="">Selecciona…</option>
                  {cat.proveedores.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                </select>
              </Field>
              <Field label="Condiciones de pago" error={errors.condiciones?.message}>
                <input className={inputCls()} placeholder="Ej. Crédito a 15 días" {...register('condiciones')} />
              </Field>
            </div>
          </Card>
          <Card title="Productos solicitados">
            {fields.map((f, i) => (
              <div key={f.id} className="grid grid-cols-[1fr_1fr_36px] items-start gap-3 sm:grid-cols-[1fr_90px_120px_36px]">
                <Field label={i === 0 ? 'Producto' : ''} error={errors.items?.[i]?.productoId?.message} className="col-span-3 sm:col-span-1">
                  <select className={inputCls(errors.items?.[i]?.productoId)} {...register(`items.${i}.productoId`)}>
                    <option value="">Selecciona…</option>
                    {cat.productos.map((p) => <option key={p.id} value={p.id}>{p.codigo} · {p.nombre}</option>)}
                  </select>
                </Field>
                <Field label={i === 0 ? 'Cant.' : ''} error={errors.items?.[i]?.cantidad?.message}>
                  <input type="number" min="1" className={inputCls(errors.items?.[i]?.cantidad)} {...register(`items.${i}.cantidad`)} />
                </Field>
                <Field label={i === 0 ? 'P. unit. (S/)' : ''} error={errors.items?.[i]?.precioUnitario?.message}>
                  <input type="number" step="0.01" min="0" className={inputCls(errors.items?.[i]?.precioUnitario)} {...register(`items.${i}.precioUnitario`)} />
                </Field>
                <button type="button" aria-label="Quitar producto" onClick={() => remove(i)} disabled={fields.length === 1}
                  className={`h-10 text-mute hover:text-danger disabled:opacity-30 ${i === 0 ? 'mt-[22px]' : ''}`}>✕</button>
              </div>
            ))}
            {errors.items?.message && <p className="text-xs text-danger">{errors.items.message}</p>}
            {errors.items?.root?.message && <p className="text-xs text-danger">{errors.items.root.message}</p>}
            <Button type="button" kind="s" sm onClick={() => append({ productoId: '', cantidad: 1, precioUnitario: '' })}>Agregar producto</Button>
          </Card>
        </div>
        <div className="space-y-4">
          <Card title="Resumen">
            <div className="flex justify-between text-base font-semibold"><span>Total</span><span>{fmtMoney(total)}</span></div>
          </Card>
          <Note>Al registrar, la orden pasa a Registrado y llega al Coordinador de Logística para su revisión (RN-01).</Note>
          <ErrorBox message={error} />
        </div>
      </div>
    </form>
  );
}
