# Vocacional

Aplicación full-stack con Next.js (App Router) en un único proyecto: monolito modular con frontend, backend y código compartido separados por carpetas.

## Requisitos

- Node.js 24+
- pnpm 11+
- PostgreSQL 16+
- Google Chrome (lo usa Playwright para las pruebas e2e)

## Puesta en marcha

```bash
pnpm install
cp .env.example .env.local   # completa DATABASE_URL
createdb -U postgres vocacional   # crea la base (pide la contraseña de postgres)
pnpm db:migrate              # crea las tablas
pnpm dev                     # http://localhost:3000
```

### Base de datos local de desarrollo (opcional)

En lugar de usar el Postgres del sistema, se puede usar una instancia propia del proyecto en `.data/postgres` (ignorada por git, puerto 5433, solo acepta conexiones de `localhost`):

```bash
initdb -D .data/postgres -U vocacional --auth=trust -E UTF8 --locale=C   # solo la primera vez
pnpm db:start
createdb -h localhost -p 5433 -U vocacional vocacional                   # solo la primera vez
# .env.local → DATABASE_URL=postgres://vocacional@localhost:5433/vocacional
pnpm db:migrate
```

`pnpm db:stop` la detiene. Después de reiniciar el equipo hay que volver a ejecutar `pnpm db:start`.

Comprobación de salud: `GET /api/health` responde `200` si la base de datos está disponible y `503` si no.

## Scripts

| Script                            | Uso                                  |
| --------------------------------- | ------------------------------------ |
| `pnpm dev` / `build` / `start`    | Desarrollo, compilación y producción |
| `pnpm lint` / `typecheck`         | ESLint y TypeScript                  |
| `pnpm format` / `format:check`    | Prettier                             |
| `pnpm test` / `test:watch`        | Pruebas unitarias (Vitest)           |
| `pnpm test:e2e`                   | Pruebas end-to-end (Playwright)      |
| `pnpm db:generate` / `db:migrate` | Migraciones con Drizzle Kit          |
| `pnpm db:studio`                  | Explorador de la base de datos       |

## Estructura

```text
src/
├── app/        # Rutas, layouts y Route Handlers (puntos de entrada)
├── frontend/   # Componentes, hooks y lógica de presentación
├── backend/    # Configuración, base de datos y módulos de negocio (server-only)
└── shared/     # Tipos, esquemas y utilidades usables en ambos lados
tests/
├── unit/       # Vitest
└── e2e/        # Playwright
```
