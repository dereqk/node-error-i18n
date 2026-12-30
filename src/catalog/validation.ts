import type { ErrorSeed } from '../types.ts';

/** Argument validation and general-purpose Node.js errors. */
export const validationErrors: readonly ErrorSeed[] = [
  {
    code: 'ERR_INVALID_ARG_TYPE',
    category: 'validation',
    template: 'The "{name}" argument must be of type {expected}. Received {received}',
    aliases: [
      'The "{name}" property must be of type {expected}. Received {received}',
      'The {name} argument must be of type {expected}. Received {received}',
    ],
  },
  {
    code: 'ERR_INVALID_ARG_VALUE',
    category: 'validation',
    template: "The argument '{name}' {reason}. Received {received}",
    aliases: ["The property '{name}' {reason}. Received {received}"],
  },
  {
    code: 'ERR_OUT_OF_RANGE',
    category: 'validation',
    template: 'The value of "{name}" is out of range. It must be {range}. Received {received}',
  },
  {
    code: 'ERR_SOCKET_BAD_PORT',
    category: 'validation',
    template: '{name} should be >= 0 and < 65536. Received {received}.',
    aliases: ['{name} should be > 0 and < 65536. Received {received}.'],
  },
  {
    code: 'ERR_MISSING_ARGS',
    category: 'validation',
    template: 'The {names} argument must be specified',
    regex: /^The (.+?) arguments? must be specified$/,
  },
  {
    code: 'ERR_INVALID_RETURN_VALUE',
    category: 'validation',
    template: 'Expected {expected} to be returned from the "{name}" function but got {received}.',
  },
  {
    code: 'ERR_INVALID_RETURN_PROPERTY_VALUE',
    category: 'validation',
    template: 'Expected {expected} to be returned for the "{property}" from the "{name}" hook but got {received}.',
  },
  { code: 'ERR_ARG_NOT_ITERABLE', category: 'validation', template: '{value} must be iterable' },
  { code: 'ERR_ASYNC_CALLBACK', category: 'validation', template: '{name} must be a function' },
  { code: 'ERR_INVALID_THIS', category: 'validation', template: 'Value of "this" must be of type {type}' },
  {
    code: 'ERR_CONSTRUCT_CALL_REQUIRED',
    category: 'validation',
    template: 'Class constructor {name} cannot be invoked without `new`',
  },
  { code: 'ERR_INVALID_IP_ADDRESS', category: 'validation', template: 'Invalid IP address: {input}' },
  { code: 'ERR_UNKNOWN_ENCODING', category: 'validation', template: 'Unknown encoding: {encoding}' },
  {
    code: 'ERR_ENCODING_NOT_SUPPORTED',
    category: 'validation',
    template: 'The "{encoding}" encoding is not supported',
  },
  {
    code: 'ERR_ENCODING_INVALID_ENCODED_DATA',
    category: 'validation',
    template: 'The encoded data was not valid for encoding {encoding}',
  },
  { code: 'ERR_INVALID_URI', category: 'validation', template: 'URI malformed' },
  { code: 'ERR_INVALID_URL', category: 'validation', template: 'Invalid URL' },
  {
    code: 'ERR_INVALID_URL_SCHEME',
    category: 'validation',
    template: 'The URL must be of scheme {scheme}',
  },
  {
    code: 'ERR_INVALID_PROTOCOL',
    category: 'network',
    template: 'Protocol "{protocol}" not supported. Expected "{expected}"',
  },
  {
    code: 'ERR_INCOMPATIBLE_OPTION_PAIR',
    category: 'validation',
    template: 'Option "{option}" cannot be used in combination with option "{other}"',
  },
  {
    code: 'ERR_BUFFER_TOO_LARGE',
    category: 'validation',
    template: 'Cannot create a Buffer larger than {limit} bytes',
  },
  {
    code: 'ERR_BUFFER_OUT_OF_BOUNDS',
    category: 'validation',
    template: '"{name}" is outside of buffer bounds',
  },
  {
    code: 'ERR_INVALID_BUFFER_SIZE',
    category: 'validation',
    template: 'Buffer size must be a multiple of {size}',
  },
  { code: 'ERR_UNKNOWN_SIGNAL', category: 'validation', template: 'Unknown signal: {signal}' },
  {
    code: 'ERR_METHOD_NOT_IMPLEMENTED',
    category: 'runtime',
    template: 'The {method} method is not implemented',
  },
  {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM',
    category: 'runtime',
    template: 'The feature {feature} is unavailable on the current platform, which is being used to run Node.js',
  },
  { code: 'ERR_INVALID_STATE', category: 'runtime', template: 'Invalid state: {reason}' },
];
