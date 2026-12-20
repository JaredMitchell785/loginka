import { prisma } from '../../config/prisma.js';

const include = {
  proveedor: { select: { id: true, nombre: true, ruc: true } },
  almacen: { select: { id: true, nombre: true } },
  creadoPor: { select: { id: true, nombre: true, rol: true } },
  nota: { select: { codigo: true } },
  items: { include: { producto: { select: { id: true, codigo: true, nombre: true, unidad: true } } }, orderBy: { id: 'asc' } },
};

export const ordenesRepository = {
  list: ({ estado, q, almacenId }, db = prisma) =>
    db.ordenCompra.findMany({
      where: {
        almacenId,
        ...(estado && { estado }),
        ...(q && { OR: [{ codigo: { contains: q } }, { proveedor: { nombre: { contains: q } } }] }),
      },
      include, orderBy: { id: 'desc' },
    }),
  findById: (id, db = prisma) => db.ordenCompra.findUnique({ where: { id }, include }),
  create: (data, db = prisma) => db.ordenCompra.create({ data, include }),
  replaceItems: async (id, items, data, db = prisma) => {
    await db.ordenCompraItem.deleteMany({ where: { ordenId: id } });
    return db.ordenCompra.update({ where: { id }, data: { ...data, items: { create: items } }, include });
  },
  updateEstado: (id, estado, observacion, db = prisma) =>
    db.ordenCompra.update({ where: { id }, data: { estado, observacion: observacion ?? null }, include }),
};
