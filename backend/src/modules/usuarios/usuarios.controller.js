import { usuariosService } from './usuarios.service.js';

export const usuariosController = {
  list: async (req, res) => res.json(await usuariosService.list(req.user)),
  create: async (req, res) => res.status(201).json(await usuariosService.create(req.user, req.valid.body)),
  update: async (req, res) =>
    res.json(await usuariosService.update(req.user, req.valid.params.id, req.valid.body)),
};
