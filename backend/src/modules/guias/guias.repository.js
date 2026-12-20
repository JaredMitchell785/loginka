import { prisma } from '../../config/prisma.js';

export const guiasRepository = {
  list: (almacenId) => prisma.guiaRemision.findMany({
    where: { requerimiento: { OR: [{ almacenSolicitanteId: almacenId }, { almacenOrigenId: almacenId }] } },
    include: {
      requerimiento: { select: { codigo: true, solicitante: { select: { nombre: true } }, origen: { select: { nombre: true } } } },
      creadoPor: { select: { nombre: true } },
    },
    orderBy: { id: 'desc' },
  }),
};
