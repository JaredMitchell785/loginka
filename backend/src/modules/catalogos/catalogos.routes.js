import { Router } from 'express';
import { prisma } from '../../config/prisma.js';
import { authenticate } from '../../middlewares/auth.js';

const router = Router();
router.use(authenticate);
router.get('/', async (_req, res) => {
  const [almacenes, proveedores, productos] = await Promise.all([
    prisma.almacen.findMany({ where: { activo: true }, orderBy: { id: 'asc' } }),
    prisma.proveedor.findMany({ where: { activo: true }, orderBy: { nombre: 'asc' } }),
    prisma.producto.findMany({ where: { activo: true }, orderBy: { codigo: 'asc' } }),
  ]);
  res.json({ almacenes, proveedores, productos });
});
export default router;
