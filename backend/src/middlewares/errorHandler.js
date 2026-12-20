import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export function notFound(_req, _res, next) {
  next(AppError.notFound('Ruta no encontrada'));
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({ error: err.message, detalles: err.details });
  }
  if (err?.name === 'PrismaClientKnownRequestError') {
    if (err.code === 'P2002') return res.status(409).json({ error: 'Ya existe un registro con esos datos únicos' });
    if (err.code === 'P2025') return res.status(404).json({ error: 'Registro no encontrado' });
    if (err.code === 'P2003') return res.status(409).json({ error: 'El registro está relacionado con otros datos' });
  }
  if (err?.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSON mal formado' });
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor', ...(env.NODE_ENV === 'development' && { debug: err.message }) });
}
