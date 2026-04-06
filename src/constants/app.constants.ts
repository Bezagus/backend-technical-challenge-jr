export const APP_CONSTANTS = {
  // Password hashing
  BCRYPT_SALT_ROUNDS: 10,

  // Cache
  CACHE_KEYS: {
    POKEMONS_LIST: 'pokemons_list',
  },
  CACHE_TTL: {
    POKEMONS: 5 * 60, // 5 minutes in seconds
  },

  // JWT
  JWT_EXPIRATION: '24h',

  // Response metadata sources
  CACHE_SOURCES: {
    CACHE: 'cache',
    DATABASE: 'database',
  },
} as const;
