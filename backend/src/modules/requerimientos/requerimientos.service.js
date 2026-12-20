import { prisma } from '../../config/prisma.js';
import { AppError } from '../../utils/AppError.js';
import { nextCode } from '../../utils/codes.js';
import { registrarHistorial } from '../../utils/historial.js';
import { enviarCorreo } from '../../utils/mailer.js';
import { aplicarAccion, evaluarRevisor, puedeCorregir, validarRevisor } from '../../domain/workflow.js';
import { usuariosRepository } from '../usuarios/usuarios.repository.js';
import { requerimientosRepository as repo } from './requerimientos.repository.js';

const dedupe = (items) => {
  if (new Set(items.map((i) => i.productoId)).size !== items.length) throw AppError.badRequest('Hay productos repetidos');
};
export const requerimientosService = {
  list: (user, filters) => repo.list({ ...filters, almacenId: user.almacenId }),
  async get(user, id) {
    const r = await repo.findById(id);
    if (!r) throw AppError.notFound('Requerimiento no encontrado');
    // Solo lo ven el almacén solicitante (consulta) y el que atiende
    if (r.almacenSolicitanteId !== user.almacenId && r.almacenOrigenId !== user.almacenId) {
      throw AppError.forbidden('Este requerimiento no pertenece a tu almacén');
    }
    return r;
  },
  // Detalle + si el usuario puede revisar/observar (para ocultar botones en el frontend)
  async getConPermisos(user, id) {
    const r = await this.get(user, id);
    const hayOtro = user.rol === 'ADMINISTRADOR' ? await usuariosRepository.hayOtroCoordinadorActivo(r.creadoPor.id, r.almacenOrigenId) : false;
    return { ...r, revision: evaluarRevisor(user, r.creadoPor, hayOtro) };
  },
  // CU-08
  async create(user, { almacenOrigenId, prioridad, motivo, items }) {
    dedupe(items);
    const origenId = almacenOrigenId;
    if (origenId === user.almacenId) throw AppError.badRequest('El almacén que atiende debe ser distinto al solicitante');
    if (!(await prisma.almacen.findFirst({ where: { id: origenId, activo: true } }))) throw AppError.badRequest('El almacén que atiende no existe o está inactivo');
    return prisma.$transaction(async (tx) => {
      const codigo = await nextCode(tx, 'requerimiento', 'REQ');
      const req = await repo.create({
        codigo, almacenSolicitanteId: user.almacenId, almacenOrigenId: origenId, creadoPorId: user.id,
        prioridad, motivo, items: { create: items },
      }, tx);
      await registrarHistorial(tx, { tipo: 'REQUERIMIENTO', codigo, accion: 'Registró el requerimiento', estado: 'REGISTRADO', usuarioId: user.id });
      return req;
    });
  },
  async correct(user, id, { prioridad, motivo, items }) {
    dedupe(items);
    const r = await this.get(user, id);
    if (r.creadoPorId !== user.id) throw AppError.forbidden('Solo quien registró el requerimiento puede corregirlo');
    if (!puedeCorregir(r.estado)) throw AppError.conflict('Solo se pueden corregir requerimientos en estado Observado');
    return prisma.$transaction(async (tx) => {
      const upd = await repo.replaceItems(id, items, { prioridad, motivo, estado: 'REGISTRADO', observacion: null }, tx);
      await registrarHistorial(tx, { tipo: 'REQUERIMIENTO', codigo: r.codigo, accion: 'Corrigió el requerimiento observado', estado: 'REGISTRADO', usuarioId: user.id });
      return upd;
    });
  },
  // CU-10 (revisar/observar) y CU-11 (aprobar/rechazar + notificación CU-21)
  async act(user, id, { accion, motivo }) {
    const r = await this.get(user, id);
    // Revisan, aprueban y atienden solo los usuarios del almacén que atiende (B); el solicitante (A) solo consulta
    if (r.almacenOrigenId !== user.almacenId) throw AppError.forbidden(`Solo el almacén que atiende (${r.origen.nombre}) puede revisar, aprobar o rechazar este requerimiento`);
    const nuevo = aplicarAccion(accion, r.estado, user.rol, motivo);
    const hayOtro = user.rol === 'ADMINISTRADOR' ? await usuariosRepository.hayOtroCoordinadorActivo(r.creadoPor.id, r.almacenOrigenId) : false;
    validarRevisor(accion, user, r.creadoPor, hayOtro);
    const etiquetas = { REVISAR: 'Revisó', OBSERVAR: 'Observó', APROBAR: 'Aprobó', RECHAZAR: 'Rechazó' };
    return prisma.$transaction(async (tx) => {
      const upd = await repo.updateEstado(id, nuevo, motivo, tx);
      await registrarHistorial(tx, { tipo: 'REQUERIMIENTO', codigo: r.codigo, accion: `${etiquetas[accion]} el requerimiento`, detalle: motivo, estado: nuevo, usuarioId: user.id });
      if (nuevo === 'APROBADO' || nuevo === 'RECHAZADO') {
        await enviarCorreo(tx, {
          destinatario: r.creadoPor.correo,
          asunto: `Requerimiento ${r.codigo} ${nuevo === 'APROBADO' ? 'aprobado' : 'rechazado'}`,
          mensaje: nuevo === 'APROBADO'
            ? `Tu requerimiento ${r.codigo} fue aprobado y será atendido por el almacén.`
            : `Tu requerimiento ${r.codigo} fue rechazado. Motivo: ${motivo}`,
        });
      }
      return upd;
    });
  },
};
