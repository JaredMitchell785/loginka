import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma.js';
import { validate } from '../../middlewares/validate.js';
import { authenticate, authorize } from '../../middlewares/auth.js';

const router = Router();
const query = z.object({
  q: z.string().trim().max(60).optional(),
  tipo: z.enum(['ORDEN_COMPRA', 'REQUERIMIENTO', 'NOTA_ENTRADA', 'GUIA']).optional(),
});

// CU-18: solo el Administrador consulta la auditoría
router.get('/', authenticate, authorize('ADMINISTRADOR'), validate({ query }), async (req, res) => {
  const { q, tipo } = req.valid.query;
  res.json(await prisma.historialAccion.findMany({
    where: {
      usuario: { almacenId: req.user.almacenId }, // trazabilidad de su almacén
      ...(tipo && { tipo }),
      ...(q && { OR: [{ documentoCodigo: { contains: q } }, { usuario: { nombre: { contains: q } } }] }),
    },
    include: { usuario: { select: { nombre: true, rol: true } } },
    orderBy: { id: 'desc' }, take: 200,
  }));
});
router.get('/notificaciones', authenticate, authorize('ADMINISTRADOR'), async (_req, res) =>
  res.json(await prisma.notificacion.findMany({ orderBy: { id: 'desc' }, take: 50 })));
export default router;
