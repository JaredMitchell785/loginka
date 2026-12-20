import { prisma } from '../../config/prisma.js';

export const authRepository = {
  findByEmail: (correo) =>
    prisma.usuario.findUnique({ where: { correo }, include: { almacen: { select: { id: true, nombre: true } } } }),
  findById: (id) =>
    prisma.usuario.findUnique({
      where: { id },
      select: { id: true, nombre: true, correo: true, rol: true, almacen: { select: { id: true, nombre: true } } },
    }),
};
