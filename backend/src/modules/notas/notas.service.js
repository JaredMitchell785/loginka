import { prisma } from '../../config/prisma.js';
import { AppError } from '../../utils/AppError.js';
import { nextCode } from '../../utils/codes.js';
import { registrarHistorial } from '../../utils/historial.js';
import { notasRepository as repo } from './notas.repository.js';

export const notasService = {
  list: (user) => repo.list(user.almacenId),
  // Ingresa al inventario lo comprado en una OC aprobada (una sola vez por orden)
  async create(user, ordenId) {
    return prisma.$transaction(async (tx) => {
      const orden = await tx.ordenCompra.findUnique({ where: { id: ordenId }, include: { items: true, nota: true } });
      if (!orden) throw AppError.notFound('Orden de compra no encontrada');
      if (orden.almacenId !== user.almacenId) throw AppError.forbidden('Solo el almacén de destino de la orden puede registrar su nota de entrada');
      if (orden.estado !== 'APROBADO') throw AppError.conflict('Solo se puede registrar nota de entrada de órdenes Aprobadas');
      if (orden.nota) throw AppError.conflict(`La orden ya tiene la nota de entrada ${orden.nota.codigo}`);
      const codigo = await nextCode(tx, 'notaEntrada', 'NE');
      for (const it of orden.items) {
        await tx.inventario.upsert({
          where: { productoId_almacenId: { productoId: it.productoId, almacenId: orden.almacenId } },
          update: { stock: { increment: it.cantidad } },
          create: { productoId: it.productoId, almacenId: orden.almacenId, stock: it.cantidad, stockMinimo: 0 },
        });
      }
      const nota = await tx.notaEntrada.create({ data: { codigo, ordenId, creadoPorId: user.id }, include: { orden: { select: { codigo: true } } } });
      await registrarHistorial(tx, { tipo: 'NOTA_ENTRADA', codigo, accion: `Registró la nota de entrada de ${orden.codigo}`, usuarioId: user.id });
      return nota;
    });
  },
};
