import * as migration_20261101_085720_initial from './20261101_085720_initial';
import * as migration_20261101_092800_billing_sign_in from './20261101_092800_billing_sign_in';

export const migrations = [
  {
    up: migration_20261101_085720_initial.up,
    down: migration_20261101_085720_initial.down,
    name: '20261101_085720_initial',
  },
  {
    up: migration_20261101_092800_billing_sign_in.up,
    down: migration_20261101_092800_billing_sign_in.down,
    name: '20261101_092800_billing_sign_in'
  },
];
