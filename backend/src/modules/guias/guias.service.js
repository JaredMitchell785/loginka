import { prisma } from '../../config/prisma.js';
import { AppError } from '../../utils/AppError.js';
import { nextCode } from '../../utils/codes.js';
import { registrarHistorial } from '../../utils/historial.js';
import { enviarCorreo } from '../../utils/mailer.js';
import { guiasRepository as repo } from './guias.repository.js';

export const guiasService = {
  list: (user) => repo.list(user.almacenId),
  // CU-13: genera la guía y transfiere el stock del almacén origen al solicitante
  async create(user, { requerimientoId, transportista, fechaTraslado }) {
    return prisma.$transaction(async (tx) => {
      const req = await tx.requerimiento.findUnique({
        where: { id: requerimientoId },
        include: { items: { include: { producto: true } }, guia: true, creadoPor: { select: { correo: true } } },
      });
      if (!req) throw AppError.notFound('Requerimiento no encontrado');
      if (req.estado !== 'APROBADO') throw AppError.conflict('Solo se puede generar guía de requerimientos Aprobados');
      if (req.guia) throw AppError.conflict(`El requerimiento ya tiene la guía ${req.guia.codigo}`);
      if (user.almacenId !== req.almacenOrigenId) throw AppError.forbidden('Solo el almacén que atiende puede generar la guía');

      for (const it of req.items) {
        // Descuento atómico: falla si no hay stock suficiente (evita stock negativo)
        const r = await tx.inventario.updateMany({
          where: { productoId: it.productoId, almacenId: req.almacenOrigenId, stock: { gte: it.cantidad } },
          data: { stock: { decrement: it.cantidad } },
        });
        if (r.count === 0) throw AppError.conflict(`Stock insuficiente de ${it.producto.nombre} (${it.producto.codigo})`);
        await tx.inventario.upsert({
          where: { productoId_almacenId: { productoId: it.productoId, almacenId: req.almacenSolicitanteId } },
          update: { stock: { increment: it.cantidad } },
          create: { productoId: it.productoId, almacenId: req.almacenSolicitanteId, stock: it.cantidad, stockMinimo: 0 },
        });
      }
      const codigo = await nextCode(tx, 'guiaRemision', 'GR');
      const guia = await tx.guiaRemision.create({
        data: { codigo, requerimientoId, creadoPorId: user.id, transportista, fechaTraslado },
        include: { requerimiento: { select: { codigo: true } } },
      });
      await registrarHistorial(tx, { tipo: 'GUIA', codigo, accion: `Generó la guía de ${req.codigo}`, usuarioId: user.id });
      await enviarCorreo(tx, {
        destinatario: req.creadoPor.correo, asunto: `Guía ${codigo} emitida`,
        mensaje: `Se despachó tu requerimiento ${req.codigo} con la guía ${codigo}.`,
      });
      return guia;
    });
  },
};
