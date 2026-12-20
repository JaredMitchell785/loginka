import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../../middlewares/validate.js';
import { authenticate, authorize } from '../../middlewares/auth.js';
import { ordenesController as c } from './ordenes.controller.js';

const router = Router();
const idParam = z.object({ id: z.coerce.number().int().positive() });
const estados = ['REGISTRADO', 'REVISADO', 'APROBADO', 'OBSERVADO', 'RECHAZADO'];
const listQuery = z.object({ estado: z.enum(estados).optional(), q: z.string().trim().max(60).optional() });
const item = z.object({
  productoId: z.coerce.number().int().positive(),
  cantidad: z.coerce.number().int('Debe ser un entero').positive('Debe ser mayor a 0').max(100000),
  precioUnitario: z.coerce.number().positive('Debe ser mayor a 0').max(1000000),
});
const ordenBody = z.object({
  proveedorId: z.coerce.number().int().positive('Selecciona un proveedor'),
  condiciones: z.string().trim().max(120).optional(),
  items: z.array(item).min(1, 'Agrega al menos un producto').max(50),
});
const accionBody = z.object({
  accion: z.enum(['REVISAR', 'OBSERVAR', 'APROBAR', 'RECHAZAR']),
  motivo: z.string().trim().max(300).optional(),
});

router.use(authenticate, authorize('ALMACENERO', 'COORDINADOR', 'ADMINISTRADOR'));
router.get('/', validate({ query: listQuery }), c.list);
router.get('/:id', validate({ params: idParam }), c.get);
router.post('/', authorize('ALMACENERO', 'COORDINADOR'), validate({ body: ordenBody }), c.create);
router.put('/:id', authorize('ALMACENERO', 'COORDINADOR'), validate({ params: idParam, body: ordenBody }), c.correct);
router.post('/:id/accion', authorize('COORDINADOR', 'ADMINISTRADOR'), validate({ params: idParam, body: accionBody }), c.act);
export default router;
