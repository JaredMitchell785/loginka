import { authService } from './auth.service.js';

export const authController = {
  login: async (req, res) => {
    const { correo, password } = req.valid.body;
    res.json(await authService.login(correo, password));
  },
  me: async (req, res) => res.json(await authService.me(req.user.id)),
};
