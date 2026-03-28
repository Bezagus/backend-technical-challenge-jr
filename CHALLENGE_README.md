> [Setup del Proyecto](README.md) | **[Consigna del Challenge](CHALLENGE_README.md)** | [Recomendaciones](RECOMMENDATIONS.md)

# Backend Technical Challenge - Junior Developer (NestJS + DDD)

## 🚀 Introducción
El objetivo de esta prueba es evaluar tus habilidades para construir una API robusta y escalable utilizando **NestJS**. Se pondrá especial énfasis en la aplicación de principios de **Arquitectura Limpia (Clean Architecture)** y **Domain-Driven Design (DDD)**, junto con el manejo profesional de persistencia y caché.

## 🛠️ Stack Tecnológico
* **Framework:** [NestJS](https://nestjs.com/) (TypeScript).
* **Base de Datos:** PostgreSQL.
* **ORM:** TypeORM (Uso de **Migraciones** obligatorio).
* **Caché:** Redis.
* **Documentación:** Swagger (`@nestjs/swagger`).

---

## 🏛️ Arquitectura y Diseño
Se requiere que el proyecto siga los principios de **Arquitectura Limpia** y **DDD**. La estructura de carpetas debe reflejar claramente la separación de responsabilidades:

1.  **Domain:** Entidades de dominio, interfaces de repositorios y lógica de negocio pura.
2.  **Application:** Casos de uso (Use Cases), DTOs y servicios de aplicación.
3.  **Infrastructure:** Implementaciones concretas de TypeORM (Entities, Repositories), Redis, consumo de APIs externas (PokeAPI), controladores y módulos de NestJS.

---

## 📋 Requerimientos Funcionales

### 1. Autenticación y Usuarios
Implementar un módulo de `Auth` (siguiendo las capas mencionadas):
* **POST `/auth/register`**: Registro de usuarios con contraseña hasheada.
* **POST `/auth/login`**: Generación de **JWT**.
* **POST `/auth/reset-password`**: Simulación de cambio de contraseña.
* **Seguridad:** Los endpoints de Pokémon deben estar protegidos por un `AuthGuard`.

### 2. Persistencia con TypeORM (Migrations)
* No se permite el uso de `synchronize: true` en TypeORM para producción/desarrollo avanzado.
* Es obligatorio el uso de **Migraciones** para la creación de las tablas de Usuario y Pokémon.

### 3. Gestión de Pokémon (Módulo Pokemon)

#### **GET `/pokemon`**
Retorna una lista combinada de la PokeAPI y la base de datos local.
* **Estructura de Respuesta:**
    ```json
    {
      "data": [ ... ],
      "metadata": {
        "total": number,
        "source": "cache" | "database/api",
        "timestamp": "ISO Date"
      }
    }
    ```
* **Estrategia de Caché (Redis):** Implementar el patrón **Cache-Aside**. Verificar existencia en Redis antes de consultar las fuentes de datos. TTL sugerido: 5 minutos.

#### **POST `/pokemon`**
* Crear un Pokémon en PostgreSQL.
* **Consistencia:** Al crear un registro, se debe invalidar (borrar) la caché de Redis para garantizar que los datos del listado sean veraces.

---

## 📖 Documentación
La API debe estar documentada con **Swagger** en la ruta `/api/docs`. Se evaluará el uso de decoradores para definir esquemas y respuestas de error.

---

## ⚖️ Criterios de Evaluación
1.  **Arquitectura:** Separación efectiva entre capas (que la lógica de dominio no dependa de TypeORM o NestJS).
2.  **DDD:** Uso de entidades, objetos de valor (opcional para Jr) y repositorios definidos por interfaces.
3.  **TypeORM:** Correcta configuración y ejecución de migraciones.
4.  **Validación:** Uso de `class-validator` y `Pipes`.
5.  **Clean Code:** Nombramiento semántico y manejo de errores mediante excepciones personalizadas.

---

## 🏁 Instrucciones de Entrega
1.  Subir un Pull Request apuntando a la rama `main`.
