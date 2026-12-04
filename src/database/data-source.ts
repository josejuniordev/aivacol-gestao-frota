import 'dotenv/config';
import { DataSource } from 'typeorm';
import { configuration } from '../config/configuration';
import { buildTypeOrmOptions } from '../shared/infra/database/typeorm.options';

export default new DataSource(buildTypeOrmOptions(configuration().database));
