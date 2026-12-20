import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../../middlewares/validate.js';
import { authenticate, authorize } from '../../middlewares/auth.js';
import { guiasService } from './guias.service.js';

const router = Router();
const body = z.object({
  requerimientoId: z.coerce.number().int().positive('Selecciona un requerimiento'),
  transportista: z.string().trim().min(3, 'Indica el transportista').max(100),
  fechaTraslado: z.coerce.date({ error: 'Fecha inválida' }),
});
router.use(authenticate, authorize('ALMACENERO', 'COORDINADOR', 'ADMINISTRADOR'));
router.get('/', async (req, res) => res.json(await guiasService.list(req.user)));
router.post('/', authorize('ALMACENERO', 'COORDINADOR'), validate({ body }),
  async (req, res) => res.status(201).json(await guiasService.create(req.user, req.valid.body)));
export default router;
