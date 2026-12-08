import * as migration_20261207_220550_resource_cms_initial from './20261207_220550_resource_cms_initial';
import * as migration_20261208_005241_resource_publication_queue from './20261208_005241_resource_publication_queue';
import * as migration_20261208_063725_cms_editor_roles from './20261208_063725_cms_editor_roles';

export const migrations = [
  {
    up: migration_20261207_220550_resource_cms_initial.up,
    down: migration_20261207_220550_resource_cms_initial.down,
    name: '20261207_220550_resource_cms_initial',
  },
  {
    up: migration_20261208_005241_resource_publication_queue.up,
    down: migration_20261208_005241_resource_publication_queue.down,
    name: '20261208_005241_resource_publication_queue',
  },
  {
    up: migration_20261208_063725_cms_editor_roles.up,
    down: migration_20261208_063725_cms_editor_roles.down,
    name: '20261208_063725_cms_editor_roles'
  },
];
