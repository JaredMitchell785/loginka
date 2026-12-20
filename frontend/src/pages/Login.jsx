import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { HOME } from '../lib/workflow.js';
import { Button, ErrorBox, Field, inputCls } from '../components/ui.jsx';
import { errorMessage } from '../api/http.js';

const schema = z.object({
  correo: z.string().min(1, 'Ingresa tu correo').email('Correo inválido'),
  password: z.string().min(1, 'Ingresa tu contraseña'),
});

// CU-01: un único login general; el rol decide la vista a la que se redirige
export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (values) => {
    try { setError(''); const u = await login(values); navigate(HOME[u.rol], { replace: true }); }
    catch (e) { setError(errorMessage(e)); }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-ivory p-4">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="w-[420px] max-w-full space-y-5 rounded-2xl border border-line bg-white p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-[38px] w-[38px] items-center justify-center rounded-full bg-ocre font-medium text-white">I</div>
          <div><p className="text-base font-medium">INKATERRA</p><p className="text-xs text-mute">LOGINKA · Logística de almacén</p></div>
        </div>
        <div><h1 className="text-2xl">Iniciar sesión</h1><p className="text-sm text-mute">Ingresa con tu correo institucional.</p></div>
        <Field label="Correo" error={errors.correo?.message}>
          <input type="email" autoComplete="username" className={inputCls(errors.correo)} placeholder="usuario@inkaterra.pe" {...register('correo')} />
        </Field>
        <Field label="Contraseña" error={errors.password?.message}>
          <input type="password" autoComplete="current-password" className={inputCls(errors.password)} {...register('password')} />
        </Field>
        <ErrorBox message={error} />
        <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? 'Ingresando…' : 'Ingresar'}</Button>
      </form>
    </div>
  );
}
