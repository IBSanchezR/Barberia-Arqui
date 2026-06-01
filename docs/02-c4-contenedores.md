# C4 — Nivel 2: Diagrama de Contenedores

Hace zoom dentro del sistema. Muestra las piezas desplegables (contenedores)
y cómo se comunican. Aquí se ve dónde vivirá cada parte en AWS.

```mermaid
C4Container
    title Sistema Barbería — Contenedores

    Person(cliente, "Cliente / Staff", "Usa la barbería desde el navegador.")

    System_Boundary(barberia, "Sistema Barbería") {
        Container(web, "Frontend Web", "Next.js 14 + React + Tailwind", "Interfaz: landing, servicios, barberos, reserva y agenda.")
        Container(api, "Backend API", "NestJS (Arquitectura Hexagonal)", "Expone la API REST y aplica las reglas de negocio.")
        ContainerDb(db, "Base de Datos", "PostgreSQL", "Persiste barberos, servicios y citas.")
    }

    Rel(cliente, web, "Visita", "HTTPS")
    Rel(web, api, "Llama a la API REST", "HTTPS / JSON")
    Rel(api, db, "Lee y escribe", "TCP / SQL (TypeORM)")

    UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")
```

## Mapeo a despliegue en AWS (referencia futura)

| Contenedor    | Tecnología | Despliegue sugerido en AWS                |
| ------------- | ---------- | ----------------------------------------- |
| Frontend Web  | Next.js    | Amplify / S3 + CloudFront / ECS           |
| Backend API   | NestJS     | ECS Fargate / Elastic Beanstalk / EC2     |
| Base de Datos | PostgreSQL | Amazon RDS for PostgreSQL                 |
