# Arquitectura del Sistema Barbería

## Estilo arquitectónico elegido: **Hexagonal (Ports & Adapters)** sobre un **monolito modular**

### ¿Por qué hexagonal y no microservicios?

| Criterio | Hexagonal (elegido) | Microservicios |
| --- | --- | --- |
| Complejidad operativa | Baja (un solo despliegue) | Alta (red, service discovery, observabilidad) |
| Tamaño del proyecto | Ideal para una barbería | Sobre-ingeniería |
| Despliegue en AWS | 1 backend + 1 RDS | Múltiples servicios + orquestación |
| Testabilidad | Excelente (dominio aislado) | Buena pero costosa |
| Demostración académica | Clean Architecture clara | Difícil de mostrar en alcance pequeño |

La arquitectura hexagonal **aísla las reglas de negocio** (dominio) de los
detalles técnicos (base de datos, framework web). El dominio define **puertos**
(interfaces) y la infraestructura provee **adaptadores** (implementaciones).
Esto permite cambiar PostgreSQL por otro motor, o REST por GraphQL, sin tocar
las reglas de negocio.

> **Regla de Dependencia:** el código de afuera (infraestructura) depende del de
> adentro (dominio). Nunca al revés.

![Arquitectura Hexagonal](arquitectura-hexagonal.svg)

## Vista en capas (dependencias)

```mermaid
flowchart TD
    subgraph IN["Adaptadores de Entrada"]
        FE["Frontend Next.js"]
        HTTP["Controllers REST (NestJS)"]
    end
    subgraph APP["Capa de Aplicación"]
        UC["Casos de uso / Servicios de aplicación"]
    end
    subgraph DOM["Dominio (núcleo)"]
        ENT["Entidades + Reglas"]
        PORT["Puertos (interfaces de repositorio)"]
    end
    subgraph OUT["Adaptadores de Salida"]
        REPO["Repositorios TypeORM"]
        DB[("PostgreSQL")]
    end

    FE -->|REST/JSON| HTTP
    HTTP --> UC
    UC --> ENT
    UC --> PORT
    REPO -. implementa .-> PORT
    UC --> REPO
    REPO --> DB
```

## Modelo de datos

```mermaid
erDiagram
    BARBER ||--o{ APPOINTMENT : "atiende"
    SERVICE ||--o{ APPOINTMENT : "se reserva en"

    BARBER {
        uuid id PK
        string name
        string specialty
        string photoUrl
        bool active
    }
    SERVICE {
        uuid id PK
        string name
        string description
        int priceCents
        int durationMin
        bool active
    }
    APPOINTMENT {
        uuid id PK
        string customerName
        string customerPhone
        uuid barberId FK
        uuid serviceId FK
        timestamptz startsAt
        timestamptz endsAt
        string status
        string notes
    }
```

## Reglas de negocio (en el dominio)

- La **hora de fin** se calcula automáticamente: `startsAt + service.durationMin`.
- **No hay doble reserva**: un barbero no puede tener dos citas solapadas.
- No se puede reservar **en el pasado**.
- No se puede reservar con barbero o servicio **inactivo**.
- **Máquina de estados** de la cita:
  `PENDING → CONFIRMED → COMPLETED`, y `CANCELLED` desde PENDING/CONFIRMED.

## Diagramas C4

1. [Nivel 1 — Contexto](01-c4-contexto.md)
2. [Nivel 2 — Contenedores](02-c4-contenedores.md)
3. [Nivel 3 — Componentes (backend hexagonal)](03-c4-componentes.md)

> Los diagramas usan **Mermaid** y se renderizan directamente en GitHub o en
> VS Code (extensión *Markdown Preview Mermaid Support*).
