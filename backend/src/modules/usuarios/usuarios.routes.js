import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../../middlewares/validate.js';
import { authenticate, authorize } from '../../middlewares/auth.js';
import { usuariosController as c } from './usuarios.controller.js';

const router = Router();
const rol = z.enum(['ALMACENERO', 'COORDINADOR', 'ADMINISTRADOR']);
// Política de contraseñas: mínimo 8, con letras y números
const password = z.string().min(8, 'Mínimo 8 caracteres').max(100)
  .regex(/[A-Za-z]/, 'Debe incluir letras').regex(/\d/, 'Debe incluir números');
const base = {
  nombre: z.string().trim().min(3, 'Nombre muy corto').max(100),
  correo: z.email('Correo inválido').trim().max(120),
  rol,
  almacenId: z.coerce.number().int().positive(),
  activo: z.boolean(),
};
const createSchema = z.object({ ...base, password, activo: base.activo.default(true) });
const updateSchema = z.object({ ...base, password }).partial().refine((d) => Object.keys(d).length > 0, 'Sin cambios');
const idParam = z.object({ id: z.coerce.number().int().positive() });

router.use(authenticate, authorize('ADMINISTRADOR'));
router.get('/', c.list);
router.post('/', validate({ body: createSchema }), c.create);
router.patch('/:id', validate({ params: idParam, body: updateSchema }), c.update);
export default router;
