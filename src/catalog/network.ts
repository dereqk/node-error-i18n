import type { ErrorSeed } from '../types.ts';

/** Socket, server and TLS errors (the errno-style ones live in system.ts). */
export const networkErrors: readonly ErrorSeed[] = [
  {
    code: 'ERR_SOCKET_BAD_TYPE',
    category: 'network',
    template: 'Bad socket type specified. Valid types are: udp4, udp6',
  },
  { code: 'ERR_SOCKET_ALREADY_BOUND', category: 'network', template: 'Socket is already bound' },
  { code: 'ERR_SOCKET_CLOSED', category: 'network', template: 'Socket is closed' },
  {
    code: 'ERR_SOCKET_CLOSED_BEFORE_CONNECTION',
    category: 'network',
    template: 'Socket closed before the connection was established',
  },
  { code: 'ERR_SOCKET_DGRAM_IS_CONNECTED', category: 'network', template: 'Already connected' },
  { code: 'ERR_SOCKET_DGRAM_NOT_CONNECTED', category: 'network', template: 'Not connected' },
  { code: 'ERR_SOCKET_DGRAM_NOT_RUNNING', category: 'network', template: 'Not running' },
  {
    code: 'ERR_SERVER_ALREADY_LISTEN',
    category: 'network',
    template: 'Listen method has been called more than once without closing.',
  },
  { code: 'ERR_SERVER_NOT_RUNNING', category: 'network', template: 'Server is not running.' },
  {
    code: 'ERR_TLS_CERT_ALTNAME_INVALID',
    category: 'network',
    template: "Hostname/IP does not match certificate's altnames: {reason}",
  },
  { code: 'ERR_TLS_HANDSHAKE_TIMEOUT', category: 'network', template: 'TLS handshake timeout' },
  { code: 'ERR_TLS_SESSION_ATTACK', category: 'network', template: 'TLS session renegotiation attack detected' },
  {
    code: 'ERR_TLS_CERT_ALTNAME_FORMAT',
    category: 'network',
    template: 'Invalid subject alternative name string',
  },
];
