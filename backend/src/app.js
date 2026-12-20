import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middlewares/errorHandler.js';
import authRoutes from './modules/auth/auth.routes.js';
import usuariosRoutes from './modules/usuarios/usuarios.routes.js';
import catalogosRoutes from './modules/catalogos/catalogos.routes.js';
import ordenesRoutes from './modules/ordenes/ordenes.routes.js';
import requerimientosRoutes from './modules/requerimientos/requerimientos.routes.js';
import notasRoutes from './modules/notas/notas.routes.js';
import guiasRoutes from './modules/guias/guias.routes.js';
import inventarioRoutes from './modules/inventario/inventario.routes.js';
import historialRoutes from './modules/historial/historial.routes.js';

export const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN.split(','), credentials: true }));
app.use(express.json({ limit: '100kb' }));
if (env.NODE_ENV !== 'test') app.use(morgan('dev'));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/catalogos', catalogosRoutes);
app.use('/api/ordenes', ordenesRoutes);
app.use('/api/requerimientos', requerimientosRoutes);
app.use('/api/notas-entrada', notasRoutes);
app.use('/api/guias', guiasRoutes);
app.use('/api/inventario', inventarioRoutes);
app.use('/api/historial', historialRoutes);

app.use(notFound);
app.use(errorHandler);
