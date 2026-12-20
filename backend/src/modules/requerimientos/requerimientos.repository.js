import { prisma } from '../../config/prisma.js';

const include = {
  solicitante: { select: { id: true, nombre: true } },
  origen: { select: { id: true, nombre: true } },
  creadoPor: { select: { id: true, nombre: true, correo: true, rol: true } },
  guia: { select: { codigo: true } },
  items: { include: { producto: { select: { id: true, codigo: true, nombre: true, unidad: true } } }, orderBy: { id: 'asc' } },
};

export const requerimientosRepository = {
  list: ({ estado, q, almacenId }, db = prisma) =>
    db.requerimiento.findMany({
      where: {
        ...(estado && { estado }),
        OR: [{ almacenSolicitanteId: almacenId }, { almacenOrigenId: almacenId }],
        ...(q && { codigo: { contains: q } }),
      },
      include, orderBy: { id: 'desc' },
    }),
  findById: (id, db = prisma) => db.requerimiento.findUnique({ where: { id }, include }),
  create: (data, db = prisma) => db.requerimiento.create({ data, include }),
  replaceItems: async (id, items, data, db = prisma) => {
    await db.requerimientoItem.deleteMany({ where: { requerimientoId: id } });
    return db.requerimiento.update({ where: { id }, data: { ...data, items: { create: items } }, include });
  },
  updateEstado: (id, estado, observacion, db = prisma) =>
    db.requerimiento.update({ where: { id }, data: { estado, observacion: observacion ?? null }, include }),
  findPrincipal: (db = prisma) => db.almacen.findFirst({ where: { esPrincipal: true } }),
};
