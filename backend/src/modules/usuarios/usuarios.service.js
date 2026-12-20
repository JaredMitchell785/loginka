import bcrypt from 'bcryptjs';
import { AppError } from '../../utils/AppError.js';
import { usuariosRepository as repo } from './usuarios.repository.js';

const hash = (p) => bcrypt.hash(p, 12);

export const usuariosService = {
  list: (actor) => repo.list(actor.almacenId),
  async create(actor, data) {
    // El administrador solo gestiona usuarios de su almacén
    if (data.almacenId !== actor.almacenId) throw AppError.forbidden('Solo puedes crear usuarios de tu propio almacén');
    const { password, ...rest } = data;
    return repo.create({ ...rest, correo: rest.correo.toLowerCase(), passwordHash: await hash(password) });
  },
  async update(actor, id, data) {
    const actual = await repo.findById(id);
    if (!actual) throw AppError.notFound('Usuario no encontrado');
    if (actual.almacenId !== actor.almacenId) throw AppError.forbidden('Ese usuario pertenece a otro almacén');
    if (data.almacenId !== undefined && data.almacenId !== actor.almacenId) throw AppError.forbidden('No puedes asignar usuarios a otro almacén');
    if (id === actor.id && (data.activo === false || (data.rol && data.rol !== actual.rol))) {
      throw AppError.conflict('No puedes desactivarte ni cambiar tu propio rol');
    }
    const { password, ...rest } = data;
    if (rest.correo) rest.correo = rest.correo.toLowerCase();
    return repo.update(id, { ...rest, ...(password && { passwordHash: await hash(password) }) });
  },
};
