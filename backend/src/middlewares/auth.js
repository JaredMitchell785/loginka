import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/AppError.js';

// Protección de rutas: verifica JWT y que el usuario siga activo
export async function authenticate(req, _res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) throw AppError.unauthorized('Falta el token de acceso');
  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw AppError.unauthorized('Sesión inválida o expirada');
  }
  const user = await prisma.usuario.findUnique({
    where: { id: Number(payload.sub) },
    select: { id: true, nombre: true, correo: true, rol: true, activo: true, almacenId: true },
  });
  if (!user || !user.activo) throw AppError.unauthorized('Usuario inactivo o inexistente');
  req.user = user;
  next();
}

// RN-10: cada rol solo accede a sus funciones
export const authorize = (...roles) => (req, _res, next) => {
  if (!roles.includes(req.user.rol)) throw AppError.forbidden();
  next();
};
