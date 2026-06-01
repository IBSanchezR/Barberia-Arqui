# C4 — Nivel 1: Diagrama de Contexto

Muestra el sistema de la barbería y quién lo usa. Es la vista más alta:
qué es el sistema y con qué actores/sistemas externos interactúa.

```mermaid
C4Context
    title Sistema de Gestión de Barbería — Contexto

    Person(cliente, "Cliente", "Reserva cortes y consulta servicios y barberos.")
    Person(staff, "Barbero / Administrador", "Gestiona la agenda, confirma y completa citas.")

    System(barberia, "Sistema Barbería", "Web app para reservar citas, ver servicios y barberos, y administrar la agenda.")

    System_Ext(navegador, "Navegador Web", "Chrome, Edge, Safari, móvil.")

    Rel(cliente, navegador, "Usa")
    Rel(staff, navegador, "Usa")
    Rel(navegador, barberia, "Reserva y consulta", "HTTPS")

    UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")
```

## Resumen

- **Cliente**: reserva su cita en línea, ve servicios (precio y duración) y elige barbero.
- **Barbero/Admin**: revisa la agenda, confirma, completa o cancela citas.
- **Sistema Barbería**: el producto que estamos construyendo (frontend + backend + base de datos).
