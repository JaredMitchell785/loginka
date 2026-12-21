import { useEffect, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/services.js';
import { errorMessage } from '../api/http.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useFetch } from '../lib/useFetch.js';
import { Button, Card, ErrorBox, Field, Note, PageHeader, Spinner, inputCls } from '../components/ui.jsx';

const schema = z.object({
  almacenOrigenId: z.coerce.number({ error: 'Selecciona el almacén que atiende' }).int().positive('Selecciona el almacén que atiende'),
  prioridad: z.enum(['BAJA', 'MEDIA', 'ALTA']),
  motivo: z.string().trim().min(5, 'Indica el motivo (mínimo 5 caracteres)').max(300),
  items: z.array(z.object({
    productoId: z.coerce.number({ error: 'Selecciona' }).int().positive('Selecciona un producto'),
    cantidad: z.coerce.number({ error: 'Número inválido' }).int('Entero').positive('Mayor a 0'),
  })).min(1, 'Agrega al menos un producto')
    .refine((it) => new Set(it.map((i) => i.productoId)).size === it.length, 'Hay productos repetidos'),
});

// CU-08: Almacenero y Responsable de otro almacén registran requerimientos
export default function RequerimientoForm() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [error, setError] = useState('');
  const { data: cat } = useFetch(api.catalogos, []);
  const { register, control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { almacenOrigenId: '', prioridad: 'MEDIA', motivo: '', items: [{ productoId: '', cantidad: 1 }] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  useEffect(() => {
    if (!id) return;
    api.requerimientos.get(id).then((r) => reset({
      almacenOrigenId: r.almacenOrigenId, prioridad: r.prioridad, motivo: r.motivo || '',
      items: r.items.map((i) => ({ productoId: i.productoId, cantidad: i.cantidad })),
    })).catch((e) => setError(errorMessage(e)));
  }, [id, reset]);

  const onSubmit = async (v) => {
    try {
      setError('');
      const body = { ...v };
      const r = id ? await api.requerimientos.update(id, body) : await api.requerimientos.create(body);
      toast('Requerimiento enviado', `${r.codigo} quedó en estado Registrado.`);
      navigate(`/requerimientos/${r.id}`);
    } catch (e) { setError(errorMessage(e)); }
  };

  if (!cat) return <Spinner />;
  const otros = cat.almacenes.filter((a) => a.id !== user.almacen.id);
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <PageHeader tag="CU-08" crumb={`Requerimientos › ${id ? 'Corregir' : 'Nuevo'}`}
        title={id ? 'Corregir requerimiento' : 'Nuevo requerimiento'} desc="Indica qué productos necesitas del almacén que atiende."
        actions={<><Button type="button" kind="s" onClick={() => navigate('/requerimientos')}>Cancelar</Button><Button type="submit" disabled={isSubmitting}>{id ? 'Reenviar' : 'Enviar requerimiento'}</Button></>} />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Card title="Datos del requerimiento">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Almacén solicitante"><input className={inputCls()} value={user.almacen.nombre} disabled /></Field>
              <Field label="Almacén que atiende" error={errors.almacenOrigenId?.message}>
                <select className={inputCls(errors.almacenOrigenId)} {...register('almacenOrigenId')}>
                  <option value="">Selecciona…</option>
                  {otros.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
                </select>
              </Field>
              <Field label="Prioridad">
                <select className={inputCls()} {...register('prioridad')}><option value="BAJA">Baja</option><option value="MEDIA">Media</option><option value="ALTA">Alta</option></select>
              </Field>
            </div>
            <Field label="Motivo" error={errors.motivo?.message}>
              <textarea rows={3} className={`${inputCls(errors.motivo)} h-auto py-2`} {...register('motivo')} />
            </Field>
          </Card>
          <Card title="Productos requeridos">
            {fields.map((f, i) => (
              <div key={f.id} className="grid grid-cols-[1fr_36px] items-start gap-3 sm:grid-cols-[1fr_100px_36px]">
                <Field label={i === 0 ? 'Producto' : ''} error={errors.items?.[i]?.productoId?.message}>
                  <select className={inputCls(errors.items?.[i]?.productoId)} {...register(`items.${i}.productoId`)}>
                    <option value="">Selecciona…</option>
                    {cat.productos.map((p) => <option key={p.id} value={p.id}>{p.codigo} · {p.nombre} ({p.unidad})</option>)}
                  </select>
                </Field>
                <Field label={i === 0 ? 'Cant.' : ''} error={errors.items?.[i]?.cantidad?.message}>
                  <input type="number" min="1" className={inputCls(errors.items?.[i]?.cantidad)} {...register(`items.${i}.cantidad`)} />
                </Field>
                <button type="button" aria-label="Quitar producto" onClick={() => remove(i)} disabled={fields.length === 1}
                  className={`h-10 text-mute hover:text-danger disabled:opacity-30 ${i === 0 ? 'mt-[22px]' : ''}`}>✕</button>
              </div>
            ))}
            {errors.items?.message && <p className="text-xs text-danger">{errors.items.message}</p>}
            {errors.items?.root?.message && <p className="text-xs text-danger">{errors.items.root.message}</p>}
            <Button type="button" kind="s" sm onClick={() => append({ productoId: '', cantidad: 1 })}>Agregar producto</Button>
          </Card>
        </div>
        <div className="space-y-4">
          <Note>El requerimiento pasa a Registrado, luego lo revisa el Coordinador y lo aprueba el Administrador (RN-02).</Note>
          <ErrorBox message={error} />
        </div>
      </div>
    </form>
  );
}
