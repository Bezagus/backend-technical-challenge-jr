export const ERROR_MESSAGES = {
  // Auth
  INVALID_CREDENTIALS: 'Credenciales inválidas',
  INCORRECT_PASSWORD: 'Contraseña incorrecta',
  USER_NOT_FOUND: 'Usuario no encontrado',
  USER_ALREADY_EXISTS: 'El usuario ya existe',
  UNAUTHORIZED: 'No autorizado',
  TOKEN_EXPIRED: 'El token ha expirado',
  INVALID_TOKEN: 'Token inválido',

  // Pokémon
  POKEMON_NOT_FOUND: 'Pokémon no encontrado',
  POKEMON_ALREADY_EXISTS: 'Pokémon ya existe',

  // General
  INTERNAL_SERVER_ERROR: 'Error interno del servidor',
  BAD_REQUEST: 'Solicitud inválida',
  NOT_FOUND: 'Recurso no encontrado',
  FORBIDDEN: 'Acceso denegado',
  CONFLICT: 'Conflicto con el estado actual del recurso',
  VALIDATION_ERROR: 'Error de validación',
} as const;

export type ErrorMessageKey = keyof typeof ERROR_MESSAGES;
