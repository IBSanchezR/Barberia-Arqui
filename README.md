<<<<<<< HEAD
# 🪒 Barbería Clásica — Proyecto de Arquitectura de Software

App web para gestionar una barbería: reservar citas, ver servicios y barberos,
y administrar la agenda. Construida con **arquitectura hexagonal**.

| Capa      | Tecnología                                   |
| --------- | -------------------------------------------- |
| Frontend  | Next.js 14 + React + TypeScript + Tailwind   |
| Backend   | NestJS (Hexagonal) + TypeORM                 |
| Base datos| PostgreSQL                                   |

> 📐 La explicación de arquitectura y los diagramas C4 están en [`docs/`](docs/00-arquitectura.md).

## Estructura del proyecto

```
.
├── backend/                # API NestJS (arquitectura hexagonal)
│   └── src/
│       ├── modules/        # barbers · services · appointments
│       │   └── <módulo>/
│       │       ├── domain/         # entidades + puertos (núcleo)
│       │       ├── application/    # casos de uso
│       │       └── infrastructure/ # controllers HTTP + repos TypeORM
│       ├── shared/         # excepciones de dominio + filtro HTTP
│       └── config/         # configuración de base de datos
├── frontend/               # Next.js (App Router)
│   └── src/
│       ├── app/            # páginas: home, services, barbers, book, appointments
│       ├── components/     # navbar, footer
│       └── lib/            # cliente de API, tipos, formato
├── docs/                   # arquitectura + diagramas C4 + imagen SVG
└── docker-compose.yml      # PostgreSQL para desarrollo local
```

## Requisitos

- Node.js 20+ (probado con 22)
- Docker (para PostgreSQL) **o** un PostgreSQL local

## Puesta en marcha (3 pasos)

### 1) Base de datos

Con Docker (recomendado):

```bash
docker compose up -d
```

Esto levanta PostgreSQL en `localhost:5432` (usuario/clave/db = `barberia`).
Si ya tienes PostgreSQL, crea la base `barberia` y ajusta `backend/.env`.

### 2) Backend

```bash
cd backend
npm install
cp .env.example .env      # en Windows PowerShell: copy .env.example .env
npm run start:dev         # API en http://localhost:3001/api
```

Carga datos de ejemplo (barberos y servicios) en otra terminal:

```bash
cd backend
npm run seed
```

- API REST: `http://localhost:3001/api`
- Documentación Swagger: `http://localhost:3001/api/docs`

### 3) Frontend

```bash
cd frontend
npm install
npm run dev               # Web en http://localhost:3000
```

Abre **http://localhost:3000** 🎉

## Endpoints principales

| Método | Ruta                              | Descripción                         |
| ------ | --------------------------------- | ----------------------------------- |
| GET    | `/api/services`                   | Lista servicios                     |
| GET    | `/api/barbers`                    | Lista barberos                      |
| POST   | `/api/appointments`               | Agenda una cita (valida solapamiento) |
| GET    | `/api/appointments`               | Lista citas                         |
| PATCH  | `/api/appointments/:id/confirm`   | Confirma una cita                   |
| PATCH  | `/api/appointments/:id/complete`  | Marca como completada               |
| PATCH  | `/api/appointments/:id/cancel`    | Cancela una cita                    |

## Despliegue en AWS (referencia para después)

- **Frontend** → AWS Amplify o S3 + CloudFront.
- **Backend** → ECS Fargate o Elastic Beanstalk.
- **Base de datos** → Amazon RDS for PostgreSQL (poner `DB_SYNCHRONIZE=false` y usar migraciones).
=======
# Barberia-Arqui
>>>>>>> cbf457bbcaa5a87dc8def874d15e8c805055763e
