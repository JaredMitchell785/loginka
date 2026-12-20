import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { accionesDisponibles } from '../lib/workflow.js';
import { Button, ErrorBox, Field, Modal, inputCls } from './ui.jsx';
import { errorMessage } from '../api/http.js';

// Botones de acción según estado y rol + modal para pedir el motivo (observar / rechazar)
export default function AccionesDoc({ estado, rol, onAction, labelDoc = 'documento', puedeRevisar = true }) {
  const [modal, setModal] = useState(null);
  const [error, setError] = useState('');
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();
  const acciones = accionesDisponibles(estado, rol, puedeRevisar);
  if (!acciones.length) return null;

  const run = async (accion, motivo) => {
    try { setError(''); await onAction(accion, motivo); setModal(null); reset(); }
    catch (e) { setError(errorMessage(e)); }
  };

  return (
    <>
      {acciones.map((a) => (
        <Button key={a.key} kind={a.kind} onClick={() => (a.motivo ? setModal(a) : run(a.key))}>{a.label}</Button>
      ))}
      {modal && (
        <Modal title={`${modal.label} ${labelDoc}`} desc="Indica el motivo. Quedará registrado en el historial." onClose={() => setModal(null)}>
          <form onSubmit={handleSubmit(({ motivo }) => run(modal.key, motivo))} className="space-y-4" noValidate>
            <Field label="Motivo" error={errors.motivo?.message}>
              <textarea rows={3} className={`${inputCls(errors.motivo)} h-auto py-2`}
                {...register('motivo', { required: 'El motivo es obligatorio', minLength: { value: 5, message: 'Mínimo 5 caracteres' } })} />
            </Field>
            <ErrorBox message={error} />
            <div className="flex justify-end gap-2.5">
              <Button type="button" kind="s" onClick={() => setModal(null)}>Cancelar</Button>
              <Button type="submit" kind={modal.kind === 'r' ? 'r' : 'p'} disabled={isSubmitting}>Confirmar</Button>
            </div>
          </form>
        </Modal>
      )}
      {!modal && <ErrorBox message={error} />}
    </>
  );
}
