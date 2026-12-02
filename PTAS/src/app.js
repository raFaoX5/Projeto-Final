import express from 'express';
import { logger } from './middlewares/logger.js';
import usuariosRoutes from './routes/usuariosRoutes.js';
import categoriasRoutes from './routes/categoriasRoutes.js';
import resumoRoutes from './routes/resumoRoutes.js';
import contasRoutes from './routes/contasRoutes.js';
import lancamentosRoutes from './routes/lancamentosRoutes.js';

const app = express();

// CORS: permite que o front (Vite, porta 5173) chame esta API
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', process.env.FRONT_URL || 'http://localhost:5173');
  res.header('Access-Control-Allow-Headers', 'Content-Type, x-user-id');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

app.use(express.json());
app.use(logger);

app.get('/', (req, res) => {
  res.send('API de Controle Financeiro no ar');
});

app.use('/usuarios', usuariosRoutes);
app.use('/categorias', categoriasRoutes);
app.use('/resumo', resumoRoutes);
app.use('/contas', contasRoutes);
app.use('/lancamentos', lancamentosRoutes);

app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada' });
});

export default app;