import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../../middlewares/validate.js';
import { authenticate, authorize } from '../../middlewares/auth.js';
import { notasService } from './notas.service.js';

const router = Router();
router.use(authenticate, authorize('ALMACENERO', 'COORDINADOR', 'ADMINISTRADOR'));
router.get('/', async (req, res) => res.json(await notasService.list(req.user)));
router.post('/', authorize('ALMACENERO', 'COORDINADOR'),
  validate({ body: z.object({ ordenId: z.coerce.number().int().positive() }) }),
  async (req, res) => res.status(201).json(await notasService.create(req.user, req.valid.body.ordenId)));
export default router;
