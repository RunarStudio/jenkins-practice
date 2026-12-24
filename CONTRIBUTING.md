# Contribuir a Jenkins Practice

Este repo separa **datos del currículo**, **lógica** y **UI** para que puedas enriquecer módulos sin tocar el layout.

## Mapa rápido

| Qué | Dónde |
| --- | --- |
| Tipos del currículo | `src/types/curriculum.ts` |
| Un módulo | `src/data/modules/mN.ts` |
| Registro de módulos | `src/data/modules/index.ts` |
| Casos de «Rompe y arregla» | `src/data/cases/` |
| Índice de búsqueda | `src/data/searchIndex.ts` |
| Generador de Jenkinsfile | `src/lib/jenkinsfileBuilder.ts` |
| Progreso `localStorage` | `src/lib/progress.ts` |
| Tests | `*.test.ts` / `*.test.tsx` junto al código |

## Añadir o editar un módulo

1. Copia `src/data/modules/m1.ts` como plantilla.
2. Mantén el contrato `CurriculumModule`:
   - `summary` con `solves`, `when`, `typicalError`
   - `blocks` cortos (bullets, código opcional)
   - `playground` con toggles
   - **2–3** `challenges` con exactamente una choice `correct: true`
   - `checklist` de 3 ítems
3. Exporta el módulo en `src/data/modules/index.ts` y mételo en `MODULES` en orden.
4. Si el módulo introduce una directiva nueva, añade un hit en `src/data/searchIndex.ts`.
5. Corre `npm test` y `npm run build`.

Los `id` de retos y checklist deben ser únicos (`m10-c1`, `m10-k1`).

## Mini-retos

- `kind: 'fix'`: incluye `brokenJenkinsfile`.
- `kind: 'decision'`: solo prompt + choices.
- Cada choice incorrecta lleva `hint`: una pista de por qué no encaja, sin decir cuál es la buena.
- Que la correcta no sea siempre la más larga; el orden se baraja solo.
- `explanation` dice **por qué**, en 1–3 frases. Sale al acertar.

## Casos de «Rompe y arregla»

Cada caso es una entrada en `src/data/cases/index.ts` y una carpeta con el mismo `id`:

- `roto.jenkinsfile` y `arreglado.jenkinsfile`
- `roto.txt` y `arreglado.txt`: el log de cada uno

Reglas:

- **El log sale de un build real**, no de memoria. Puedes quitar líneas y acortar hashes; marca con `[…]` los cortes largos. Conserva las líneas `[Pipeline] { (Stage)`: de ahí sale la vista de stages.
- `culprits`: el texto completo de las líneas que explican la causa.
- `clues`: pistas para las líneas que engañan. Gana la primera que coincide.
- `fixes`: una sola correcta. Prueba también las incorrectas, para que su `hint` diga lo que pasa de verdad.

## Playground

Los toggles viven en `PLAYGROUND_TOGGLES` (`src/lib/jenkinsfileBuilder.ts`). Si añades uno:

1. Extiende `PlaygroundToggleId` y `PlaygroundToggles`.
2. Actualiza `DEFAULT_TOGGLES` y el generador.
3. Añade un test en `jenkinsfileBuilder.test.ts`.

## Estilo de contenido

- Español, frases cortas, jerarquía clara.
- Términos Jenkins en inglés: `Jenkinsfile`, `agent`, `stage`, `when`.
- Cero nombres de empresa, tokens o hosts reales. Usa `registry.example.com` y credentialsId genéricos.

## UI

No hace falta tocar componentes para un módulo nuevo: `ModulePage` renderiza el schema. Cambia UI solo si el schema se queda corto.
