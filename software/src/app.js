'use strict';

const path = require('path');
const express = require('express');
const morgan = require('morgan');
const { query } = require('./config/db');

const authRoutes = require('./routes/auth.routes');
const totpRoutes = require('./routes/totp.routes');
const materiasRoutes = require('./routes/materias.routes');
const notasRoutes = require('./routes/notas.routes');
const matriculasRoutes = require('./routes/matriculas.routes');
const usuariosRoutes = require('./routes/usuarios.routes');
const auditoriaRoutes = require('./routes/auditoria.routes');

const app = express();

app.use(express.json({ limit: '100kb' }));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Endpoint de salud y verificacion de base de datos
app.get('/api/health', async (_req, res) => {
  try {
    await query('SELECT 1');
    return res.status(200).json({
      estado: 'ok',
      servicio: 'sga-iam-laboratorio',
      version: '0.1.0',
      bd: 'conectada',
    });
  } catch (err) {
    return res.status(503).json({
      estado: 'error',
      bd: 'desconectada',
      detalle: err.message,
    });
  }
});

// Rutas REST del SGA
app.use('/api/auth', authRoutes);
app.use('/api/auth/totp', totpRoutes);
app.use('/api/materias', materiasRoutes);
app.use('/api/notas', notasRoutes);
app.use('/api/matriculas', matriculasRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/auditoria', auditoriaRoutes);

// Frontend SPA minimo (sin paso de compilacion, 100% offline)
app.use(express.static(path.resolve(__dirname, '../public')));

// 404 para rutas API inexistentes
app.use('/api', (_req, res) => {
  return res.status(404).json({ error: 'Endpoint no encontrado' });
});

// Manejador central de errores
app.use((err, _req, res, _next) => {
  console.error('[API ERROR]', err);
  return res.status(500).json({ error: 'Error interno del servidor' });
});

module.exports = app;
