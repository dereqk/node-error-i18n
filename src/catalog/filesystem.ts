import type { ErrorSeed } from '../types.ts';

/** Filesystem-related Node.js errors that are not plain errno errors. */
export const filesystemErrors: readonly ErrorSeed[] = [
  { code: 'ERR_FS_EISDIR', category: 'filesystem', template: 'Path is a directory' },
  {
    code: 'ERR_FS_FILE_TOO_LARGE',
    category: 'filesystem',
    template: 'File size ({size}) is greater than 2 GiB',
  },
  { code: 'ERR_DIR_CLOSED', category: 'filesystem', template: 'Directory handle was closed' },
  {
    code: 'ERR_DIR_CONCURRENT_OPERATION',
    category: 'filesystem',
    template: 'Cannot do synchronous work on directory handle with concurrent asynchronous operations',
  },
  {
    code: 'ERR_INVALID_FILE_URL_HOST',
    category: 'filesystem',
    template: 'File URL host must be "localhost" or empty on {platform}',
  },
  {
    code: 'ERR_UNHANDLED_ERROR',
    category: 'other',
    mode: 'replace',
    template: 'Unhandled error.',
  },
];
