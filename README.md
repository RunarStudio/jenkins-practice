# Jenkins Practice

Laboratorio interactivo en español para developers que ya conocen Jenkins y ahora operan CI/CD como DevOps.

Salta a cualquier módulo, busca directivas con `Ctrl+K`, construye un `Jenkinsfile` en el playground y cierra mini-retos. El progreso vive en `localStorage`.

Contenido genérico, inspirado en los [tutoriales oficiales de Jenkins](https://www.jenkins.io/doc/tutorials/). Los términos técnicos (`Jenkinsfile`, `agent`, `withCredentials`, `Multibranch`, `Shared Library`, `Replay`) se mantienen en inglés.

## Stack

- Vite + React + TypeScript
- Tailwind CSS
- Vitest + Testing Library
- SPA estática, sin backend

## Scripts

```bash
npm install
npm run dev
npm test
npm run build
```

La preview de producción:

```bash
npm run preview
```

## Currículo

1. Arquitectura Controller / Agents & Docker Agents
2. Declarative `Jenkinsfile` al grano
3. Velocidad: `parallel`, `matrix`, caching y concurrencia
4. Credenciales y secretos
5. Multibranch Pipelines, PRs y Webhooks
6. Shared Libraries (`vars/` & `src/`)
7. Recetas por stack (Node, Python, Maven, Docker)
8. Debugging y afinado (`Replay`, `logRotator`, `cleanWs`)
9. Mapa de migración CI/CD → Jenkins

## Rompe y arregla

Seis builds en rojo con su log real. Toca la línea culpable, elige el arreglo y mira cómo el build se pone en verde. Se guarda qué casos has resuelto.

## Colaborar

Lee [CONTRIBUTING.md](./CONTRIBUTING.md) para añadir módulos, retos o tips de búsqueda.
