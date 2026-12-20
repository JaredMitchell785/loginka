import { requerimientosService as s } from './requerimientos.service.js';

export const requerimientosController = {
  list: async (req, res) => res.json(await s.list(req.user, req.valid.query)),
  get: async (req, res) => res.json(await s.getConPermisos(req.user, req.valid.params.id)),
  create: async (req, res) => res.status(201).json(await s.create(req.user, req.valid.body)),
  correct: async (req, res) => res.json(await s.correct(req.user, req.valid.params.id, req.valid.body)),
  act: async (req, res) => res.json(await s.act(req.user, req.valid.params.id, req.valid.body)),
};
