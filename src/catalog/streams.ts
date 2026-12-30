import type { ErrorSeed } from '../types.ts';

export const streamErrors: readonly ErrorSeed[] = [
  { code: 'ERR_STREAM_WRITE_AFTER_END', category: 'stream', template: 'write after end' },
  { code: 'ERR_STREAM_PUSH_AFTER_EOF', category: 'stream', template: 'stream.push() after EOF' },
  {
    code: 'ERR_STREAM_UNSHIFT_AFTER_END_EVENT',
    category: 'stream',
    template: 'stream.unshift() after end event',
  },
  { code: 'ERR_STREAM_NULL_VALUES', category: 'stream', template: 'May not write null values to stream' },
  {
    code: 'ERR_STREAM_DESTROYED',
    category: 'stream',
    template: 'Cannot call {method} after a stream was destroyed',
  },
  {
    code: 'ERR_STREAM_ALREADY_FINISHED',
    category: 'stream',
    template: 'Cannot call {method} after a stream was finished',
  },
  { code: 'ERR_STREAM_PREMATURE_CLOSE', category: 'stream', template: 'Premature close' },
  { code: 'ERR_STREAM_CANNOT_PIPE', category: 'stream', template: 'Cannot pipe, not readable' },
  {
    code: 'ERR_STREAM_UNABLE_TO_PIPE',
    category: 'stream',
    template: 'Cannot pipe to a closed or destroyed stream',
  },
  { code: 'ERR_MULTIPLE_CALLBACK', category: 'stream', template: 'Callback called multiple times' },
  {
    code: 'ERR_TRAILING_JUNK_AFTER_STREAM_END',
    category: 'stream',
    template: 'Trailing junk found after the end of the compressed stream',
  },
];
