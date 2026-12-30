import type { ErrorSeed } from '../types.ts';

export const processErrors: readonly ErrorSeed[] = [
  {
    code: 'ERR_CHILD_PROCESS_STDIO_MAXBUFFER',
    category: 'process',
    template: '{stream} maxBuffer length exceeded',
  },
  {
    code: 'ERR_CHILD_PROCESS_IPC_REQUIRED',
    category: 'process',
    template: "Forked processes must have an IPC channel, missing value 'ipc' in {options}",
  },
  { code: 'ERR_IPC_CHANNEL_CLOSED', category: 'process', template: 'Channel closed' },
  { code: 'ERR_IPC_DISCONNECTED', category: 'process', template: 'IPC channel is already disconnected' },
  { code: 'ERR_IPC_ONE_PIPE', category: 'process', template: 'Child process can have only one IPC pipe' },
  { code: 'ERR_WORKER_NOT_RUNNING', category: 'process', template: 'Worker instance not running' },
  {
    code: 'ERR_WORKER_OUT_OF_MEMORY',
    category: 'process',
    template: 'Worker terminated due to reaching memory limit: {limit}',
  },
  { code: 'ERR_WORKER_UNSERIALIZABLE_ERROR', category: 'process', template: 'Serializing an uncaught exception failed' },
  {
    code: 'ERR_WORKER_UNSUPPORTED_OPERATION',
    category: 'process',
    template: '{name} is not supported in workers',
  },
  {
    code: 'ERR_SCRIPT_EXECUTION_INTERRUPTED',
    category: 'process',
    template: 'Script execution was interrupted by `SIGINT`',
  },
];
