import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '../api/services.js';
import { errorMessage } from '../api/http.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useFetch } from '../lib/useFetch.js';
import { ROL_LABEL } from '../lib/workflow.js';
import { Badge, Button, Card, ErrorBox, Field, Kpis, Modal, Note, PageHeader, Spinner, Table, inputCls } from '../components/ui.jsx';

const password = z.string().min(8, 'Mínimo 8 caracteres').regex(/[A-Za-z]/, 'Debe incluir letras').regex(/\d/, 'Debe incluir números');
const base = {
  nombre: z.string().trim().min(3, 'Nombre muy corto').max(100),
  correo: z.string().min(1, 'Ingresa el correo').email('Correo inválido'),
  rol: z.enum(['ALMACENERO', 'COORDINADOR', 'ADMINISTRADOR'], { error: 'Selecciona un rol' }),
  almacenId: z.coerce.number({ error: 'Selecciona un almacén' }).int().positive('Selecciona un almacén'),
  activo: z.boolean(),
};
const crearSchema = z.object({ ...base, password });
const editarSchema = z.object({ ...base, password: z.union([z.literal(''), password]) });

function UsuarioModal({ usuario, almacen, onClose, onSaved }) {
  const [error, setError] = useState('');
  const editando = !!usuario;
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(editando ? editarSchema : crearSchema),
    defaultValues: usuario ? { ...usuario, password: '' } : { nombre: '', correo: '', rol: '', almacenId: almacen.id, password: '', activo: true },
  });
  const onSubmit = async (v) => {
    try {
      setError('');
      const body = { ...v }; if (!body.password) delete body.password;
      if (editando) await api.usuarios.update(usuario.id, body); else await api.usuarios.create(body);
      onSaved();
    } catch (e) { setError(errorMessage(e)); }
  };
  return (
    <Modal title={editando ? 'Editar usuario' : 'Nuevo usuario'} desc="Cada usuario solo verá las funciones de su rol (RN-10)." onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3">
        <Field label="Nombre completo" error={errors.nombre?.message}><input className={inputCls(errors.nombre)} {...register('nombre')} /></Field>
        <Field label="Correo institucional" error={errors.correo?.message}><input type="email" className={inputCls(errors.correo)} {...register('correo')} /></Field>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Rol" error={errors.rol?.message}>
            <select className={inputCls(errors.rol)} {...register('rol')}><option value="">Selecciona…</option>{Object.entries(ROL_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          </Field>
          <Field label="Almacén"><input className={inputCls()} value={almacen.nombre} disabled /></Field>
        </div>
        <Field label={editando ? 'Nueva contraseña (opcional)' : 'Contraseña temporal'} error={errors.password?.message}>
          <input type="password" autoComplete="new-password" className={inputCls(errors.password)} {...register('password')} />
        </Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...register('activo')} /> Usuario activo</label>
        <ErrorBox message={error} />
        <div className="flex justify-end gap-2.5 pt-2"><Button type="button" kind="s" onClick={onClose}>Cancelar</Button><Button type="submit" disabled={isSubmitting}>Guardar usuario</Button></div>
      </form>
    </Modal>
  );
}

export default function Usuarios() {
  const { user } = useAuth();
  const toast = useToast();
  const [modal, setModal] = useState(null); // null | 'nuevo' | usuario
  const { data, loading, error, reload } = useFetch(api.usuarios.list, []);
  const activos = (data || []).filter((u) => u.activo).length;
  return (
    <>
      <PageHeader tag="ADMINISTRADOR · CU-02" crumb="Administración › Usuarios y roles" title="Usuarios y roles" desc="Crea, edita y desactiva usuarios y asígnales su rol."
        actions={<Button onClick={() => setModal('nuevo')}>Nuevo usuario</Button>} />
      <Kpis items={[[activos, 'Usuarios activos'], [(data?.length || 0) - activos, 'Usuarios inactivos'], [4, 'Roles del sistema']]} />
      <Card title="Usuarios del sistema">
        <ErrorBox message={error} />
        {loading ? <Spinner /> : <Table cols={['Nombre', 'Correo', 'Rol', 'Almacén', 'Estado', 'Acción']}
          rows={data.map((u) => [u.nombre, u.correo, ROL_LABEL[u.rol], u.almacen.nombre, <Badge estado={u.activo ? 'ACTIVO' : 'INACTIVO'} />, <Button kind="s" sm onClick={() => setModal(u)}>Editar</Button>])} />}
      </Card>
      <Note>Desactivar un usuario conserva su historial y le impide iniciar sesión de inmediato.</Note>
      {modal && <UsuarioModal usuario={modal === 'nuevo' ? null : modal} almacen={user.almacen} onClose={() => setModal(null)}
        onSaved={() => { setModal(null); toast('Usuario guardado', 'Los cambios se aplicaron correctamente.'); reload(); }} />}
    </>
  );
}
