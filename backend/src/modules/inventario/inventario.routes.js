import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma.js';
import { validate } from '../../middlewares/validate.js';
import { authenticate } from '../../middlewares/auth.js';

const router = Router();
const query = z.object({
  q: z.string().trim().max(60).optional(),
  almacenId: z.coerce.number().int().positive().optional(),
  estado: z.enum(['SUFICIENTE', 'BAJO_MINIMO']).optional(),
});

// CU-15
router.get('/', authenticate, validate({ query }), async (req, res) => {
  const { q, estado } = req.valid.query;
  const almacenFiltro = req.user.almacenId; // cada usuario ve solo el inventario de su almacén
  const filas = await prisma.inventario.findMany({
    where: {
      ...(almacenFiltro && { almacenId: almacenFiltro }),
      ...(q && { producto: { OR: [{ nombre: { contains: q } }, { codigo: { contains: q } }] } }),
    },
    include: { producto: true, almacen: { select: { id: true, nombre: true } } },
    orderBy: [{ almacenId: 'asc' }, { producto: { codigo: 'asc' } }],
  });
  const data = filas
    .map((f) => ({ ...f, estado: f.stock < f.stockMinimo ? 'BAJO_MINIMO' : 'SUFICIENTE' }))
    .filter((f) => !estado || f.estado === estado);
  res.json({ items: data, resumen: { total: data.length, bajoMinimo: data.filter((f) => f.estado === 'BAJO_MINIMO').length } });
});
export default router;
