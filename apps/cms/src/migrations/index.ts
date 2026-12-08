import * as migration_20261207_220550_resource_cms_initial from './20261207_220550_resource_cms_initial.ts';
import * as migration_20261208_005241_resource_publication_queue from './20261208_005241_resource_publication_queue.ts';

export const migrations = [
  {
    up: migration_20261207_220550_resource_cms_initial.up,
    down: migration_20261207_220550_resource_cms_initial.down,
    name: '20261207_220550_resource_cms_initial',
  },
  {
    up: migration_20261208_005241_resource_publication_queue.up,
    down: migration_20261208_005241_resource_publication_queue.down,
    name: '20261208_005241_resource_publication_queue'
  },
];
