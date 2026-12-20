// Espejo de las reglas del backend para mostrar solo las acciones permitidas (el backend las valida igualmente)
export const ACCIONES = {
  REVISAR: { desde: ['REGISTRADO'], roles: ['COORDINADOR', 'ADMINISTRADOR'], label: 'Marcar como revisada', kind: 'p' },
  OBSERVAR: { desde: ['REGISTRADO'], roles: ['COORDINADOR', 'ADMINISTRADOR'], label: 'Observar', kind: 's', motivo: true },
  APROBAR: { desde: ['REVISADO'], roles: ['ADMINISTRADOR'], label: 'Aprobar', kind: 'p' },
  RECHAZAR: { desde: ['REVISADO'], roles: ['ADMINISTRADOR'], label: 'Rechazar', kind: 'r', motivo: true },
};
// puedeRevisar: lo calcula el backend (regla del revisor independiente); oculta Revisar/Observar cuando no corresponde
export const accionesDisponibles = (estado, rol, puedeRevisar = true) =>
  Object.entries(ACCIONES)
    .filter(([k, a]) => a.desde.includes(estado) && a.roles.includes(rol) && (puedeRevisar || !['REVISAR', 'OBSERVAR'].includes(k)))
    .map(([k, a]) => ({ key: k, ...a }));

export const NAV = {
  ALMACENERO: [['/ordenes', 'Estado de órdenes'], ['/ordenes/nueva', 'Registrar orden'], ['/notas', 'Notas de entrada'], ['/requerimientos', 'Requerimientos'], ['/guias', 'Guías'], ['/inventario', 'Inventario']],
  COORDINADOR: [['/requerimientos', 'Requerimientos'], ['/ordenes', 'Órdenes de compra'], ['/ordenes/nueva', 'Registrar orden'], ['/notas', 'Notas de entrada'], ['/guias', 'Guías'], ['/inventario', 'Inventario']],
  ADMINISTRADOR: [['/ordenes', 'Aprobar órdenes'], ['/requerimientos', 'Aprobar requerimientos'], ['/inventario', 'Inventario'], ['/usuarios', 'Usuarios y roles'], ['/historial', 'Historial']],
};
export const ROL_LABEL = { ALMACENERO: 'Almacenero', COORDINADOR: 'Coordinador de Logística', ADMINISTRADOR: 'Administrador' };
export const HOME = { ALMACENERO: '/ordenes', COORDINADOR: '/requerimientos', ADMINISTRADOR: '/ordenes' };
export const fmtMoney = (n) => `S/ ${Number(n).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const fmtDate = (d) => new Date(d).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' });
