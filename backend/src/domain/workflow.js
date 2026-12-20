// Capa de dominio: reglas del flujo Registrado -> Revisado -> Aprobado (RN-01, RN-02, RN-10).
// No depende de Express ni de Prisma.
import { AppError } from '../utils/AppError.js';

export const Roles = {
  ALMACENERO: 'ALMACENERO',
  COORDINADOR: 'COORDINADOR',
  ADMINISTRADOR: 'ADMINISTRADOR',
};

// acción -> { desde, hacia, roles, motivoObligatorio }
export const ACCIONES = {
  REVISAR:   { desde: ['REGISTRADO'], hacia: 'REVISADO',  roles: ['COORDINADOR', 'ADMINISTRADOR'] },
  OBSERVAR:  { desde: ['REGISTRADO'], hacia: 'OBSERVADO', roles: ['COORDINADOR', 'ADMINISTRADOR'], motivo: true },
  APROBAR:   { desde: ['REVISADO'],   hacia: 'APROBADO',  roles: ['ADMINISTRADOR'] },
  RECHAZAR:  { desde: ['REVISADO'],   hacia: 'RECHAZADO', roles: ['ADMINISTRADOR'], motivo: true },
};

export function aplicarAccion(accion, estadoActual, rol, motivo) {
  const regla = ACCIONES[accion];
  if (!regla) throw AppError.badRequest('Acción no válida');
  if (!regla.roles.includes(rol)) throw AppError.forbidden('Tu rol no puede realizar esta acción');
  if (!regla.desde.includes(estadoActual)) {
    throw AppError.conflict(`No se puede ${accion.toLowerCase()} un documento en estado ${estadoActual}`);
  }
  if (regla.motivo && !(motivo && motivo.trim().length >= 5)) {
    throw AppError.badRequest('Debes indicar el motivo (mínimo 5 caracteres)');
  }
  return regla.hacia;
}

// Solo un documento OBSERVADO puede ser corregido por quien lo registró y vuelve a REGISTRADO
export function puedeCorregir(estado) {
  return estado === 'OBSERVADO';
}

// Regla de revisor independiente (dentro del almacén que revisa): un coordinador no revisa ni observa lo que él mismo registró.
// Lo revisa otro coordinador activo del almacén; solo si no hay ninguno, lo puede revisar el ADMINISTRADOR de ese almacén.
// creador: { id, rol } de quien registró el documento. hayOtroCoordinador: existe un coordinador activo del almacén distinto al creador.
export function evaluarRevisor(actor, creador, hayOtroCoordinador) {
  const creadorEsCoordinador = creador.rol === 'COORDINADOR';
  if (actor.rol === 'COORDINADOR') {
    if (creadorEsCoordinador && creador.id === actor.id) {
      return { permitida: false, motivo: 'No puedes revisar ni observar un documento que tú registraste. Lo debe revisar otro coordinador.' };
    }
    return { permitida: true };
  }
  if (actor.rol === 'ADMINISTRADOR') {
    if (hayOtroCoordinador) return { permitida: false, motivo: 'Lo debe revisar un coordinador activo del almacén. El administrador solo interviene si no hay ninguno.' };
    return { permitida: true };
  }
  return { permitida: false, motivo: 'Tu rol no puede revisar documentos.' };
}

export function validarRevisor(accion, actor, creador, hayOtroCoordinador) {
  if (accion !== 'REVISAR' && accion !== 'OBSERVAR') return;
  const r = evaluarRevisor(actor, creador, hayOtroCoordinador);
  if (!r.permitida) throw AppError.forbidden(r.motivo);
}
