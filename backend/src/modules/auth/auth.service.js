import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/AppError.js';
import { authRepository } from './auth.repository.js';

// Hash falso para igualar tiempos cuando el correo no existe (evita enumeración de usuarios)
const DUMMY_HASH = bcrypt.hashSync('no-existe', 12);

export const authService = {
  async login(correo, password) {
    const user = await authRepository.findByEmail(correo.toLowerCase());
    const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !ok) throw AppError.unauthorized('Correo o contraseña incorrectos');
    if (!user.activo) throw AppError.forbidden('Tu usuario está inactivo. Contacta al administrador');
    const token = jwt.sign({ rol: user.rol }, env.JWT_SECRET, {
      subject: String(user.id), expiresIn: env.JWT_EXPIRES_IN, algorithm: 'HS256',
    });
    return { token, usuario: { id: user.id, nombre: user.nombre, correo: user.correo, rol: user.rol, almacen: user.almacen } };
  },
  me: (id) => authRepository.findById(id),
};
