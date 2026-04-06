# 🏗️ ARQUITECTURA DEL PROYECTO - Guía para Principiantes

**Objetivo de este documento:** Que un novato entienda:
- ✅ Por qué existe cada carpeta
- ✅ Por qué cada archivo está en su lugar
- ✅ Cómo crear una nueva feature paso a paso
- ✅ Qué responsabilidad tiene cada clase

---

## 📚 PARTE 1: CONCEPTOS FUNDAMENTALES

### Concepto 1: Responsabilidad Única

Una clase debe hacer **UNA cosa** y hacerla bien.

**Analogía:** Un restaurante tiene departamentos:
- 🍳 Cocina: prepara comida (no atiende mesas)
- 🚴 Delivery: entrega comida (no cocina)
- 📱 Recepción: toma pedidos (no cocina)

Si una persona intenta hacer TODO, todo sale mal.

```typescript
// ❌ MALO: Una clase hace todo
class MegaService {
  loginUser() { /* ... */ }
  saveToDatabase() { /* ... */ }
  formatError() { /* ... */ }
  sendEmail() { /* ... */ }
  cacheData() { /* ... */ }
}

// ✅ BIEN: Cada clase hace una cosa
class AuthService {
  loginUser() { /* solo autenticación */ }
}

class ErrorService {
  formatError() { /* solo formateo de errores */ }
}

class EmailService {
  sendEmail() { /* solo enviar emails */ }
}
```

### Concepto 2: Inyección de Dependencias (DI)

**¿Qué es?** En lugar de que una clase cree lo que necesita, se le proporciona desde afuera.

**Analogía:** Un chef en un restaurante:
- ❌ MAL: El chef compra sus propios ingredientes
- ✅ BIEN: El dueño le proporciona los ingredientes

```typescript
// ❌ MALO: El servicio crea sus propias dependencias
class AuthService {
  private errorService = new ErrorService(); // Crea su propia copia
}

// ✅ BIEN: Las dependencias se inyectan
class AuthService {
  constructor(private readonly errorService: ErrorService) {
    // NestJS automáticamente inyecta ErrorService
  }
}
```

**¿Por qué importa?**
- **Fácil de testear:** Puedes dar un "ErrorService falso" para testing
- **Flexible:** Si cambias ErrorService, no modificas AuthService
- **Reutilizable:** Un servicio puede compartirse entre múltiples clases

### Concepto 3: Separación de Responsabilidades

Cada capa hace su trabajo:

```
HTTP Request
    ↓
[Controller] → Recibe y mapea HTTP
    ↓
[Service] → Ejecuta lógica de negocio
    ↓
[Repository] → Accede a base de datos
    ↓
[Database] → Guarda datos
```

No mezcles estas responsabilidades.

---

## 📁 PARTE 2: ESTRUCTURA DE CARPETAS (Explicado)

```
src/
├── main.ts
│   └─ ¿QUÉ ES? El punto de entrada de la aplicación
│   └─ ¿POR QUÉ? Es el primer archivo que Node.js ejecuta
│   └─ ¿QUÉ HACE? Inicia el servidor NestJS en puerto 3000
│   └─ EJEMPLO: npm start → ejecuta main.ts
│
├── app.module.ts
│   └─ ¿QUÉ ES? El módulo raíz que agrupa TODO
│   └─ ¿POR QUÉ? NestJS necesita saber qué módulos existen
│   └─ ¿QUÉ HACE? Declara todos los módulos (Auth, Pokemon, etc)
│   └─ ANALOGÍA: Es el índice de un libro (qué capítulos hay)
│   └─ EJEMPLO:
│      @Module({
│        imports: [AuthModule, PokemonModule, RedisModule],
│      })
│
├── config/                          ← CONFIGURACIÓN
│   ├── database.config.ts
│   │  └─ ¿POR QUÉ? La conexión a BD cambia por entorno
│   │  └─ DEV: localhost, user: root
│   │  └─ PROD: cloud.example.com, user: secure_user
│   │  └─ Centralizamos aquí para fácil cambio
│   │
│   └── redis.config.ts
│      └─ MISMO MOTIVO: Redis también cambia por entorno
│
├── constants/                       ← CONSTANTES (Valores fijos)
│   ├── error-messages.ts
│   │  └─ ¿POR QUÉ? Los mensajes de error se usan en MUCHOS lugares
│   │  └─ Si escribes en 10 archivos y necesitas cambiar, ¿modificas 10?
│   │  └─ Aquí está centralizado: cambias 1 lugar, afecta a todos
│   │  └─ EJEMPLO: "Usuario no encontrado" se usa en 5 servicios
│   │
│   └── index.ts
│      └─ Exporta todas las constantes para fácil importación
│
├── common/                          ← LÓGICA COMPARTIDA
│   ├── exceptions/
│   │  └── business.exception.ts
│   │     └─ ¿QUÉ ES? Una clase que representa errores de negocio
│   │     └─ ¿POR QUÉ? Diferenciamos errores de negocio de errores técnicos
│   │     └─ EJEMPLO: "Usuario no existe" (negocio) vs "BD caída" (técnico)
│   │
│   ├── filters/
│   │  └── http-exception.filter.ts
│   │     └─ ¿QUÉ HACE? Atrapa TODOS los errores en la app
│   │     └─ ¿POR QUÉ? El cliente siempre recibe errores con formato igual
│   │     └─ ANALOGÍA: Es una "red de seguridad" global
│   │     └─ BENEFICIO: No importa dónde ocurra el error, siempre JSON formateado
│   │
│   ├── interfaces/
│   │  └── error-response.interface.ts
│   │     └─ ¿QUÉ ES? Define la forma exacta de una respuesta de error
│   │     └─ ¿POR QUÉ? El cliente sabe exactamente qué esperar
│   │     └─ ESTRUCTURA:
│   │        {
│   │          statusCode: 404,
│   │          message: "Usuario no encontrado",
│   │          error: "Not Found",
│   │          timestamp: "2024-01-01T...",
│   │          path: "/auth/login"
│   │        }
│   │
│   ├── services/
│   │  └── error.service.ts
│   │     └─ ¿QUÉ HACE? Centraliza el lanzamiento de errores
│   │     └─ ¿POR QUÉ? Todos los servicios usan este (no crean los suyos)
│   │     └─ VENTAJA: Cambiar formato de errores = cambiar 1 archivo
│   │     └─ EJEMPLO:
│   │        En lugar de:
│   │        throw new Error('Usuario no existe');
│   │        throw new Error('Usuario no existe');
│   │        
│   │        Usamos:
│   │        this.errorService.notFound('Usuario no existe');
│   │        this.errorService.notFound('Usuario no existe');
│   │        ↑ Consistente, con status code 404, formateado
│   │
│   └── common.module.ts
│      └─ ¿QUÉ HACE? Agrupa todo lo "común" en un módulo
│      └─ ¿POR QUÉ? Otros módulos lo importan para acceder a ErrorService
│
├── database/                        ← PERSISTENCIA DE DATOS
│   ├── entities/
│   │  ├── user.entity.ts
│   │  │  └─ ¿QUÉ ES? Define la FORMA de los datos en BD
│   │  │  └─ ¿POR QUÉ? TypeORM necesita saber qué columnas existen
│   │  │  └─ ANALOGÍA: Es el molde de una casa (define la forma)
│   │  │  └─ CONTENIDO:
│   │  │     - id: UUID único
│   │  │     - email: único, requerido
│   │  │     - password: hashed
│   │  │     - firstName, lastName: nombre
│   │  │     - isActive: soft delete
│   │  │     - createdAt, updatedAt: timestamps automáticos
│   │  │
│   │  └── index.ts
│   │     └─ Exporta todas las entidades
│   │
│   ├── migrations/                  ← HISTÓRICO DE CAMBIOS
│   │  └── 1774714508423-CreateUsersTable.ts
│   │     └─ ¿QUÉ ES? Un script que modifica la BD
│   │     └─ ¿POR QUÉ? Historial de cambios (versionado de BD)
│   │     └─ ANALOGÍA: Como Git pero para BD
│   │     └─ EJEMPLO:
│   │        Versión 1: CREATE TABLE users (id, email, password)
│   │        Versión 2: ALTER TABLE users ADD COLUMN firstName
│   │        Versión 3: CREATE TABLE pokemons (id, name, type)
│   │     └─ BENEFICIO: Puedes ir atrás o adelante en versiones
│   │
│   ├── data-source.ts
│   │  └─ ¿QUÉ HACE? Configura cómo conectar a TypeORM
│   │  └─ ¿QUÉ CONTENIDO?
│   │     - Tipo BD: PostgreSQL
│   │     - Host: localhost (o cloud.example.com)
│   │     - Puerto: 5432
│   │     - Usuario: root
│   │     - Contraseña: (desde .env)
│   │     - Dónde están las entidades
│   │     - Dónde están las migraciones
│   │
│   └── database.module.ts
│      └─ ¿QUÉ HACE? Agrupa todo de BD en un módulo
│      └─ ¿POR QUÉ? Otros módulos lo importan para acceder a repositorios
│
└── modules/                         ← FEATURES (Funcionalidades)
    │  ¿POR QUÉ "modules"? Cada feature es independiente
    │  Ejemplo: Auth, Pokemon, Users, Comments, etc.
    │  BENEFICIO: Puedes desarrollar, testear, desplegar cada una independientemente
    │
    ├── auth/                        ← MÓDULO DE AUTENTICACIÓN
    │  ├── controllers/
    │  │  └── auth.controller.ts
    │  │     └─ ¿QUÉ HACE? Recibe HTTP requests (/auth/login)
    │  │     └─ ¿POR QUÉ? Es el punto de entrada HTTP
    │  │     └─ RESPONSABILIDAD: Mapear HTTP → Lógica de negocio
    │  │     └─ ¿QUÉ NO HACE? No contiene lógica (solo delega)
    │  │     └─ ANALOGÍA: Recepcionista de un hotel (toma pedido, no lo prepara)
    │  │
    │  ├── services/
    │  │  └── auth.service.ts
    │  │     └─ ¿QUÉ HACE? Implementa la LÓGICA DE AUTENTICACIÓN
    │  │     └─ ¿QUÉ CONTIENE?
    │  │        1. Buscar usuario en BD
    │  │        2. Validar contraseña
    │  │        3. Generar JWT
    │  │        4. Lanzar errores si algo falla
    │  │     └─ ¿POR QUÉ AQUÍ? La lógica está centralizada y reutilizable
    │  │     └─ BENEFICIO: Puedes usar este servicio desde:
    │  │        - REST API (HTTP)
    │  │        - GraphQL (Otra API)
    │  │        - WebSocket (Tiempo real)
    │  │        - Línea de comandos (CLI)
    │  │        TODO usa la MISMA lógica (no se duplica)
    │  │
    │  ├── dto/
    │  │  └── LoginUser.dto.ts
    │  │     └─ ¿QUÉ ES? Define la estructura de datos que ESPERA en un request
    │  │     └─ ¿POR QUÉ? Validación automática
    │  │     └─ EJEMPLO:
    │  │        Si alguien envía: { email: 123 }
    │  │        El DTO rechaza porque espera string
    │  │        Si alguien envía: { email: "user@.com" }
    │  │        El DTO rechaza porque el email es inválido
    │  │     └─ BENEFICIO: No escribes validación manual (repetitiva)
    │  │     └─ ANALOGÍA: Formulario del banco (nombre, edad, etc, todo requerido)
    │  │
    │  └── auth.module.ts
    │     └─ ¿QUÉ HACE? Declara qué controllers, services e imports tiene
    │     └─ ¿POR QUÉ? NestJS necesita saber la estructura del módulo
    │
    └── redis/                       ← MÓDULO DE CACHÉ
       ├── redis.module.ts
       │  └─ Declara el módulo
       │
       └── redis.service.ts
          └─ Lógica para usar Redis
```

---

## 🏛️ PARTE 3: LAS 4 CAPAS

La aplicación se divide en 4 capas. CADA CAPA TIENE UN PROPÓSITO.

### CAPA 1: PRESENTACIÓN (HTTP)

**Ubicación:** `src/modules/*/controllers/`

**¿QUÉ HACE?** Recibe HTTP requests y devuelve HTTP responses

**¿POR QUÉ EXISTE?** El cliente (navegador, app) habla en HTTP, pero nuestro negocio no entiende HTTP

**RESPONSABILIDADES:**
- ✅ Recibir datos del HTTP request
- ✅ Validar que los datos sean correctos (con DTOs)
- ✅ Llamar al servicio apropriado
- ✅ Retornar respuesta HTTP formateada
- ❌ NO implementar lógica de negocio
- ❌ NO conectar a BD directamente

**EJEMPLO:**

```typescript
// src/modules/auth/controllers/auth.controller.ts

@Controller('auth')  // Prefijo: /auth
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')  // RUTA: POST /auth/login
  login(@Body() loginUserDto: LoginUserDto) {
    // 1. El DTO valida automáticamente
    // 2. Llamamos al servicio
    // 3. Retornamos el resultado (NestJS convierte a JSON)
    return this.authService.login(loginUserDto);
  }
}
```

**¿QUÉ OCURRE PASO A PASO?**

1. Cliente envía: `POST /auth/login { email: "...", password: "..." }`
2. NestJS valida con LoginUserDto (¿email es string? ¿password existe?)
3. Si inválido → Error 400 (Bad Request)
4. Si válido → Llama a `this.authService.login(loginUserDto)`
5. El servicio retorna datos o lanza error
6. NestJS convierte a JSON y envía al cliente

---

### CAPA 2: APLICACIÓN (Lógica de Negocio)

**Ubicación:** `src/modules/*/services/`

**¿QUÉ HACE?** Implementa la LÓGICA REAL del negocio

**¿POR QUÉ EXISTE?** La lógica debe ser reutilizable (no solo desde HTTP)

**RESPONSABILIDADES:**
- ✅ Implementar la lógica de negocio
- ✅ Coordinar con repositorios y otros servicios
- ✅ Validar reglas de negocio
- ✅ Lanzar errores coherentes
- ❌ NO saber nada de HTTP
- ❌ NO conectar a BD directamente (usar repositorio)

**EJEMPLO:**

```typescript
// src/modules/auth/services/auth.service.ts

@Injectable()  // Dice "soy un servicio, puedo ser inyectado"
export class AuthService {
  constructor(
    private readonly errorService: ErrorService,
    // Aquí irían: UserRepository, PasswordService, JwtService, etc
  ) {}

  login(loginUserDto: LoginUserDto) {
    // LÓGICA DE NEGOCIO REAL:
    
    // 1. ¿El usuario existe?
    const user = await this.userRepository.findByEmail(loginUserDto.email);
    if (!user) {
      this.errorService.notFound('Usuario no encontrado');
      // Lanza error HTTP 404 automáticamente
    }

    // 2. ¿La contraseña es correcta?
    const isPasswordValid = await this.passwordService.compare(
      loginUserDto.password,
      user.password
    );
    if (!isPasswordValid) {
      this.errorService.unauthorized('Contraseña incorrecta');
      // Lanza error HTTP 401 automáticamente
    }

    // 3. Generar JWT
    const token = this.jwtService.sign({ userId: user.id });

    // 4. Retornar al cliente
    return {
      message: 'Login exitoso',
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
      },
    };
  }
}
```

**¿POR QUÉ NO PONER ESTO EN EL CONTROLLER?**

Imagina que necesitas hacer login desde:
- REST API (HTTP)
- App móvil (HTTP)
- Línea de comandos (CLI)
- WebSocket (Tiempo real)

```typescript
// ✅ CON SEPARACIÓN: Servicio único para todos

// REST API
class RestAuthController {
  constructor(private authService: AuthService) {}
  login(dto) { return this.authService.login(dto); }
}

// CLI
class AuthCommand {
  constructor(private authService: AuthService) {}
  run(email, password) { return this.authService.login({ email, password }); }
}

// WebSocket
class WebSocketHandler {
  constructor(private authService: AuthService) {}
  onLogin(email, password) { return this.authService.login({ email, password }); }
}

// ❌ SIN SEPARACIÓN: Código duplicado 3 veces
```

---

### CAPA 3: INFRAESTRUCTURA (Persistencia y BD)

**Ubicación:** `src/database/entities/`, `src/database/migrations/`, `src/config/`

**¿QUÉ HACE?** Define cómo se guardan datos en BD

**¿POR QUÉ EXISTE?** La BD es una implementación técnica (podría cambiar de PostgreSQL a MongoDB)

**COMPONENTE 1: ENTITIES (Modelos de BD)**

```typescript
// src/database/entities/user.entity.ts

@Entity('users')  // Tabla en PostgreSQL
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;  // ID único, generado automáticamente

  @Column({ unique: true })
  email: string;  // Requerido, único (no puede haber 2 iguales)

  @Column()
  password: string;  // Requerido

  @Column({ name: 'first_name' })
  firstName: string;  // En BD se llama "first_name" (snake_case)

  @Column({ name: 'last_name' })
  lastName: string;  // En BD se llama "last_name"

  @Column({ default: true, name: 'is_active' })
  isActive: boolean;  // Por defecto true

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;  // Se completa automáticamente

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;  // Se actualiza automáticamente
}
```

**¿POR QUÉ AQUÍ?**
- TypeORM necesita saber qué columnas existen
- Define la FORMA de los datos (contrato con BD)
- Si cambias de ORM (TypeORM → Prisma), cambias aquí

**COMPONENTE 2: MIGRATIONS (Histórico de BD)**

```typescript
// src/database/migrations/1774714508423-CreateUsersTable.ts

export class CreateUsersTable implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    // Crea la tabla
    await queryRunner.createTable(
      new Table({
        name: 'users',
        columns: [
          { name: 'id', type: 'uuid', ... },
          { name: 'email', type: 'varchar', ... },
          // ...
        ],
      })
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    // Deshace la migración
    await queryRunner.dropTable('users');
  }
}
```

**¿POR QUÉ?**
- Historial de cambios en BD (como Git)
- Puedes ir atrás si algo sale mal
- EJEMPLO:
  - Versión 1: CREATE TABLE users
  - Versión 2: ALTER TABLE users ADD COLUMN age
  - Versión 3: ALTER TABLE users DROP COLUMN age
  - Puedes volver a versión 1 si necesitas

**COMPONENTE 3: CONFIGURATION (Conexión a BD)**

```typescript
// src/database/data-source.ts

export const dataSource = new DataSource({
  type: 'postgres',  // Tipo de BD
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'challenge_db',
  entities: [User],  // Qué entidades existen
  migrations: ['src/database/migrations/*.ts'],  // Dónde están migraciones
  logging: process.env.NODE_ENV === 'development',
});
```

**¿POR QUÉ?**
- La conexión a BD varía por entorno:
  - DEV: localhost, usuario root
  - PROD: cloud.example.com, usuario encriptado
- Se centraliza aquí para fácil cambio
- Lee variables de entorno (.env)

---

### CAPA 4: CROSS-CUTTING (Lógica Compartida)

**Ubicación:** `src/common/`

**¿QUÉ HACE?** Proporciona funcionalidad que TODA la app necesita

**¿POR QUÉ EXISTE?** El manejo de errores, validación, etc. es igual en todo el proyecto

**COMPONENTE 1: ERROR SERVICE**

```typescript
// src/common/services/error.service.ts

@Injectable()
export class ErrorService {
  // Método genérico
  throw(message: string, statusCode = HttpStatus.BAD_REQUEST): never {
    throw new BusinessException(message, statusCode);
  }

  // Métodos específicos con status code predeterminado
  notFound(message: string = ERROR_MESSAGES.NOT_FOUND): never {
    throw new BusinessException(message, HttpStatus.NOT_FOUND);
    // Automáticamente HTTP 404
  }

  unauthorized(message: string = ERROR_MESSAGES.UNAUTHORIZED): never {
    throw new BusinessException(message, HttpStatus.UNAUTHORIZED);
    // Automáticamente HTTP 401
  }

  conflict(message: string = ERROR_MESSAGES.CONFLICT): never {
    throw new BusinessException(message, HttpStatus.CONFLICT);
    // Automáticamente HTTP 409
  }
}
```

**¿POR QUÉ?**

```typescript
// ❌ MALO: Cada servicio lanza errores diferente
class Service1 {
  throw new Error('Usuario no existe');  // No es HTTP, no es consistente
}

class Service2 {
  throw new HttpException('No encontrado', HttpStatus.NOT_FOUND);
}

class Service3 {
  throw new CustomException('Not found', 404);
}

// El cliente recibe 3 formatos diferentes ❌

// ✅ BIEN: Todos usan ErrorService
class Service1 {
  this.errorService.notFound('Usuario no existe');  // HTTP 404, JSON
}

class Service2 {
  this.errorService.notFound('Usuario no existe');  // HTTP 404, JSON
}

class Service3 {
  this.errorService.notFound('Usuario no existe');  // HTTP 404, JSON
}

// El cliente siempre recibe el mismo formato ✅
```

**BENEFICIOS:**
- Consistencia: todos los errores igual
- Mantenibilidad: cambiar formato = cambiar 1 archivo
- Status codes correctos: `notFound()` = 404, `unauthorized()` = 401

**COMPONENTE 2: GLOBAL EXCEPTION FILTER**

```typescript
// src/common/filters/http-exception.filter.ts

@Catch()  // Atrapa TODAS las excepciones
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    // 1. Extrae el HTTP response del contexto
    const response = host.switchToHttp().getResponse();

    // 2. Determina status code y mensaje
    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Error interno del servidor';

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      message = exception.getResponse();
    }

    // 3. Formatea respuesta JSON
    const errorResponse = {
      statusCode,
      message,
      error: 'Error',
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    // 4. Envía al cliente
    response.status(statusCode).json(errorResponse);
  }
}
```

**¿POR QUÉ?**

```
Si ocurre error en Service A:
  → Lanza BusinessException
  → Atrapa GlobalExceptionFilter
  → Formatea a JSON
  → Envía al cliente

Si ocurre error en Service B:
  → Lanza BusinessException
  → Atrapa GlobalExceptionFilter
  → Formatea a JSON
  → Envía al cliente

Si ocurre error inesperado en Service C:
  → Lanza Error genérico (tipo unknown)
  → Atrapa GlobalExceptionFilter
  → Formatea a JSON (no expone detalles técnicos)
  → Envía al cliente

RESULTADO: El cliente siempre recibe JSON formateado, sin importar dónde ocurra el error
```

**COMPONENTE 3: CONSTANTS (Mensajes Centralizados)**

```typescript
// src/constants/error-messages.ts

export const ERROR_MESSAGES = {
  INTERNAL_SERVER_ERROR: 'Algo salió mal en el servidor',
  UNAUTHORIZED: 'No autorizado',
  FORBIDDEN: 'Acceso denegado',
  NOT_FOUND: 'Recurso no encontrado',
  CONFLICT: 'El recurso ya existe',
  USER_NOT_FOUND: 'Usuario no encontrado',
  INCORRECT_PASSWORD: 'Contraseña incorrecta',
  INVALID_EMAIL: 'Email inválido',
};
```

**¿POR QUÉ?**

```typescript
// ❌ MALO: Mensajes duplicados
class Service1 {
  if (!user) throw new Error('Usuario no encontrado');
}

class Service2 {
  if (!user) throw new Error('Usuario no encontrado');
}

class Service3 {
  if (!user) throw new Error('Usuario no encontrado');
}

// Si necesitas cambiar el mensaje, ¿modificas 3 archivos?

// ✅ BIEN: Mensaje centralizado
class Service1 {
  if (!user) throw new Error(ERROR_MESSAGES.USER_NOT_FOUND);
}

class Service2 {
  if (!user) throw new Error(ERROR_MESSAGES.USER_NOT_FOUND);
}

class Service3 {
  if (!user) throw new Error(ERROR_MESSAGES.USER_NOT_FOUND);
}

// Cambiar mensaje = cambiar 1 lugar
```

---

## 🔄 PARTE 4: FLUJO DE UN REQUEST (Paso a Paso)

Vamos a rastrear un request de login desde que entra hasta que sale.

### ESCENARIO: Cliente hace login

**Step 1: Cliente envía request**
```
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "secretPassword123"
}
```

**Step 2: NestJS valida con DTO**
```typescript
// LoginUserDto valida automáticamente:

@Body() loginUserDto: LoginUserDto
// ¿email es string? ✅
// ¿password es string? ✅
// ¿ambos están presentes? ✅

// Si algo falla:
// → Rechaza automáticamente
// → ErrorResponse: HTTP 400 Bad Request
// → GlobalExceptionFilter formatea la respuesta
```

**Step 3: Controller ejecuta**
```typescript
@Post('login')
login(@Body() loginUserDto: LoginUserDto) {
  // loginUserDto ya está validado
  return this.authService.login(loginUserDto);
}
```

**Step 4: Service ejecuta lógica**
```typescript
async login(loginUserDto: LoginUserDto) {
  // 1. Buscar usuario en BD
  const user = await this.userRepository.findByEmail(loginUserDto.email);
  
  // 2. ¿Existe?
  if (!user) {
    this.errorService.notFound('Usuario no encontrado');
    // → Lanza BusinessException(404)
  }

  // 3. ¿Contraseña correcta?
  const isValid = await this.passwordService.compare(
    loginUserDto.password,
    user.password
  );
  
  if (!isValid) {
    this.errorService.unauthorized('Contraseña incorrecta');
    // → Lanza BusinessException(401)
  }

  // 4. Generar JWT
  const token = this.jwtService.sign({ userId: user.id });

  // 5. Retornar
  return { message: 'Login exitoso', token, user };
}
```

### ESCENARIO A: TODO OK (usuario existe, contraseña correcta)

```
Service retorna: { message: '...', token: 'eyJ...', user: {...} }
  ↓
Controller recibe resultado
  ↓
NestJS convierte a JSON
  ↓
HTTP 200 OK
{
  "message": "Login exitoso",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "email": "user@example.com",
    "firstName": "John"
  }
}
```

### ESCENARIO B: Usuario no existe

```
Service ejecuta:
  if (!user) {
    this.errorService.notFound('Usuario no encontrado');
  }
  ↓
Lanza: BusinessException('Usuario no encontrado', HttpStatus.NOT_FOUND)
  ↓
GlobalExceptionFilter atrapa la excepción
  ↓
Formatea respuesta:
{
  "statusCode": 404,
  "message": "Usuario no encontrado",
  "error": "Not Found",
  "timestamp": "2024-01-01T12:30:45.123Z",
  "path": "/auth/login"
}
  ↓
HTTP 404 NOT FOUND
```

### ESCENARIO C: Contraseña incorrecta

```
Service ejecuta:
  if (!isPasswordValid) {
    this.errorService.unauthorized('Contraseña incorrecta');
  }
  ↓
Lanza: BusinessException('Contraseña incorrecta', HttpStatus.UNAUTHORIZED)
  ↓
GlobalExceptionFilter atrapa
  ↓
Formatea respuesta con HTTP 401
{
  "statusCode": 401,
  "message": "Contraseña incorrecta",
  "error": "Unauthorized",
  "timestamp": "2024-01-01T12:30:45.123Z",
  "path": "/auth/login"
}
  ↓
HTTP 401 UNAUTHORIZED
```

**RESUMEN VISUAL:**

```
REQUEST
  ↓
[Validación DTO]
  ├─ OK → Continúa
  └─ Error → GlobalExceptionFilter → JSON + HTTP 400
  ↓
[Controller]
  → Llama authService.login()
  ↓
[Service]
  ├─ OK → Retorna datos
  └─ Error → Lanza errorService.notFound() → BusinessException
             ↓
             GlobalExceptionFilter → JSON + HTTP 404/401/etc
  ↓
[Response]
  ├─ Exitosa: JSON + HTTP 200
  └─ Error: JSON + HTTP 4xx/5xx (formateado)
```

---

## 📖 PARTE 5: CREAR UNA NUEVA FEATURE (Pokemon CRUD)

Vamos a crear un módulo completo de Pokemon desde cero.

### PASO 1: Crear la ENTITY (Modelo de BD)

**Archivo:** `src/database/entities/pokemon.entity.ts`

```typescript
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('pokemons')  // Nombre de la tabla en BD
export class Pokemon {
  @PrimaryGeneratedColumn('uuid')
  id: string;  // ID único, generado automáticamente

  @Column({ unique: true })
  name: string;  // Ej: "Pikachu", único

  @Column()
  type: string;  // Ej: "Electric"

  @Column()
  hp: number;  // Health points

  @Column()
  attack: number;  // Poder de ataque

  @Column()
  defense: number;  // Defensa

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;  // Creado automáticamente

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;  // Actualizado automáticamente
}
```

**¿QUÉ DECLARA?**
- `@Entity('pokemons')`: Crea tabla "pokemons" en BD
- `@Column()`: Campo requerido
- `@Column({ unique: true })`: Campo único (no hay duplicados)
- `@PrimaryGeneratedColumn()`: ID auto-incremento
- `@CreateDateColumn()`: Timestamp automático al crear

**¿POR QUÉ AQUÍ?**
- TypeORM necesita saber qué tabla y columnas existen
- Define el contrato con BD
- Si cambias tipo (PostgreSQL → MongoDB), cambias aquí

### PASO 2: Crear DTOs (Validación de entrada)

**Archivo:** `src/modules/pokemon/dto/create-pokemon.dto.ts`

```typescript
import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString } from 'class-validator';

export class CreatePokemonDto {
  @ApiProperty({ example: 'Pikachu' })
  @IsString()  // Valida que sea string
  name: string;

  @ApiProperty({ example: 'Electric' })
  @IsString()
  type: string;

  @ApiProperty({ example: 35 })
  @IsNumber()  // Valida que sea número
  hp: number;

  @ApiProperty({ example: 55 })
  @IsNumber()
  attack: number;

  @ApiProperty({ example: 40 })
  @IsNumber()
  defense: number;
}
```

**¿QUÉ VALIDA?**
- `@IsString()`: El campo debe ser string
- `@IsNumber()`: El campo debe ser número
- `@IsEmail()`: El campo debe ser email válido
- Si no cumple, NestJS rechaza automáticamente con HTTP 400

**¿POR QUÉ?**
- No escribes validaciones manuales
- Es automático y reutilizable
- Se documenta en Swagger

**Archivo:** `src/modules/pokemon/dto/update-pokemon.dto.ts`

```typescript
import { PartialType } from '@nestjs/swagger';
import { CreatePokemonDto } from './create-pokemon.dto';

// Hereda de CreatePokemonDto pero todos los campos son opcionales
export class UpdatePokemonDto extends PartialType(CreatePokemonDto) {}
```

**¿POR QUÉ?**
- Para UPDATE, los campos son opcionales (no tienes que enviar todos)
- `PartialType` convierte todos los campos en opcionales
- Reutiliza validadores de CreatePokemonDto

### PASO 3: Crear el SERVICE (Lógica de negocio)

**Archivo:** `src/modules/pokemon/services/pokemon.service.ts`

```typescript
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ErrorService } from '../../../common/services/error.service';
import { Pokemon } from '../../../database/entities';
import { CreatePokemonDto } from '../dto/create-pokemon.dto';
import { UpdatePokemonDto } from '../dto/update-pokemon.dto';

@Injectable()  // Indica que es un servicio inyectable
export class PokemonService {
  constructor(
    @InjectRepository(Pokemon)
    private readonly pokemonRepository: Repository<Pokemon>,
    // ↑ Inyecta el repositorio de Pokemon (acceso a BD)
    
    private readonly errorService: ErrorService,
    // ↑ Inyecta el servicio de errores
  ) {}

  // CREATE: Crear nuevo Pokémon
  async create(createPokemonDto: CreatePokemonDto): Promise<Pokemon> {
    // 1. ¿Ya existe un Pokémon con ese nombre?
    const existing = await this.pokemonRepository.findOne({
      where: { name: createPokemonDto.name },
    });

    if (existing) {
      this.errorService.conflict('El Pokémon ya existe');
      // Automáticamente HTTP 409
    }

    // 2. Crear entidad (en memoria)
    const pokemon = this.pokemonRepository.create(createPokemonDto);

    // 3. Guardar en BD
    return this.pokemonRepository.save(pokemon);
  }

  // READ: Obtener todos los Pokémons
  async findAll(): Promise<Pokemon[]> {
    return this.pokemonRepository.find();
  }

  // READ: Obtener un Pokémon por ID
  async findOne(id: string): Promise<Pokemon> {
    const pokemon = await this.pokemonRepository.findOne({
      where: { id },
    });

    if (!pokemon) {
      this.errorService.notFound('Pokémon no encontrado');
      // Automáticamente HTTP 404
    }

    return pokemon;
  }

  // UPDATE: Actualizar un Pokémon
  async update(
    id: string,
    updatePokemonDto: UpdatePokemonDto,
  ): Promise<Pokemon> {
    // 1. Verificar que existe
    const pokemon = await this.findOne(id);
    // ↑ Si no existe, lanza error automáticamente

    // 2. Actualizar campos
    Object.assign(pokemon, updatePokemonDto);
    // ↑ Copia solo los campos enviados

    // 3. Guardar en BD
    return this.pokemonRepository.save(pokemon);
  }

  // DELETE: Eliminar un Pokémon
  async remove(id: string): Promise<void> {
    // 1. Verificar que existe
    const pokemon = await this.findOne(id);
    // ↑ Si no existe, lanza error automáticamente

    // 2. Eliminar de BD
    await this.pokemonRepository.remove(pokemon);
  }
}
```

**¿QUÉ HACE CADA MÉTODO?**

- `create()`: Crea un nuevo registro en BD
  - Valida que no exista
  - Guarda en BD
  - Retorna el objeto creado
  
- `findAll()`: Obtiene todos
  
- `findOne()`: Obtiene uno por ID
  - Lanza 404 si no existe
  
- `update()`: Actualiza
  - Verifica que existe
  - Solo actualiza campos enviados
  - Guarda cambios
  
- `remove()`: Elimina
  - Verifica que existe
  - Elimina de BD

**¿POR QUÉ AQUÍ?**
- La lógica está CENTRALIZADA
- Otros controladores pueden usarlo
- Fácil de testear (inyección de dependencias)
- No sabe nada de HTTP

### PASO 4: Crear el CONTROLLER (HTTP)

**Archivo:** `src/modules/pokemon/controllers/pokemon.controller.ts`

```typescript
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { CreatePokemonDto } from '../dto/create-pokemon.dto';
import { UpdatePokemonDto } from '../dto/update-pokemon.dto';
import { PokemonService } from '../services/pokemon.service';

@ApiTags('Pokémon')  // Para Swagger (agrupa en documentación)
@Controller('pokemon')  // Prefijo de ruta: /pokemon
export class PokemonController {
  constructor(private readonly pokemonService: PokemonService) {}

  // CREATE: POST /pokemon
  @Post()
  @ApiOperation({ summary: 'Crear nuevo Pokémon' })
  create(@Body() createPokemonDto: CreatePokemonDto) {
    return this.pokemonService.create(createPokemonDto);
  }

  // READ ALL: GET /pokemon
  @Get()
  @ApiOperation({ summary: 'Obtener todos los Pokémons' })
  findAll() {
    return this.pokemonService.findAll();
  }

  // READ ONE: GET /pokemon/:id
  @Get(':id')
  @ApiOperation({ summary: 'Obtener un Pokémon por ID' })
  findOne(@Param('id') id: string) {
    return this.pokemonService.findOne(id);
  }

  // UPDATE: PUT /pokemon/:id
  @Put(':id')
  @ApiOperation({ summary: 'Actualizar un Pokémon' })
  update(
    @Param('id') id: string,
    @Body() updatePokemonDto: UpdatePokemonDto,
  ) {
    return this.pokemonService.update(id, updatePokemonDto);
  }

  // DELETE: DELETE /pokemon/:id
  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un Pokémon' })
  remove(@Param('id') id: string) {
    return this.pokemonService.remove(id);
  }
}
```

**¿QUÉ HACER AQUÍ?**
- ✅ Mapear rutas HTTP
- ✅ Extraer parámetros (@Param, @Body, etc)
- ✅ Llamar al servicio
- ✅ Documentar con @ApiOperation
- ❌ NO contener lógica de negocio

**¿DECORADORES HTTP?**
- `@Get()`: GET sin parámetros
- `@Get(':id')`: GET con parámetro ID
- `@Post()`: POST (crear)
- `@Put(':id')`: PUT (actualizar completo)
- `@Patch(':id')`: PATCH (actualizar parcial)
- `@Delete(':id')`: DELETE (eliminar)

### PASO 5: Crear el MODULE

**Archivo:** `src/modules/pokemon/pokemon.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CommonModule } from '../../common/common.module';
import { Pokemon } from '../../database/entities';
import { PokemonController } from './controllers/pokemon.controller';
import { PokemonService } from './services/pokemon.service';

@Module({
  imports: [
    // Registra la entidad Pokemon para este módulo
    TypeOrmModule.forFeature([Pokemon]),
    
    // Importa CommonModule para acceder a ErrorService
    CommonModule,
  ],
  controllers: [PokemonController],  // Qué controllers tiene
  providers: [PokemonService],  // Qué servicios ofrece
  exports: [PokemonService],  // Qué exporta para otros módulos
})
export class PokemonModule {}
```

**¿QUÉ DECLARA?**
- `imports`: Módulos que necesita
- `controllers`: Controllers de este módulo
- `providers`: Servicios (inyectables)
- `exports`: Qué servicios comparte con otros módulos

### PASO 6: Registrar en APP MODULE

**Archivo:** `src/app.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { CommonModule } from './common/common.module';
import databaseConfig from './config/database.config';
import redisConfig from './config/redis.config';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './modules/auth/auth.module';
import { PokemonModule } from './modules/pokemon/pokemon.module';  // ← NUEVO
import { RedisModule } from './modules/redis/redis.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig, redisConfig],
      envFilePath: '.env',
    }),
    CommonModule,
    DatabaseModule,
    RedisModule,
    AuthModule,
    PokemonModule,  // ← NUEVO: Registra el módulo
  ],
})
export class AppModule {}
```

**¿POR QUÉ?**
- NestJS necesita saber que PokemonModule existe
- Sin esto, no carga el módulo

### PASO 7: Crear MIGRACIÓN (Tabla en BD)

**Comando:**
```bash
npm run typeorm migration:generate -- src/database/migrations/CreatePokemonsTable
```

Esto genera automáticamente el SQL basado en la entidad.

**Archivo generado:** `src/database/migrations/[timestamp]-CreatePokemonsTable.ts`

```typescript
export class CreatePokemonsTable implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'pokemons',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'name',
            type: 'varchar',
            isUnique: true,
            isNullable: false,
          },
          {
            name: 'type',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'hp',
            type: 'integer',
            isNullable: false,
          },
          {
            name: 'attack',
            type: 'integer',
            isNullable: false,
          },
          {
            name: 'defense',
            type: 'integer',
            isNullable: false,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
          },
        ],
      })
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('pokemons');
  }
}
```

### PASO 8: Ejecutar MIGRACIÓN

```bash
npm run typeorm migration:run
```

Esto ejecuta el SQL y crea la tabla "pokemons" en PostgreSQL.

### PASO 9: TESTEAR

```bash
# Crear un Pokémon
curl -X POST http://localhost:3000/pokemon \
  -H "Content-Type: application/json" \
  -d '{"name": "Pikachu", "type": "Electric", "hp": 35, "attack": 55, "defense": 40}'

# Obtener todos
curl http://localhost:3000/pokemon

# Obtener uno
curl http://localhost:3000/pokemon/[ID]

# Actualizar
curl -X PUT http://localhost:3000/pokemon/[ID] \
  -H "Content-Type: application/json" \
  -d '{"name": "Pikachu Updated"}'

# Eliminar
curl -X DELETE http://localhost:3000/pokemon/[ID]
```

---

## ✅ CHECKLIST: CREAR CUALQUIER FEATURE

Use este checklist para crear cualquier nueva feature:

**1. CREAR ENTITY**
- [ ] Archivo: `src/database/entities/[feature].entity.ts`
- [ ] Decoradores: `@Entity`, `@Column`, etc
- [ ] Exportar en `src/database/entities/index.ts`

**2. CREAR DTOS**
- [ ] Archivo: `src/modules/[feature]/dto/create-[feature].dto.ts`
- [ ] Archivo: `src/modules/[feature]/dto/update-[feature].dto.ts`
- [ ] Validadores: `@IsString`, `@IsNumber`, etc
- [ ] Documentación: `@ApiProperty`

**3. CREAR SERVICE**
- [ ] Archivo: `src/modules/[feature]/services/[feature].service.ts`
- [ ] Inyectar: Repository y ErrorService
- [ ] Métodos: create, findAll, findOne, update, remove
- [ ] Validaciones: usar `this.errorService.*`

**4. CREAR CONTROLLER**
- [ ] Archivo: `src/modules/[feature]/controllers/[feature].controller.ts`
- [ ] Rutas: `@Get`, `@Post`, `@Put`, `@Delete`
- [ ] Decoradores: `@ApiTags`, `@ApiOperation`
- [ ] Delegar a service

**5. CREAR MODULE**
- [ ] Archivo: `src/modules/[feature]/[feature].module.ts`
- [ ] Imports: `TypeOrmModule.forFeature`, `CommonModule`
- [ ] Controllers, providers, exports

**6. REGISTRAR EN APP MODULE**
- [ ] Agregar import en `src/app.module.ts`

**7. CREAR MIGRACIÓN**
- [ ] Comando: `npm run typeorm migration:generate -- src/database/migrations/Create[Feature]Table`
- [ ] Ejecutar: `npm run typeorm migration:run`

**8. TESTEAR**
- [ ] Probar GET, POST, PUT, DELETE con curl
- [ ] Verificar que DTO valida
- [ ] Verificar que ErrorService lanza errores correctos
- [ ] Verificar que GlobalExceptionFilter formatea

---

## 🎯 RESUMEN FINAL

**La arquitectura es como un edificio:**

```
┌─────────────────────┐
│  HTTP Requests      │ ← Clientes (navegadores, apps)
└──────────┬──────────┘
           │
     ╔════════════╗
     ║ CONTROLLER ║ ← Recepcionista (mapea HTTP)
     ╚════════════╝
           │
     ╔════════════╗
     ║  SERVICE   ║ ← Gerente (ejecuta lógica)
     ╚════════════╝
           │
     ╔════════════╗
     ║ REPOSITORY ║ ← Almacenero (accede a datos)
     ╚════════════╝
           │
     ╔════════════╗
     ║ DATABASE   ║ ← Bóveda (guarda datos)
     ╚════════════╝
           │
    Otros servicios compartidos (ErrorService, etc)
```

**Principios clave:**
- ✅ Cada capa tiene responsabilidad clara
- ✅ Las dependencias fluyen hacia abajo (Controller → Service → Repository)
- ✅ Los errores se manejan centralizadamente
- ✅ La lógica se valida y testea fácilmente
- ✅ Agregar features es repetitivo (bueno para consistencia)

**¡Ahora estás listo para crear nuevas features!**
