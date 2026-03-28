> **[Setup del Proyecto](README.md)** | [Consigna del Challenge](CHALLENGE_README.md) | [Recomendaciones](RECOMMENDATIONS.md)

# Backend Technical Challenge

API REST construida con [NestJS](https://nestjs.com/), TypeORM, PostgreSQL y Redis.

---

## Requisitos previos

- Node.js >= 18
- pnpm
- Docker y Docker Compose

---

## Instalacion

```bash
# 1. Instalar dependencias
pnpm install

# 2. Copiar variables de entorno
cp .env.example .env

# 3. Levantar PostgreSQL y Redis
docker compose up -d

# 4. Ejecutar migraciones
pnpm migration:run

# 5. Iniciar en modo desarrollo
pnpm start:dev
```

La API estara disponible en `http://localhost:5001` y la documentacion Swagger en `http://localhost:5001/api/docs`.

---

## Scripts disponibles

| Script | Descripcion |
|---|---|
| `pnpm start:dev` | Inicia el servidor en modo watch |
| `pnpm build` | Compila el proyecto |
| `pnpm start:prod` | Inicia desde el build compilado |
| `pnpm lint` | Ejecuta ESLint con auto-fix |
| `pnpm format` | Formatea el codigo con Prettier |
| `pnpm test` | Ejecuta los tests |
| `pnpm migration:run` | Ejecuta las migraciones pendientes |
| `pnpm migration:revert` | Revierte la ultima migracion ejecutada |
| `pnpm migration:gen --name=Nombre` | Genera una migracion desde cambios en entidades |
| `pnpm migration:show` | Muestra el estado de las migraciones |

---

## Estructura del proyecto

```
src/
├── main.ts                          # Bootstrap de la app + Swagger
├── app.module.ts                    # Modulo raiz
│
├── config/                          # Configuracion por modulo
│   ├── database.config.ts
│   └── redis.config.ts
│
├── constants/                       # Constantes de la aplicacion
│   └── error-messages.ts            # Mensajes de error predefinidos
│
├── common/                          # Utilidades compartidas (global)
│   ├── common.module.ts
│   ├── exceptions/
│   │   └── business.exception.ts    # Excepcion custom de negocio
│   ├── filters/
│   │   └── http-exception.filter.ts # Filtro global de excepciones
│   ├── interfaces/
│   │   └── error-response.interface.ts
│   └── services/
│       └── error.service.ts         # Servicio para lanzar errores controlados
│
├── database/                        # Todo lo relacionado a base de datos
│   ├── data-source.ts               # DataSource para CLI de TypeORM
│   ├── database.module.ts           # Modulo de conexion a PostgreSQL
│   ├── entities/                    # Entidades (tablas)
│   │   └── user.entity.ts
│   └── migrations/                  # Archivos de migracion
│       └── ...-CreateUsersTable.ts
│
└── modules/                         # Modulos de negocio
    ├── auth/
    │   ├── auth.module.ts
    │   ├── controllers/
    │   │   └── auth.controller.ts
    │   ├── services/
    │   │   └── auth.service.ts
    │   └── dto/
    │       └── LoginUser.dto.ts
    └── redis/
        ├── redis.module.ts
        └── redis.service.ts
```

---

## Como crear un nuevo modulo

Cada modulo de negocio vive dentro de `src/modules/` y sigue esta estructura:

```
src/modules/mi-modulo/
├── mi-modulo.module.ts       # Modulo NestJS
├── controllers/
│   └── mi-modulo.controller.ts   # Endpoints (rutas)
├── services/
│   └── mi-modulo.service.ts      # Logica de negocio
└── dto/
    └── CreateMiModulo.dto.ts     # Validacion de datos de entrada
```

### 1. Crear el DTO

Los DTOs (Data Transfer Objects) definen la forma de los datos que recibe un endpoint. Se colocan en la carpeta `dto/` del modulo.

```ts
// src/modules/mi-modulo/dto/CreateMiModulo.dto.ts
import { ApiProperty } from '@nestjs/swagger';

export class CreateMiModuloDto {
  @ApiProperty({ example: 'valor' })
  campo: string;
}
```

### 2. Crear el Service

Los services contienen la logica de negocio. Aca es donde se interactua con la base de datos, se validan reglas de negocio y se lanzan errores controlados.

```ts
// src/modules/mi-modulo/services/mi-modulo.service.ts
import { Injectable } from '@nestjs/common';
import { ErrorService } from '../../../common/services/error.service';
import { ERROR_MESSAGES } from '../../../constants';

@Injectable()
export class MiModuloService {
  constructor(private readonly errorService: ErrorService) {}

  findOne(id: string) {
    const item = null; // buscar en la DB

    if (!item) {
      this.errorService.notFound('Recurso no encontrado');
    }

    return item;
  }
}
```

### 3. Crear el Controller

Los controllers definen las rutas/endpoints. Solo reciben la request, llaman al service y devuelven la respuesta. No deben tener logica de negocio.

```ts
// src/modules/mi-modulo/controllers/mi-modulo.controller.ts
import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { MiModuloService } from '../services/mi-modulo.service';

@ApiTags('Mi Modulo')
@Controller('mi-modulo')
export class MiModuloController {
  constructor(private readonly miModuloService: MiModuloService) {}

  @Get(':id')
  @ApiOperation({ summary: 'Obtener por ID' })
  findOne(@Param('id') id: string) {
    return this.miModuloService.findOne(id);
  }
}
```

### 4. Crear el Module y registrarlo

```ts
// src/modules/mi-modulo/mi-modulo.module.ts
import { Module } from '@nestjs/common';
import { MiModuloController } from './controllers/mi-modulo.controller';
import { MiModuloService } from './services/mi-modulo.service';

@Module({
  controllers: [MiModuloController],
  providers: [MiModuloService],
})
export class MiModuloModule {}
```

Luego importarlo en `src/app.module.ts`:

```ts
imports: [
  // ... otros modulos
  MiModuloModule,
],
```

---

## Entidades y Migraciones

### Que es una entidad?

Una entidad es una clase TypeScript que representa una tabla en la base de datos. Cada propiedad de la clase es una columna de la tabla. Se crean en `src/database/entities/`.

```ts
// src/database/entities/product.entity.ts
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ default: true, name: 'is_active' })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
```

Despues de crear la entidad, exportarla en `src/database/entities/index.ts`:

```ts
export { User } from './user.entity';
export { Product } from './product.entity';
```

### Que es una migracion?

Una migracion es un archivo que describe un cambio en la estructura de la base de datos (crear tabla, agregar columna, crear indice, etc.). Las migraciones permiten:

- **Versionar** la base de datos junto con el codigo.
- **Reproducir** la misma estructura en cualquier entorno (desarrollo, staging, produccion).
- **Revertir** cambios si algo sale mal.

Cada migracion tiene dos metodos:
- `up()`: aplica el cambio (por ejemplo, crea una tabla).
- `down()`: revierte el cambio (por ejemplo, elimina la tabla).

### Crear una migracion

Cuando creas o modificas una entidad, el comando de generar migracion compara automaticamente todas las entidades contra el estado actual de la base de datos y genera el archivo con los cambios necesarios:

```bash
pnpm migration:gen --name=CreateProductsTable
```

Esto crea un archivo en `src/database/migrations/` con el timestamp y el nombre que le pasaste (por ejemplo `1774714508423-CreateProductsTable.ts`). No hace falta especificar la ruta, solo el nombre.

### Ejecutar migraciones

```bash
# Ejecutar todas las migraciones pendientes
pnpm migration:run

# Ver el estado de las migraciones (cuales se ejecutaron y cuales estan pendientes)
pnpm migration:show

# Revertir la ultima migracion ejecutada
pnpm migration:revert
```

---

## Manejo de errores

La API tiene un sistema de manejo de errores global. Ninguna excepcion no controlada va a tirar abajo el servidor, siempre se devuelve una respuesta JSON con el formato:

```json
{
  "statusCode": 401,
  "message": "Contrasena incorrecta",
  "error": "Internal Server Error",
  "timestamp": "2026-03-28T15:30:00.000Z",
  "path": "/auth/login"
}
```

### Como usar el ErrorService

El `ErrorService` esta disponible globalmente. Solo hay que inyectarlo en el constructor del service:

```ts
import { ErrorService } from '../../../common/services/error.service';
import { ERROR_MESSAGES } from '../../../constants';

@Injectable()
export class MiService {
  constructor(private readonly errorService: ErrorService) {}

  async miMetodo() {
    // Errores con mensajes predefinidos
    this.errorService.notFound(ERROR_MESSAGES.USER_NOT_FOUND);
    this.errorService.unauthorized(ERROR_MESSAGES.INCORRECT_PASSWORD);
    this.errorService.conflict(ERROR_MESSAGES.USER_ALREADY_EXISTS);
    this.errorService.badRequest(ERROR_MESSAGES.VALIDATION_ERROR);
    this.errorService.forbidden(ERROR_MESSAGES.FORBIDDEN);

    // Errores con mensaje custom
    this.errorService.notFound('El producto no existe');
    this.errorService.badRequest('El campo email es obligatorio');
  }
}
```

### Mensajes de error disponibles

Los mensajes predefinidos estan en `src/constants/error-messages.ts`. Se pueden agregar mas segun se necesite:

| Constante | Mensaje |
|---|---|
| `INVALID_CREDENTIALS` | Credenciales invalidas |
| `INCORRECT_PASSWORD` | Contrasena incorrecta |
| `USER_NOT_FOUND` | Usuario no encontrado |
| `USER_ALREADY_EXISTS` | El usuario ya existe |
| `UNAUTHORIZED` | No autorizado |
| `TOKEN_EXPIRED` | El token ha expirado |
| `INVALID_TOKEN` | Token invalido |
| `NOT_FOUND` | Recurso no encontrado |
| `BAD_REQUEST` | Solicitud invalida |
| `FORBIDDEN` | Acceso denegado |
| `CONFLICT` | Conflicto con el estado actual del recurso |

---

## Conventional Commits

Este proyecto usa [Conventional Commits](https://www.conventionalcommits.org/). Los mensajes de commit deben seguir el formato:

```
tipo(scope opcional): descripcion
```

### Tipos permitidos

| Tipo | Cuando usarlo |
|---|---|
| `feat` | Nueva funcionalidad |
| `fix` | Correccion de un bug |
| `docs` | Cambios en documentacion |
| `style` | Cambios de formato (espacios, comillas, etc.) |
| `refactor` | Refactorizacion de codigo sin cambiar funcionalidad |
| `perf` | Mejora de rendimiento |
| `test` | Agregar o modificar tests |
| `chore` | Tareas de mantenimiento (deps, config, etc.) |
| `ci` | Cambios en CI/CD |

### Ejemplos

```bash
git commit -m "feat: add user registration endpoint"
git commit -m "fix: validate email before login"
git commit -m "refactor(auth): extract token logic to service"
```

Los hooks de Husky validan automaticamente el formato del mensaje antes de permitir el commit.

---

## Swagger

La documentacion de la API se genera automaticamente desde los decoradores en controllers y DTOs. Esta disponible en:

```
http://localhost:5001/api/docs
```

Para documentar un endpoint usar los decoradores de `@nestjs/swagger`:

```ts
@ApiTags('Nombre del modulo')       // Agrupa endpoints en Swagger
@ApiOperation({ summary: '...' })   // Describe el endpoint
@ApiProperty({ example: '...' })    // Documenta campos del DTO
```
