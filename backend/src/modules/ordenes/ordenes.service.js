import { prisma } from '../../config/prisma.js';
import { AppError } from '../../utils/AppError.js';
import { nextCode } from '../../utils/codes.js';
import { registrarHistorial } from '../../utils/historial.js';
import { aplicarAccion, evaluarRevisor, puedeCorregir, validarRevisor } from '../../domain/workflow.js';
import { usuariosRepository } from '../usuarios/usuarios.repository.js';
import { ordenesRepository as repo } from './ordenes.repository.js';

const total = (items) => Math.round(items.reduce((s, i) => s + i.cantidad * i.precioUnitario, 0) * 100) / 100;
const dedupe = (items) => {
  if (new Set(items.map((i) => i.productoId)).size !== items.length) throw AppError.badRequest('Hay productos repetidos en la orden');
};

export const ordenesService = {
  list: (user, filters) => repo.list({ ...filters, almacenId: user.almacenId }),
  async get(id) {
    const o = await repo.findById(id);
    if (!o) throw AppError.notFound('Orden de compra no encontrada');
    return o;
  },
  // Solo usuarios del almacén destino de la orden pueden operar sobre ella
  async getDeUsuario(user, id) {
    const o = await this.get(id);
    if (o.almacenId !== user.almacenId) throw AppError.forbidden('Esta orden de compra pertenece a otro almacén');
    return o;
  },
  // Detalle + si el usuario puede revisar/observar (para ocultar botones en el frontend)
  async getConPermisos(user, id) {
    const o = await this.getDeUsuario(user, id);
    const hayOtro = user.rol === 'ADMINISTRADOR' ? await usuariosRepository.hayOtroCoordinadorActivo(o.creadoPor.id, o.almacenId) : false;
    return { ...o, revision: evaluarRevisor(user, o.creadoPor, hayOtro) };
  },
  // CU-03
  async create(user, { proveedorId, condiciones, items }) {
    dedupe(items);
    return prisma.$transaction(async (tx) => {
      const codigo = await nextCode(tx, 'ordenCompra', 'OC');
      const orden = await repo.create({
        codigo, proveedorId, condiciones, almacenId: user.almacenId, creadoPorId: user.id, total: total(items),
        items: { create: items },
      }, tx);
      await registrarHistorial(tx, { tipo: 'ORDEN_COMPRA', codigo, accion: 'Registró la orden de compra', estado: 'REGISTRADO', usuarioId: user.id });
      return orden;
    });
  },
  // Corrección de una orden observada (flujo alterno)
  async correct(user, id, { proveedorId, condiciones, items }) {
    dedupe(items);
    const o = await this.getDeUsuario(user, id);
    if (!puedeCorregir(o.estado)) throw AppError.conflict('Solo se pueden corregir órdenes en estado Observado');
    return prisma.$transaction(async (tx) => {
      const upd = await repo.replaceItems(id, items.map((i) => ({ ...i })), { proveedorId, condiciones, total: total(items), estado: 'REGISTRADO', observacion: null }, tx);
      await registrarHistorial(tx, { tipo: 'ORDEN_COMPRA', codigo: o.codigo, accion: 'Corrigió la orden observada', estado: 'REGISTRADO', usuarioId: user.id });
      return upd;
    });
  },
  // CU-05 (revisar/observar) y CU-06 (aprobar/rechazar)
  async act(user, id, { accion, motivo }) {
    const o = await this.getDeUsuario(user, id);
    const nuevo = aplicarAccion(accion, o.estado, user.rol, motivo);
    const hayOtro = user.rol === 'ADMINISTRADOR' ? await usuariosRepository.hayOtroCoordinadorActivo(o.creadoPor.id, o.almacenId) : false;
    validarRevisor(accion, user, o.creadoPor, hayOtro);
    const etiquetas = { REVISAR: 'Revisó', OBSERVAR: 'Observó', APROBAR: 'Aprobó', RECHAZAR: 'Rechazó' };
    return prisma.$transaction(async (tx) => {
      const upd = await repo.updateEstado(id, nuevo, motivo, tx);
      await registrarHistorial(tx, { tipo: 'ORDEN_COMPRA', codigo: o.codigo, accion: `${etiquetas[accion]} la orden de compra`, detalle: motivo, estado: nuevo, usuarioId: user.id });
      return upd;
    });
  },
};
