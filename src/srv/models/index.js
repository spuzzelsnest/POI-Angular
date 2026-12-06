import 'dotenv/config';

import { createRequire } from 'node:module';
import { Sequelize, DataTypes } from 'sequelize';

import defineFootages from './footages.js';
import defineMediaTypes from './mediaTypes.js';

const require = createRequire(import.meta.url);
const env = process.env.NODE_ENV || 'development';
const config = require('./db/config/database.json')[env];

if (!config) {
  throw new Error(`No database configuration for NODE_ENV="${env}"`);
}

const sequelize = config.use_env_variable
  ? new Sequelize(process.env[config.use_env_variable], config)
  : new Sequelize(config.database, config.username, config.password, config);

const db = {};
for (const define of [defineFootages, defineMediaTypes]) {
  const model = define(sequelize, DataTypes);
  db[model.name] = model;
}

for (const model of Object.values(db)) {
  model.associate?.(db);
}

db.sequelize = sequelize;
db.Sequelize = Sequelize;

export default db;
