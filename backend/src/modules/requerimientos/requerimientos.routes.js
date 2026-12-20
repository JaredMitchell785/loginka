import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../../middlewares/validate.js';
import { authenticate, authorize } from '../../middlewares/auth.js';
import { requerimientosController as c } from './requerimientos.controller.js';

const router = Router();
const idParam = z.object({ id: z.coerce.number().int().positive() });
const estados = ['REGISTRADO', 'REVISADO', 'APROBADO', 'OBSERVADO', 'RECHAZADO'];
const listQuery = z.object({ estado: z.enum(estados).optional(), q: z.string().trim().max(60).optional() });
const item = z.object({
  productoId: z.coerce.number().int().positive(),
  cantidad: z.coerce.number().int('Debe ser un entero').positive('Debe ser mayor a 0').max(100000),
});
const reqBody = z.object({
  almacenOrigenId: z.coerce.number({ error: 'Selecciona el almacén que atiende' }).int().positive('Selecciona el almacén que atiende'),
  prioridad: z.enum(['BAJA', 'MEDIA', 'ALTA']).default('MEDIA'),
  motivo: z.string().trim().min(5, 'Indica el motivo (mínimo 5 caracteres)').max(300),
  items: z.array(item).min(1, 'Agrega al menos un producto').max(50),
});
const accionBody = z.object({
  accion: z.enum(['REVISAR', 'OBSERVAR', 'APROBAR', 'RECHAZAR']),
  motivo: z.string().trim().max(300).optional(),
});

router.use(authenticate);
router.get('/', validate({ query: listQuery }), c.list);
router.get('/:id', validate({ params: idParam }), c.get);
router.post('/', authorize('ALMACENERO', 'COORDINADOR'), validate({ body: reqBody }), c.create);
router.put('/:id', authorize('ALMACENERO', 'COORDINADOR'), validate({ params: idParam, body: reqBody }), c.correct);
router.post('/:id/accion', authorize('COORDINADOR', 'ADMINISTRADOR'), validate({ params: idParam, body: accionBody }), c.act);
export default router;
