import { AppError } from '../utils/AppError.js';

// Valida body / query / params con Zod. Deja los datos limpios en req.valid
export const validate = (schemas) => (req, _res, next) => {
  req.valid = {};
  for (const key of ['body', 'query', 'params']) {
    if (!schemas[key]) continue;
    const r = schemas[key].safeParse(req[key]);
    if (!r.success) {
      throw AppError.badRequest('Datos inválidos', r.error.issues.map((i) => ({
        campo: i.path.join('.'), mensaje: i.message,
      })));
    }
    req.valid[key] = r.data;
  }
  next();
};
