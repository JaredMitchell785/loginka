import { prisma } from '../../config/prisma.js';

const select = { id: true, nombre: true, correo: true, rol: true, activo: true, almacenId: true, almacen: { select: { id: true, nombre: true } } };

export const usuariosRepository = {
  list: (almacenId) => prisma.usuario.findMany({ where: { almacenId }, select, orderBy: { id: 'asc' } }),
  findById: (id) => prisma.usuario.findUnique({ where: { id }, select }),
  create: (data) => prisma.usuario.create({ data, select }),
  // ¿Existe un coordinador activo del almacén distinto a excluirId?
  hayOtroCoordinadorActivo: async (excluirId, almacenId, db = prisma) =>
    (await db.usuario.count({ where: { rol: 'COORDINADOR', activo: true, almacenId, id: { not: excluirId } } })) > 0,
  update: (id, data) => prisma.usuario.update({ where: { id }, data, select }),
};
