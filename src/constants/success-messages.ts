export const SUCCESS_MESSAGES = {
  // Auth
  USER_REGISTERED: 'Usuario registrado exitosamente',
  LOGIN_SUCCESSFUL: 'Inicio de sesión exitoso',
  PASSWORD_RESET: 'Contraseña restablecida exitosamente',

  // Pokémon
  POKEMON_CREATED: 'Pokémon creado exitosamente',
  POKEMON_UPDATED: 'Pokémon actualizado exitosamente',
  POKEMON_DELETED: 'Pokémon eliminado exitosamente',
} as const;

export type SuccessMessageKey = keyof typeof SUCCESS_MESSAGES;
