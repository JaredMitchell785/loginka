import { Router } from 'express';
import { z } from 'zod';
import { rateLimit } from 'express-rate-limit';
import { validate } from '../../middlewares/validate.js';
import { authenticate } from '../../middlewares/auth.js';
import { authController } from './auth.controller.js';

const router = Router();
// Protección contra fuerza bruta en el login
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Demasiados intentos. Intenta de nuevo en unos minutos' },
});
const loginSchema = z.object({
  correo: z.email('Correo inválido').trim().max(120),
  password: z.string().min(1, 'Ingresa tu contraseña').max(100),
});

router.post('/login', loginLimiter, validate({ body: loginSchema }), authController.login);
router.get('/me', authenticate, authController.me);
export default router;
