import { prisma } from '../../config/prisma.js';

export const notasRepository = {
  list: (almacenId) => prisma.notaEntrada.findMany({
    where: { orden: { almacenId } },
    include: { orden: { select: { codigo: true, total: true, proveedor: { select: { nombre: true } } } }, creadoPor: { select: { nombre: true } } },
    orderBy: { id: 'desc' },
  }),
};
