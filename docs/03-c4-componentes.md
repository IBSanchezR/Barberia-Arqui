# C4 — Nivel 3: Diagrama de Componentes (Backend Hexagonal)

Hace zoom dentro del contenedor **Backend API** y muestra las capas de la
arquitectura hexagonal para el módulo de **Citas** (el más representativo).
Las flechas siempre apuntan **hacia adentro**: la infraestructura depende del
dominio, nunca al revés (Regla de Dependencia).

```mermaid
C4Component
    title Backend API — Componentes del módulo Citas (Hexagonal)

    Container_Boundary(api, "Backend API (NestJS)") {

        Component(controller, "AppointmentController", "Adaptador de entrada (HTTP)", "Recibe peticiones REST y las delega al caso de uso.")
        Component(appService, "AppointmentService", "Capa de Aplicación / Caso de uso", "Orquesta las reglas: valida barbero/servicio y evita solapamientos.")

        Component(domain, "Appointment (Dominio)", "Entidad + reglas", "Calcula fin de cita, máquina de estados y regla anti doble-reserva.")
        Component(portIn, "AppointmentRepository (Puerto)", "Interfaz", "Contrato de persistencia definido por el dominio.")

        Component(repo, "TypeOrmAppointmentRepository", "Adaptador de salida", "Implementa el puerto usando TypeORM.")
        Component(barberPort, "BarberRepository (Puerto)", "Interfaz", "Reutilizado para validar el barbero.")
        Component(servicePort, "ServiceRepository (Puerto)", "Interfaz", "Reutilizado para conocer la duración del servicio.")
    }

    ContainerDb(db, "PostgreSQL", "Base de datos", "Tablas barbers, services, appointments.")

    Rel(controller, appService, "Invoca")
    Rel(appService, domain, "Crea y aplica reglas")
    Rel(appService, portIn, "Usa")
    Rel(appService, barberPort, "Consulta")
    Rel(appService, servicePort, "Consulta")
    Rel(repo, portIn, "Implementa")
    Rel(repo, db, "SQL", "TypeORM")

    UpdateLayoutConfig($c4ShapeInRow="2", $c4BoundaryInRow="1")
```

## Capas (Ports & Adapters)

1. **Dominio** (`domain/`): entidades puras con las reglas de negocio. No conoce
   NestJS, TypeORM ni HTTP. Define los **puertos** (interfaces de repositorio).
2. **Aplicación** (`application/`): casos de uso que orquestan el dominio a
   través de los puertos.
3. **Infraestructura** (`infrastructure/`): **adaptadores** que conectan el mundo
   exterior con la aplicación — controladores HTTP (entrada) y repositorios
   TypeORM (salida).
