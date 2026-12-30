import type { ErrorSeed } from '../types.ts';

/**
 * Operating system / libuv errors.
 *
 * They are matched in `replace` mode: the English description (including its
 * `CODE:` prefix when present) is replaced by the localized description while the
 * syscall, path, address or port that follows is preserved untouched.
 *
 * Example: `ENOENT: no such file or directory, open '/etc/foo'`
 *       -> `ENOENT: no existe el archivo o el directorio, open '/etc/foo'`
 */
export const systemErrors: readonly ErrorSeed[] = [
  // --- Filesystem / POSIX -------------------------------------------------
  {
    code: 'EACCES',
    category: 'filesystem',
    mode: 'replace',
    template: 'EACCES: permission denied',
    aliases: ['bind EACCES', 'listen EACCES'],
  },
  { code: 'ENOENT', category: 'filesystem', mode: 'replace', template: 'ENOENT: no such file or directory' },
  { code: 'EEXIST', category: 'filesystem', mode: 'replace', template: 'EEXIST: file already exists' },
  { code: 'EISDIR', category: 'filesystem', mode: 'replace', template: 'EISDIR: illegal operation on a directory' },
  { code: 'ENOTDIR', category: 'filesystem', mode: 'replace', template: 'ENOTDIR: not a directory' },
  { code: 'ENOTEMPTY', category: 'filesystem', mode: 'replace', template: 'ENOTEMPTY: directory not empty' },
  { code: 'EPERM', category: 'filesystem', mode: 'replace', template: 'EPERM: operation not permitted' },
  { code: 'EBUSY', category: 'filesystem', mode: 'replace', template: 'EBUSY: resource busy or locked' },
  { code: 'EROFS', category: 'filesystem', mode: 'replace', template: 'EROFS: read-only file system' },
  { code: 'ENOSPC', category: 'filesystem', mode: 'replace', template: 'ENOSPC: no space left on device' },
  { code: 'EMFILE', category: 'filesystem', mode: 'replace', template: 'EMFILE: too many open files' },
  { code: 'ENFILE', category: 'filesystem', mode: 'replace', template: 'ENFILE: file table overflow' },
  { code: 'ENAMETOOLONG', category: 'filesystem', mode: 'replace', template: 'ENAMETOOLONG: name too long' },
  { code: 'ELOOP', category: 'filesystem', mode: 'replace', template: 'ELOOP: too many symbolic links encountered' },
  { code: 'EIO', category: 'filesystem', mode: 'replace', template: 'EIO: i/o error' },
  { code: 'EBADF', category: 'filesystem', mode: 'replace', template: 'EBADF: bad file descriptor' },
  { code: 'EINVAL', category: 'filesystem', mode: 'replace', template: 'EINVAL: invalid argument' },
  { code: 'EFBIG', category: 'filesystem', mode: 'replace', template: 'EFBIG: file too large' },
  { code: 'ENOMEM', category: 'filesystem', mode: 'replace', template: 'ENOMEM: not enough memory' },
  { code: 'EXDEV', category: 'filesystem', mode: 'replace', template: 'EXDEV: cross-device link not permitted' },
  { code: 'EAGAIN', category: 'filesystem', mode: 'replace', template: 'EAGAIN: resource temporarily unavailable' },
  { code: 'EINTR', category: 'filesystem', mode: 'replace', template: 'EINTR: interrupted system call' },
  {
    code: 'EPIPE',
    category: 'filesystem',
    mode: 'replace',
    template: 'EPIPE: broken pipe',
    aliases: ['write EPIPE'],
  },
  { code: 'ENOEXEC', category: 'filesystem', mode: 'replace', template: 'ENOEXEC: exec format error' },
  { code: 'ESPIPE', category: 'filesystem', mode: 'replace', template: 'ESPIPE: invalid seek' },
  { code: 'ENODEV', category: 'filesystem', mode: 'replace', template: 'ENODEV: no such device' },
  { code: 'ENXIO', category: 'filesystem', mode: 'replace', template: 'ENXIO: no such device or address' },
  { code: 'EFAULT', category: 'filesystem', mode: 'replace', template: 'EFAULT: bad address' },
  { code: 'EMLINK', category: 'filesystem', mode: 'replace', template: 'EMLINK: too many links' },
  { code: 'E2BIG', category: 'filesystem', mode: 'replace', template: 'E2BIG: argument list too long' },
  { code: 'EOVERFLOW', category: 'filesystem', mode: 'replace', template: 'EOVERFLOW: value too large for defined data type' },
  { code: 'ENOSYS', category: 'filesystem', mode: 'replace', template: 'ENOSYS: function not implemented' },
  { code: 'ENOTSOCK', category: 'filesystem', mode: 'replace', template: 'ENOTSOCK: socket operation on non-socket' },

  // --- Network / DNS ------------------------------------------------------
  {
    code: 'ECONNREFUSED',
    category: 'network',
    mode: 'replace',
    template: 'connect ECONNREFUSED',
    aliases: ['ECONNREFUSED: connection refused'],
  },
  {
    code: 'ECONNRESET',
    category: 'network',
    mode: 'replace',
    template: 'read ECONNRESET',
    aliases: ['write ECONNRESET', 'socket hang up', 'ECONNRESET: connection reset by peer'],
  },
  {
    code: 'ECONNABORTED',
    category: 'network',
    mode: 'replace',
    template: 'ECONNABORTED: software caused connection abort',
    aliases: ['read ECONNABORTED'],
  },
  {
    code: 'ETIMEDOUT',
    category: 'network',
    mode: 'replace',
    template: 'connect ETIMEDOUT',
    aliases: ['ETIMEDOUT: connection timed out'],
  },
  {
    code: 'EHOSTUNREACH',
    category: 'network',
    mode: 'replace',
    template: 'connect EHOSTUNREACH',
    aliases: ['EHOSTUNREACH: no route to host'],
  },
  {
    code: 'ENETUNREACH',
    category: 'network',
    mode: 'replace',
    template: 'connect ENETUNREACH',
    aliases: ['ENETUNREACH: network is unreachable'],
  },
  {
    code: 'ENETDOWN',
    category: 'network',
    mode: 'replace',
    template: 'connect ENETDOWN',
    aliases: ['ENETDOWN: network is down'],
  },
  {
    code: 'EADDRINUSE',
    category: 'network',
    mode: 'replace',
    template: 'EADDRINUSE: address already in use',
    aliases: ['listen EADDRINUSE', 'bind EADDRINUSE'],
  },
  {
    code: 'EADDRNOTAVAIL',
    category: 'network',
    mode: 'replace',
    template: 'EADDRNOTAVAIL: address not available',
    aliases: ['EADDRNOTAVAIL', 'bind EADDRNOTAVAIL', 'connect EADDRNOTAVAIL'],
  },
  {
    code: 'ENOBUFS',
    category: 'network',
    mode: 'replace',
    template: 'ENOBUFS: no buffer space available',
    // Also matches messages such as "spawnSync /usr/bin/node ENOBUFS".
    regex: /ENOBUFS/,
  },
  { code: 'ENOTFOUND', category: 'network', mode: 'replace', template: 'getaddrinfo ENOTFOUND' },
  { code: 'EAI_AGAIN', category: 'network', mode: 'replace', template: 'getaddrinfo EAI_AGAIN' },
  { code: 'EAI_FAIL', category: 'network', mode: 'replace', template: 'getaddrinfo EAI_FAIL' },
  {
    code: 'EISCONN',
    category: 'network',
    mode: 'replace',
    template: 'EISCONN: socket is already connected',
    aliases: ['connect EISCONN'],
  },
  {
    code: 'ENOTCONN',
    category: 'network',
    mode: 'replace',
    template: 'ENOTCONN: socket is not connected',
    aliases: ['read ENOTCONN', 'write ENOTCONN'],
  },

  // --- TLS (OpenSSL) phrases ---------------------------------------------
  { code: 'DEPTH_ZERO_SELF_SIGNED_CERT', category: 'network', mode: 'replace', template: 'self-signed certificate' },
  {
    code: 'SELF_SIGNED_CERT_IN_CHAIN',
    category: 'network',
    mode: 'replace',
    template: 'self-signed certificate in certificate chain',
  },
  {
    code: 'UNABLE_TO_VERIFY_LEAF_SIGNATURE',
    category: 'network',
    mode: 'replace',
    template: 'unable to verify the first certificate',
  },
  { code: 'CERT_HAS_EXPIRED', category: 'network', mode: 'replace', template: 'certificate has expired' },
];
