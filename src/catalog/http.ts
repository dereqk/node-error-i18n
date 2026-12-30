import type { ErrorSeed } from '../types.ts';

export const httpErrors: readonly ErrorSeed[] = [
  {
    code: 'ERR_HTTP_HEADERS_SENT',
    category: 'http',
    template: 'Cannot {action} headers after they are sent to the client',
  },
  { code: 'ERR_HTTP_INVALID_STATUS_CODE', category: 'http', template: 'Invalid status code: {code}' },
  {
    code: 'ERR_HTTP_INVALID_HEADER_VALUE',
    category: 'http',
    template: 'Invalid value "{value}" for header "{name}"',
  },
  {
    code: 'ERR_INVALID_HTTP_TOKEN',
    category: 'http',
    template: '{name} must be a valid HTTP token ["{token}"]',
  },
  { code: 'ERR_INVALID_CHAR', category: 'http', template: 'Invalid character in {name}' },
  { code: 'ERR_HTTP_REQUEST_TIMEOUT', category: 'http', template: 'Request timeout' },
  {
    code: 'ERR_HTTP_CONTENT_LENGTH_MISMATCH',
    category: 'http',
    template:
      "Response body's content-length of {actual} byte(s) does not match the content-length of {expected} byte(s) set in header",
  },
  {
    code: 'ERR_HTTP_SOCKET_ENCODING',
    category: 'http',
    template: 'Changing the socket encoding is not allowed per RFC7230 Section 3.',
  },
  {
    code: 'ERR_HTTP_TRAILER_INVALID',
    category: 'http',
    template: 'Trailers are invalid with this transfer encoding',
  },
  {
    code: 'ERR_HTTP_BODY_NOT_ALLOWED',
    category: 'http',
    template: 'Adding content for this request method or response status is not allowed.',
  },
  { code: 'ERR_HTTP2_HEADERS_SENT', category: 'http', template: 'Response has already been initiated.' },
  { code: 'ERR_HTTP2_INVALID_SESSION', category: 'http', template: 'The session has been destroyed' },
  { code: 'ERR_HTTP2_INVALID_STREAM', category: 'http', template: 'The stream has been destroyed' },
  { code: 'ERR_HTTP2_STREAM_ERROR', category: 'http', template: 'Stream closed with error code {code}' },
  { code: 'ERR_HTTP2_SESSION_ERROR', category: 'http', template: 'Session closed with error code {code}' },
  {
    code: 'ERR_HTTP2_GOAWAY_SESSION',
    category: 'http',
    template: 'New streams cannot be created after receiving a GOAWAY',
  },
];
