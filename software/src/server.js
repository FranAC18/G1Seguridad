'use strict';

const config = require('./config/env');
const app = require('./app');

const server = app.listen(config.port, config.host, () => {
  console.log(
    `[SGA v0.1] Servidor escuchando en http://${config.host}:${config.port} (NODE_ENV=${config.nodeEnv})`
  );
});

process.on('SIGINT', () => {
  server.close(() => process.exit(0));
});
