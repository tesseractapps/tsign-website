import * as migration_20261101_085720_initial from './20261101_085720_initial';
import * as migration_20261101_092800_billing_sign_in from './20261101_092800_billing_sign_in';
import * as migration_20261103_083848_legal_page_details from './20261103_083848_legal_page_details';
import * as migration_20261103_090957_client_logo_images from './20261103_090957_client_logo_images';
import * as migration_20261104_055503_email_footer_details from './20261104_055503_email_footer_details';
import * as migration_20261104_132255_salesforce_log from './20261104_132255_salesforce_log';
import * as migration_20261111_062323_billing_emails from './20261111_062323_billing_emails';
import * as migration_20261112_081121_trial_ended_email from './20261112_081121_trial_ended_email';
import * as migration_20261113_155829_footer_instagram from './20261113_155829_footer_instagram';
import * as migration_20261129_181002_pages_as_written from './20261129_181002_pages_as_written';
import * as migration_20261129_190612_blog_posts from './20261129_190612_blog_posts';

export const migrations = [
  {
    up: migration_20261101_085720_initial.up,
    down: migration_20261101_085720_initial.down,
    name: '20261101_085720_initial',
  },
  {
    up: migration_20261101_092800_billing_sign_in.up,
    down: migration_20261101_092800_billing_sign_in.down,
    name: '20261101_092800_billing_sign_in',
  },
  {
    up: migration_20261103_083848_legal_page_details.up,
    down: migration_20261103_083848_legal_page_details.down,
    name: '20261103_083848_legal_page_details',
  },
  {
    up: migration_20261103_090957_client_logo_images.up,
    down: migration_20261103_090957_client_logo_images.down,
    name: '20261103_090957_client_logo_images',
  },
  {
    up: migration_20261104_055503_email_footer_details.up,
    down: migration_20261104_055503_email_footer_details.down,
    name: '20261104_055503_email_footer_details',
  },
  {
    up: migration_20261104_132255_salesforce_log.up,
    down: migration_20261104_132255_salesforce_log.down,
    name: '20261104_132255_salesforce_log',
  },
  {
    up: migration_20261111_062323_billing_emails.up,
    down: migration_20261111_062323_billing_emails.down,
    name: '20261111_062323_billing_emails',
  },
  {
    up: migration_20261112_081121_trial_ended_email.up,
    down: migration_20261112_081121_trial_ended_email.down,
    name: '20261112_081121_trial_ended_email',
  },
  {
    up: migration_20261113_155829_footer_instagram.up,
    down: migration_20261113_155829_footer_instagram.down,
    name: '20261113_155829_footer_instagram',
  },
  {
    up: migration_20261129_181002_pages_as_written.up,
    down: migration_20261129_181002_pages_as_written.down,
    name: '20261129_181002_pages_as_written',
  },
  {
    up: migration_20261129_190612_blog_posts.up,
    down: migration_20261129_190612_blog_posts.down,
    name: '20261129_190612_blog_posts'
  },
];
