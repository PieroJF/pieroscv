# Recruiter project pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development when subagent tools are available. Only in a separate session without subagent tools, use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give every one of the 19 projects a shareable page that explains Piero’s contribution and lets a recruiter explore the evidence without opening GitHub.

**Architecture:** Astro generates 17 pages from a typed story catalogue and two dedicated pages for Atelier and Moose. Native controls enhance pre-rendered comparisons. One pure route resolver serves the index, featured cards, CV, cross-links and metadata.

**Tech Stack:** Existing Astro 7, TypeScript, Tailwind CSS v4, local fonts, Vitest, Playwright, axe and Cloudflare static assets. Use Node >=22.12.0 and the committed npm lockfile.

**Spec:** [docs/superpowers/specs/2026-12-22-project-pages-design.md](../specs/2026-12-22-project-pages-design.md)

## Global Constraints

- Una URL por caso y un índice, conservando el blog. Evitar duplicar artículos. Las 19 fichas siguen disponibles durante la migración.
- Generación estática en Astro siguiendo el blog. Una plantilla compartida para 17 páginas y dos rutas especiales, Moose y Atelier. Excluir las dos especiales de la generación común. Atelier debe tener una variante pública segura antes de enlazarla.
- Mantener `slug` como ancla histórica y definir un único resolver de ruta canónica. Usar el nombre de la ficha salvo la excepción explícita `moose-navigation` a `clearpath-moose`. Inicio, CV, listado, páginas relacionadas, metadatos y sitemap comparten el resolver. Las referencias externas no duplican el enlace principal. Retirar autorreferencias de Moose y Atelier. Resolver el vínculo relacionado del asistente por identificador para abrir `/projects/bora-pms/`. Reservar `#bora-pms` para el índice y los vínculos antiguos.
- Conservar el catálogo tipado. Asociar por identificador el problema, contribución personal, contexto, resultado, prueba, limitación, estados de la demo, texto alternativo, fuentes públicas y enlaces opcionales. Exigir unicidad y cobertura al compilar. Los casos sin repositorio omiten GitHub. Las fuentes privadas quedan fuera del repositorio y del paquete entregado al navegador.
- Enlaces HTML directos desde los siete destacados, los 19 títulos y los cuatro enlaces del CV. Conservar todos los destinos antiguos del índice. Si hay filtro activo, asociar área válida y búsqueda a la entrada de historial concreta que nació en el índice filtrado. Conservarla al recargar esa entrada. Una visita independiente desde inicio, CV u otro caso debe ignorar cualquier estado anterior. Si faltan scripts o almacenamiento, usar el enlace HTML al ancla del índice.
- Conservar `area`, `q`, recuento y resultado vacío. Indexar texto relevante de los detalles sin obligar a mostrarlo. Al pedir una ficha excluida, limpiar los parámetros incompatibles y actualizar la vista en la misma operación. Probar «camera wrist», atrás y adelante, recarga, sin resultados y salto al PMS. Restituir foco y posición al volver. Comprobar también Robotics + moose → mapa → inicio → mapa → volver. Esta segunda visita debe mostrar el índice sin filtros anteriores.
- Inglés británico, títulos comprensibles y comparaciones de dos estados, salvo cuatro ángulos en Atelier y el visor de Moose. **⚠ Supuesto de diseño.** El número de opciones en el PDF es orientativo para la web. Priorizar evidencia real sobre decoración.
- Solo datos demostrativos locales, predefinidos, sin entradas libres, accesos de clientes, cargas de documentos ni llamadas a modelos. Presentar el caso empresarial como ilustración. La revisión del material nuevo de Atelier se separa del resto del catálogo. Publicar únicamente la variante sintética y material previamente divulgado mientras falte autorización para otras vistas.
- Mostrar un resultado completo sin scripts. Activar controles tras inicializarlos. Acompañar medios con texto y conservar imagen o explicación ante fallos de vídeo, lienzo o datos. Ausencia de fuentes opcionales no deja enlaces vacíos. Un slug desconocido devuelve 404. Datos inválidos o una URL repetida fallan en compilación.
- Botones, enlaces y grupos de selección nativos, indicadores de foco, lectura de cambios, pie de imagen y textos alternativos. Sin movimiento forzado. Ofrecer tabla o texto equivalente. Objetivo táctil de 44 px. Respetar movimiento reducido y Escape, mantener el foco al cerrar.
- Reutilizar Astro, tipografías locales, imágenes adaptativas, galería y Worker estático. Diferir vídeos y mapas al caso pertinente. Sin servicio de pago ni dependencia de GitHub en tiempo de lectura. Comparar transferencias del índice con las de la revisión base bajo iguales condiciones. Evitar descargar vídeo completo antes de reproducir. No asumir coste de alojamiento nulo.
- Una URL canónica, título, descripción y vista previa por caso, sin filtros. Evaluar rutas con la analítica existente si está activa. **⚠ Supuesto de diseño.** No registrar el texto de búsqueda, datos de demostración ni identidad. La visita a una URL no prueba interés ni conversión.
- Validar en entorno local y de revisión antes de cualquier publicación. Conservar el trabajo de Atelier aparte y evitar que un push accidental active Workers Builds. Revertir únicamente la revisión de navegación si falla. Mantener los slugs originales y el mapa de Moose. La aprobación del diseño no publica archivos.
- En 320, 390, 768, 1024 y 1440 px, comprobar lectura sin solapamientos, regreso visible y controles usables. Recorrer con teclado, movimiento reducido, scripts desactivados y multimedia indisponible. Revisar WCAG 2.2 AA con pruebas automatizadas y manuales.
- Verificar las cifras frente a su fuente y recorrer todos los escenarios sin ejecutar operaciones reales. Distinguir ensayo físico, simulación, ejemplo ficticio y observación histórica. Comprobar el contenido empaquetado y las vistas previas sociales.

---

## Base de ejecución y alcance

Una funcionalidad de extremo a extremo. Datos, páginas, navegación y regresiones comparten el contrato de rutas. Cada tarea deja un cambio local verificable. No conectar los accesos de inicio e índice hasta que las 19 páginas estén presentes. Conservar el blog y el PDF del CV.

Base de producto auditada `7c3d6340812d362b824b1eb11f2a187a22504678`. Para ejecutar, usar el commit local que añade este plan y la especificación. Verificar **antes** de crear el árbol de trabajo aislado. Ejecutar los bloques de terminal en Git Bash desde la raíz del repositorio. No usar el checkout con los cambios locales de Atelier como destino de implementación.

```bash
plan=docs/superpowers/plans/2026-12-22-project-pages.md
spec=docs/superpowers/specs/2026-12-22-project-pages-design.md
base=$(git log -1 --format=%H -- "$plan")
test -n "$base" &&
git merge-base --is-ancestor 7c3d6340812d362b824b1eb11f2a187a22504678 "$base" &&
git cat-file -e "$base:$plan" && git cat-file -e "$base:$spec" &&
git diff --quiet "$base" -- "$plan" "$spec" &&
git diff --quiet 7c3d634 "$base" -- src public tests package.json package-lock.json astro.config.mjs &&
git worktree add -b feature/project-pages ../pieroscv-project-pages "$base"
```

Si algún control falla, no copiar documentos o capturas desde el checkout antiguo. Reconciliar el cambio con la especificación y repetir la comprobación. Si el árbol de ejecución ya existe, contrastar ambos documentos y la ascendencia en ese árbol antes de continuar. Mantener los dos documentos idénticos a su base durante la creación del árbol. Llevar el seguimiento de tareas fuera de los archivos de producto.

En el árbol nuevo, comprobar que el puerto 4321 está libre. Playwright reutiliza el servidor local si existe y eso puede falsear el resultado. Registrar una referencia inicial antes de la primera edición.

```bash
cd ../pieroscv-project-pages
node --version
npm ci
npx playwright install chromium
npm run astro -- check
npm run build
npm run test:unit
npx playwright test --grep-invert 'visual:'
```

Para la referencia de transferencia, ejecutar `npm run preview`, abrir `http://localhost:4321/projects/` en Chromium a 390 × 844 con movimiento reducido, caché desactivada y red sin limitación. Recargar desde el inicio, esperar a que finalicen las descargas y registrar bytes transferidos, solicitudes y medios en la pestaña de red. Detener solo ese servidor. Repetir con el mismo perfil al final. En pruebas nuevas utilizar navegación, teclado, atributos, capturas y roles. No inyectar scripts en la página. Conservar los controles de regresión existentes.

## Mapa de archivos y dependencias

| Tarea | Archivos de producto | Responsabilidad |
| --- | --- | --- |
| 1 | `src/lib/project-routes.ts` | Resolver enlaces sin importar imágenes en Node. |
| 2 | `src/data/projects.ts` y los tres artículos indicados abajo | Alinear cifras y afirmaciones con las fuentes. |
| 3 | `src/data/stories.ts`, `src/lib/story.ts` | Contenido verificable, tipos, estados, cobertura y referencias cruzadas. |
| 4 | `src/components/ProjectEvidence.astro`, `src/components/ProjectStory.astro`, `src/pages/projects/[slug].astro` | Generar 17 destinos y demostrar sus resultados con y sin JS. |
| 5 | `src/pages/projects/atelier-metrology.astro`, `src/components/ArcStudy.astro` | Divulgar solo los resultados aprobados y las cuatro figuras ya públicas. |
| 6 | `src/pages/projects/clearpath-moose.astro`, `src/lib/moose-viewer.js`, `src/styles/moose.css` | Conservar visor y descargas. Habilitar inspección y regreso en móvil y teclado. |
| 7 | `src/components/{Featured,ProjectCard,ProjectGallery}.astro`, `src/data/profile.ts`, `src/pages/projects.astro`, `src/styles/global.css` | Acceso al detalle, catálogo conciso, búsqueda compatible y galería independiente. |
| 8 | `src/lib/project-return.ts`, `src/pages/projects.astro`, `src/components/ProjectStory.astro`, `src/pages/projects/clearpath-moose.astro`, `src/layouts/Base.astro` | Regreso por entrada de historial y protección de la búsqueda. |
| 9 | `scripts/project-previews.mjs`, `public/og/projects/*.png`, `src/components/ProjectStory.astro`, `src/layouts/Base.astro`, `tests/e2e/project-pages.spec.ts` | Vistas previas, metadatos y control del paquete público. |
| 10 | `tests/e2e/{project-pages,a11y,visual}.spec.ts`, sus imágenes de referencia y `README.md` | Accesibilidad, controles visuales y mantenimiento. |

Secuencia recomendada 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10. La 6 se puede preparar en paralelo con 4 y 5 después de la 3, en archivos distintos. Un único responsable integra las pruebas y las capturas. En cada tarea repetir el ciclo rojo y verde tras corregir cualquier fallo. Los commits son locales. No activar la automatización de publicación ni modificar el checkout de origen.

### Task 1: Canonical project identity

**Files:**
- Create: `src/lib/project-routes.ts`
- Test: `tests/unit/project-routes.test.ts`

**Interfaces:**
- Consumes: `Project.slug: string`, the historical fragment ID.
- Produces: `routeName(id: string): string`, `projectHref(id: string): string`, `indexHref(id: string): string` and `isShared(id: string): boolean`.

- [ ] **Step 1: Write the failing identity test.**

```ts
import { expect, test } from 'vitest';
import { indexHref, isShared, projectHref, routeName } from '../../src/lib/project-routes';

test('separates public names from legacy fragments', () => {
  expect(projectHref('moose-navigation')).toBe('/projects/clearpath-moose/');
  expect(indexHref('moose-navigation')).toBe('/projects/#moose-navigation');
  expect(projectHref('bora-pms')).toBe('/projects/bora-pms/');
  expect(routeName('atelier-metrology')).toBe('atelier-metrology');
  expect(['moose-navigation','atelier-metrology','bora-pms'].filter(isShared)).toEqual(['bora-pms']);
  expect(() => routeName('two words')).toThrow();
});
```

- [ ] **Step 2: Run** `npm run test:unit -- tests/unit/project-routes.test.ts`. Expect an unresolved import.
- [ ] **Step 3: Implement the asset-free module.**

```ts
export function routeName(id: string): string {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error('Invalid project ID: ' + id);
  return id === 'moose-navigation' ? 'clearpath-moose' : id;
}
export const projectHref = (id: string) => '/projects/' + routeName(id) + '/';
export const indexHref = (id: string) => '/projects/#' + id;
export const isShared = (id: string) => !['moose-navigation','atelier-metrology'].includes(id);
```

- [ ] **Step 4: Run** `npm run test:unit`. Expect all unit tests to pass.
- [ ] **Step 5: Commit.**

```bash
git add src/lib/project-routes.ts tests/unit/project-routes.test.ts
git commit -m "feat: separate project URLs from historical anchors"
```

### Task 2: Correct evidence at its source

**Files:**
- Modify: `src/data/projects.ts`, `src/content/blog/qarm-camera-calibration-debugging.mdx`, `src/content/blog/qarm-fruit-sorting.mdx`, `src/content/blog/lattice-planning-comparison.mdx`
- Test: `tests/e2e/evidence-copy.spec.ts`

**Interfaces:**
- Consumes: `Project.summary: string`, `Project.detail: string` and MDX frontmatter.
- Produces: unchanged types, calibrated claims, unchanged titles used by routing and existing tests except the calibration notes heading.

- [ ] **Step 1: Assert the published prose independently of the card layout.**

```ts
import { expect, test } from '@playwright/test';

test('keeps the calibration residual distinct from the failed pick', async ({page}) => {
  for (const slug of ['qarm-fruit-sorting','qarm-camera-calibration-debugging']) {
    await page.goto('/blog/' + slug + '/');
    await expect(page.locator('main')).toContainText('maximum residual of 44.8 mm');
    await expect(page.locator('main')).toContainText('0.0002 mm');
  }
  await page.goto('/blog/lattice-planning-comparison/');
  await expect(page.locator('main')).not.toContainText('winning path');
  await expect(page.locator('main')).toContainText('2.8');
  await page.goto('/projects/');
  await expect(page.locator('main')).not.toContainText('missed by 44.8 mm');
  await expect(page.locator('main')).not.toContainText('52 test cases');
});
```

- [ ] **Step 2: Run** `npm run build && npx playwright test evidence-copy.spec.ts`. Expect the missing residual phrase.
- [ ] **Step 3: Replace just the indicated fields in the three catalogue records.** Retain IDs, titles, links, stack, media and flags.

```ts
// qarm-fruit-sorting / summary
summary: 'Our first grasp failed. I worked on wrist camera calibration and tuned the detector. Our team checked the results against the fruit in each basket.',
// closed-title / detail
detail: 'The plugin waits for the reply to finish, verifies the rename and checks the active session again. I tested session switches, competing requests and failed renames.',
// lattice-planning / summary
summary: 'I implemented three motion planners for a differential-drive robot, generated trajectories and added optional YAML export for Nav2.',
```

- [ ] **Step 4: Edit the calibration article.** Replace the first two frontmatter fields and the entire opening paragraph below “The pick that missed”. In the introduction replace “sorting 14 fruits into 3 baskets” with “built to sort fruit into three baskets”.

```mdx
title: "When the QArm closed on air"
description: "I checked the wrist camera calibration, corner order and timing after our first pick failed."
```

```mdx
On 21 April 2026, the gripper closed on air. A four-point calibration refit had a
maximum residual of 44.8 mm. We observed the failed grasp without measuring its
distance from the fruit. Our 0.0002 mm result came from a numerical round trip
through the same kinematic model.
```

- [ ] **Step 5: Keep “Sub-micrometer IK” in the other QArm title.** Replace the sentence beginning “In the lab”, the two sentences from “Shift the target” through “decimal place”, and the closing paragraph respectively. The [lab record](https://github.com/PieroJF/Robot-qarm-fruit-sorting/blob/master/docs/SPRINT_REPORT_2026-04-21.md#L49-L54) documents the calibration refit.

```mdx
A four-point calibration refit had a maximum residual of 44.8 mm.

A target can be in the wrong place even when both calculations agree.

Our [14-piece demonstration](https://www.youtube.com/watch?v=Ie2_2Y-FOgI) shows the three baskets.
In two separate standard trials we sorted 13 of 14 and 13 of 13 pieces.
One piece was missing from the second setup. With the harder layout we sorted 7 of 14.
You can [read the solver on GitHub](https://github.com/PieroJF/Robot-qarm-fruit-sorting/blob/master/python/qarm_kinematics.py).
```

- [ ] **Step 6: In the planning article replace the opening paragraph and the claim beginning “A* with an admissible heuristic”.** In the trajectory paragraph change “resamples the winning path” to “resamples the selected path”. Keep the scale, angular velocity and live-node limitations.

```mdx
I implemented A*, RRT and PRM on one obstacle map. While documenting the study I
found that the planners interpreted the endpoints at different scales. That made
the results unsuitable for ranking the three methods.

A* searches this lattice for a feasible route between the obstacles.
```

- [ ] **Step 7: Run** `npm run build && npx playwright test evidence-copy.spec.ts blog.spec.ts blog-figures.spec.ts`. Expect green. Review the blog headings and RSS descriptions. Capture the intentional visual differences in Task 10.
- [ ] **Step 8: Commit.**

```bash
git add src/data/projects.ts src/content/blog/{qarm-camera-calibration-debugging,qarm-fruit-sorting,lattice-planning-comparison}.mdx tests/e2e/evidence-copy.spec.ts
git commit -m "fix: distinguish measured results from numerical checks and demonstrations"
```
### Task 3: Tested content for every case

**Files:**
- Create: `src/lib/story.ts`, `src/data/stories.ts`
- Test: `tests/unit/stories.test.ts`

**Interfaces:**
- Consumes: `routeName(id: string): string`, `isShared(id: string): boolean` and an array of catalogue IDs extracted at build time.
- Produces: `stories: Record<string, Story>`, `Choice`, `Story`, `validateStories(ids: string[], rows: Record<string, Story>): void`. The key is always the historical ID. Images, technologies, dates, links and organisational context remain in `Project`.

- [ ] **Step 1: Add the following tests.** They use no Astro image imports. Keep the ID fixture independent of the generated pages.

```ts
import { test, expect } from 'vitest';
import { validateStories } from '../../src/lib/story';
import { stories } from '../../src/data/stories';

const ids = ["qarm-fruit-sorting","robodk-fiab","atelier-metrology","moose-navigation","fred-factory","lattice-planning","purchase-orders","hotel-ai-chatbot","drive-control","drawing-automation","bora-pms","hotel-saas","retail","panoptes","workflow-recovery","closed-title","execution","forging-skill","academic-tools"];
test('covers the audited catalogue and rejects incomplete or colliding input', () => {
  validateStories(ids, stories);
  expect(() => validateStories([...ids, ids[0]], stories)).toThrow();
  expect(() => validateStories([...ids, 'clearpath-moose'], stories)).toThrow();
  expect(() => validateStories(ids.slice(1), stories)).toThrow();
  const bad = structuredClone(stories);
  bad.retail.related = 'absent';
  expect(() => validateStories(ids, bad)).toThrow();
  bad.retail.related = 'purchase-orders';
  bad.retail.choices[0].value = ' ';
  expect(() => validateStories(ids, bad)).toThrow();
});
test('locks the units and distinguishes physical tests from simulated work', () => {
  const values = (id:string) => stories[id].choices.map(c => c.value);
  expect(values('qarm-fruit-sorting')).toEqual(['26 of 27','7 of 14']);
  expect(values('fred-factory')).toEqual(['125.9 s','503.3 s']);
  expect(values('atelier-metrology')).toEqual(['33.94 µm','8.33 µm','1.95 µm','0.80 µm']);
  expect(stories['hotel-ai-chatbot'].related).toBe('bora-pms');
  expect(stories['lattice-planning'].limit).toContain('2.8 rad/s');
});
```

- [ ] **Step 2: Run** `npm run test:unit -- tests/unit/stories.test.ts`. Expect import failure.
- [ ] **Step 3: Create the type module and fail the build on invalid content.**

```ts
import { routeName } from './project-routes';
export type Choice = {
  tab: string; value: string; caption: string; note: string; rows?: [string,string][];
};
export type Story = {
  teaser: string; lead: string; work: string; limit: string; related: string; choices: Choice[];
};
export function validateStories(ids: string[], rows: Record<string,Story>): void {
  const paths = ids.map(routeName);
  if (new Set(paths).size !== ids.length || ids.length !== Object.keys(rows).length)
    throw new Error('Duplicate route or story count mismatch');
  for (const id of ids) {
    const s = rows[id];
    if (!s || s.related === id || !ids.includes(s.related)) throw new Error('Missing story or related ID: ' + id);
    const options = s.choices;
    const copy = [s.teaser,s.lead,s.work,s.limit,...options.flatMap(c =>
      [c.tab,c.value,c.caption,c.note,...(c.rows ?? []).flat()])];
    if (options.length !== (id === 'atelier-metrology' ? 4 : 2) ||
        new Set(options.map(c=>c.tab)).size !== options.length ||
        copy.some(t=> typeof t !== 'string' || !t.trim())) throw new Error('Invalid evidence: ' + id);
  }
}
```

El archivo de datos es autocontenido. Las cuatro secciones siguientes son fragmentos consecutivos de `src/data/stories.ts`. Las elecciones de Moose documentan sus dos perspectivas, pero su página sigue usando los dos mapas reales. No divulgar directorios de trabajo ni informes internos. El texto de las tarjetas es `teaser`. La cabecera presenta `lead`, `teaser` y `work`. La comparación contiene el valor inicial. La limitación vive junto a la evidencia.


- [ ] **Step 4: Start the story catalogue with Robotics.** Check the evidence against section 3 of the spec.

```ts
import type { Story } from '../lib/story';
export const stories: Record<string, Story> = {
  'qarm-fruit-sorting': {
    teaser: "I calibrated the wrist camera on a team robot that sorted 26 of 27 pieces of fruit across two standard trials.",
    lead: "Our arm logged a successful pick. The basket was missing a strawberry.",
    work: "I worked on wrist camera calibration, tuned the fruit detector and checked that the arm had settled before it took a reading. We compared the log with the fruit in each basket.",
    limit: "Three physical trials on one lab setup. The calibration residual and numerical checks measure different things.",
    related: "fred-factory",
    choices: [
      {"tab":"Standard layout","value":"26 of 27","caption":"fruit sorted in two runs","note":"We counted 13 of 14, then 13 of 13. One fruit was missing from the second setup. Every fruit we picked up reached the right basket.","rows":[["First run","13 / 14"],["Second run","13 / 13"]]},
      {"tab":"Stress test","value":"7 of 14","caption":"fruit sorted in one run","note":"We put fruit side by side and turned some pieces upside down. In one pair, the green banana stem confused the detector and the gripper caught both pieces.","rows":[["Hard layout","7 / 14"]]},
    ]
  },
  'robodk-fiab': {
    teaser: "I designed a two-axis stage and programmed four simulated cobots to assemble it in sequence.",
    lead: "How do you build a table that moves along two axes when four robot arms share the work?",
    work: "I designed the XY stage and programmed the assembly sequence in Python. Two arms place the layers. The other pair handles screws and motor mounts. The arms take turns.",
    limit: "This is a station simulation. The geometry check does not establish real cycle time or safe operation.",
    related: "drawing-automation",
    choices: [
      {"tab":"Workcell","value":"66 targets","caption":"taught in the station","note":"Each target gives an arm a position to reach. The fixtures keep the parts in a known place as the assembly moves between operations."},
      {"tab":"Finished stage","value":"131 poses","caption":"matched exactly","note":"I checked my model reader against RoboDK. Both listed 146 station items and agreed on every pose matrix I could decode. That checks the geometry in software."},
    ]
  },
  'atelier-metrology': {
    teaser: "I tested how much a simulated laser scan can tell us about the diameter of a steel cylinder.",
    lead: "I designed a laser inspection machine for steel cylinders. A short arc can look convincing even when its diameter is uncertain.",
    work: "I wrote the measurement software and tested the design in simulation. For this separate experiment, I varied how much of a circle was visible while keeping the noise level fixed.",
    limit: "The 25 µm expanded uncertainty is a design target. The physical system still needs validation.",
    related: "lattice-planning",
    choices: [
      {"tab":"30°","value":"33.94 µm","caption":"diameter standard deviation","note":"The fit follows the points closely, but several circles can pass through a short arc. Their diameters vary widely."},
      {"tab":"60°","value":"8.33 µm","caption":"diameter standard deviation","note":"Doubling the visible angle reduces the spread. Each trial uses the same number of samples and the same noise level."},
      {"tab":"120°","value":"1.95 µm","caption":"diameter standard deviation","note":"More of the curve is visible, so there is less freedom to move the centre of the fitted circle."},
      {"tab":"180°","value":"0.80 µm","caption":"diameter standard deviation","note":"With half the circle visible, the fitted diameters vary much less. The physical machine still needs validation."},
    ]
  },
  'moose-navigation': {
    teaser: "I mapped slope and roughness to help our simulated robot avoid ground it could not climb.",
    lead: "Our robot could steer around a tree and still get stuck on a bare hillside.",
    work: "I wrote the software that turns laser scans into a map of slope and roughness. I co-developed the filter that estimates the robot’s position. A teammate wrote the route planner.",
    limit: "The maps come from Webots. My teammate implemented the slope-aware A* planner.",
    related: "lattice-planning",
    choices: [
      {"tab":"Terrain","value":"200 × 200","caption":"cells in the elevation map","note":"On a flat map the hill looks empty. I compared neighbouring heights so that steep or uneven ground would cost more to cross."},
      {"tab":"Laser scan","value":"3 readings","caption":"minimum to rate a cell","note":"One reading told us we had seen a cell. I needed at least three to rate the ground. Cells with too little evidence stayed unknown."},
    ]
  },
  'fred-factory': {
    teaser: "I timed a physical robot assembly and found its first phase ran 5.9 seconds over target.",
    lead: "The first assembly phase had a two-minute target. I logged each move to see where the arm spent its time.",
    work: "I programmed an xArm 6 to wait for a signal from the line controller, assemble the extruder base and present six positions for inspection. An operator helped with insertion.",
    limit: "The figures describe one logged run. The modelled line throughput is a separate estimate.",
    related: "robodk-fiab",
    choices: [
      {"tab":"First phase","value":"125.9 s","caption":"5.9 s over target","note":"The arm positioned three profiles and the base plate. These timings come from a physical run on 1 December 2023.","rows":[["Target","120 s"],["Observed","125.9 s"]]},
      {"tab":"Full run","value":"503.3 s","caption":"including inspection and waits","note":"The second phase took 118.7 seconds. The full cycle included the operator’s time. Our separate simulation estimated 41 units an hour.","rows":[["Assembly 1","125.9 s"],["Assembly 2","118.7 s"],["Rest of cycle","258.7 s"]]},
    ]
  },
  'lattice-planning': {
    teaser: "I traced an unfair comparison between three robot planners to a tenfold difference in map scale.",
    lead: "I gave three algorithms the same coordinates. Two took a shortcut I had never intended.",
    work: "I implemented A*, RRT and PRM for a two-wheel robot. While writing up the results, I traced how each algorithm read its starting point and destination.",
    limit: "The velocity trace also exceeded 6 rad/s against a declared 2.8 rad/s limit. I did not run a live Nav2 node.",
    related: "moose-navigation",
    choices: [
      {"tab":"A* grid","value":"×10","caption":"grid spacing","note":"A* treats the input as cell indices. Each step to the next cell covers ten map units. The diagram shows the distance between endpoints, without obstacles.","rows":[["Start (row, col)","10, 80"],["Goal (row, col)","80, 20"]]},
      {"tab":"RRT and PRM","value":"×1","caption":"raw map coordinates","note":"The other two read the same numbers as map units. Their route was much shorter, so these runs cannot tell us which planner performs best.","rows":[["Start (row, col)","1, 8"],["Goal (row, col)","8, 2"]]},
    ]
  },
```

- [ ] **Step 5: Append to the story catalogue with AI & automation.** Check the evidence against section 3 of the spec.

```ts
  'purchase-orders': {
    teaser: "I built an order matching service that flags ambiguous jobs for a human reviewer.",
    lead: "An order arrives by email. A wrong match could change the wrong job, so a member of staff gets the final say.",
    work: "I rebuilt an n8n workflow in TypeScript. A language model reads the order and the service proposes a match or explains the ambiguity. It ran alongside manual processing from October 2026.",
    limit: "The pilot ran alongside the manual process. No measured time saving is claimed.",
    related: "retail",
    choices: [
      {"tab":"One match","value":"Ready for review","caption":"One job fits the order","note":"The reviewer can inspect the proposal before approving a change. This example uses fictional order and job references.","rows":[["Order 204","Refit, unit 12"],["Job 81","Unit 12"],["Decision","Awaiting approval"]]},
      {"tab":"Two matches","value":"Needs a decision","caption":"Two jobs share the reference","note":"The order stays in the queue. A reviewer sees why the system stopped and can decide which job the order belongs to.","rows":[["Order 204","Refit, unit 12"],["Jobs 81 and 82","Both list unit 12"],["Decision","No change made"]]},
    ]
  },
  'hotel-ai-chatbot': {
    teaser: "I built a hotel assistant that checks availability and asks for confirmation before changing bookings.",
    lead: "A receptionist can ask about a room and then ask to change a booking. Each request needs a different kind of answer.",
    work: "I built a Spanish-language assistant that searches hotel procedures, reads current availability and asks an authorised member of staff to confirm changes.",
    limit: "These Spanish examples use fictional room information. The demonstration cannot change a reservation.",
    related: "bora-pms",
    choices: [
      {"tab":"Ask about rooms","value":"Availability check","caption":"Read from the booking system","note":"The assistant looks up inventory. A hotel manual can explain the rules but cannot tell you which rooms are free tonight.","rows":[["Staff","¿Hay una doble para hoy?"],["Assistant","Hay una doble disponible."],["Status","Read only"]]},
      {"tab":"Request a change","value":"Approval needed","caption":"A staff member decides","note":"The proposed extension stays pending. An authorised employee can check the dates and accept or reject it.","rows":[["Staff","Añade una noche a la reserva."],["Assistant","¿Confirmas la nueva salida?"],["Status","Waiting for confirmation"]]},
    ]
  },
  'drive-control': {
    teaser: "I used a second Arduino to record the exchange and demonstrated direct motor control on the bench.",
    lead: "The manual described the individual messages, but the drive still needed them in the right order.",
    work: "I wrote a logger for a second Arduino and checked the recorded exchange against the manufacturer’s documentation. Then I tested direct control on the bench.",
    limit: "The demonstration covers a bench test. Equipment value does not measure savings.",
    related: "drawing-automation",
    choices: [
      {"tab":"Test bench","value":"2 boards","caption":"used to study the exchange","note":"One board was already part of the setup. The second recorded the communication so I could compare the sequence with the manual.","rows":[["Board 1","Existing setup"],["Board 2","Logger"]]},
      {"tab":"Direct control","value":"1 Arduino","caption":"controlled the drive","note":"I demonstrated control without the vendor’s PC software. The example lists the three parts of the control path. The result is limited to the bench setup.","rows":[["Controller","Arduino"],["Connection","CAN bus"],["Output","Motor drive"]]},
    ]
  },
  'drawing-automation': {
    teaser: "I automated drawing packs in SolidWorks, taking assembly preparation from hours to minutes.",
    lead: "Engineers had to produce the same views and tables for part after part, then convert each drawing for print.",
    work: "I automated view creation, dimensions, part details and bills of materials through the SolidWorks interface. A second script exported the drawings in batches.",
    limit: "The drawing is illustrative and the time saving is a practical estimate.",
    related: "robodk-fiab",
    choices: [
      {"tab":"Drawing","value":"Part drawings","caption":"Generated from the assembly","note":"The repeated work moves into the script. This simplified example uses an invented part to show the drawing layout.","rows":[["Part","Example mount"],["Views","Front and top"],["Table","Bill of materials"]]},
      {"tab":"Print pack","value":"A3 and A4","caption":"Ready for the print catalogue","note":"A complete assembly pack went from hours to minutes. That is a practical estimate from the workflow, without a timed benchmark.","rows":[["Input","Drawing files"],["Output","A3 and A4 PDFs"]]},
    ]
  },
```

- [ ] **Step 6: Append to the story catalogue with Software.** Check the evidence against section 3 of the spec.

```ts
  'bora-pms': {
    teaser: "I linked card payments to bank entries so staff could see discrepancies at shift handover.",
    lead: "At shift change, staff needed to see which card payments matched the bank records and which needed a second look.",
    work: "I replaced paper and spreadsheets with one reservation system. I linked payments to bank entries using the authorisation code, amount and date and kept discrepancies visible.",
    limit: "Fictional payments illustrate how staff can spot a discrepancy.",
    related: "hotel-saas",
    choices: [
      {"tab":"Matching amount","value":"Matched","caption":"The three fields agree","note":"The reference, date and amount match a single record. The receptionist can continue checking the rest of the shift.","rows":[["Desk  /  A72","12 May, PEN 180"],["Bank  /  A72","12 May, PEN 180"],["Review","Matched"]]},
      {"tab":"Different amount","value":"Check amount","caption":"One field differs","note":"The amounts disagree even though the date and reference match. The example keeps the payment visible for someone to investigate.","rows":[["Desk  /  A72","12 May, PEN 180"],["Bank  /  A72","12 May, PEN 160"],["Review","PEN 20 difference"]]},
    ]
  },
  'hotel-saas': {
    teaser: "I built transfer checks that help hotels verify their records and keep them separate.",
    lead: "A transfer can copy every booking and still change the total value of the reservations.",
    work: "I adapted a single-hotel system for multiple properties. I built transfer and checking tools that compare records and keep each property’s data separate.",
    limit: "The documented 1,472 passing tests describe a past run. They do not measure coverage.",
    related: "bora-pms",
    choices: [
      {"tab":"Clean transfer","value":"Totals agree","caption":"Example for one property","note":"This example checks both the number of records and the total. A separate test checks that one hotel cannot see another hotel’s records.","rows":[["Before","4 stays, PEN 900"],["After","4 stays, PEN 900"],["Difference","PEN 0"]]},
      {"tab":"Changed total","value":"Review needed","caption":"The row count still agrees","note":"A count alone would pass. Comparing the sums catches a discrepancy before staff rely on the transferred balances.","rows":[["Before","4 stays, PEN 900"],["After","4 stays, PEN 890"],["Difference","PEN 10"]]},
    ]
  },
  'retail': {
    teaser: "I separated payments from invoices so a rejected invoice could be resolved after checkout.",
    lead: "The customer has paid. If the invoice is rejected, the cashier needs to know what to fix without charging twice.",
    work: "I built a handover from salesperson to cashier and warehouse. I recorded which price applied to each sale and separated payment status from electronic invoicing.",
    limit: "The example models a handover. It does not issue invoices or take money.",
    related: "purchase-orders",
    choices: [
      {"tab":"Sale paid","value":"Payment recorded","caption":"Two independent statuses","note":"After the salesperson prepares an order, the cashier takes payment. Staff can follow the invoice separately.","rows":[["Order 145","Sale complete"],["Payment","Received"],["Invoice","Pending"]]},
      {"tab":"Invoice rejected","value":"Follow up","caption":"The payment stays recorded","note":"The rejected document appears as an invoicing issue. This distinction tells the team which step needs attention.","rows":[["Order 145","Sale complete"],["Payment","Received"],["Invoice","Rejected"]]},
    ]
  },
  'panoptes': {
    teaser: "I built a workout tracker that saves a week of progress locally in one HTML file.",
    lead: "I wanted to track workouts on my phone without creating an account or setting up a server.",
    work: "I built a weekly checklist that keeps progress in the browser. Each exercise includes sets, repetitions and rest time. A new week starts with a clean record.",
    limit: "The sample resets on reload. The original saves locally and needs a connection for external videos.",
    related: "hotel-saas",
    choices: [
      {"tab":"This week","value":"2 of 3","caption":"Sample exercises complete","note":"A saved checkmark belongs to this browser and week. The example shows three entries from a fictional routine."},
      {"tab":"Next week","value":"0 of 3","caption":"A fresh checklist","note":"When the week changes, the tracker resets the checks. The checklist works locally. Video searches need an internet connection."},
    ]
  },
```

- [ ] **Step 7: Append to the story catalogue with Open source.** Check the evidence against section 3 of the spec.

```ts
  'workflow-recovery': {
    teaser: "I tested how to preserve valid files across three controlled interruptions.",
    lead: "An empty report could mean everything passed. It could also mean the reviewer stopped before writing anything.",
    work: "I added a record of expected outputs and checks for complete files. The recovery step preserves useful work and flags uncertain results for a person to inspect.",
    limit: "The three drills used controlled inputs. Other interruptions may require a different recovery decision.",
    related: "execution",
    choices: [
      {"tab":"Interrupted run","value":"6 scenarios","caption":"One simulated interruption","note":"The drill included a complete file without its completion record. Deleting everything that lacked a valid marker would have lost work.","rows":[["File 1","Verified"],["File 4","Record missing"],["File 6","No output"]]},
      {"tab":"Recovery","value":"3 drills","caption":"Valid work preserved each time","note":"In the three controlled runs, the recovery workflow preserved valid work and asked for review. The baseline lost files in all three.","rows":[["File 1","Keep"],["File 4","Keep for review"],["File 6","Still missing"]]},
    ]
  },
  'closed-title': {
    teaser: "I tested a plugin that cancels a pending close when the user changes sessions.",
    lead: "If I switch to another session while a reply finishes, a delayed close command could affect the wrong conversation.",
    work: "I wrote a plugin that waits for the reply to finish, checks the active session and verifies the new title before closing. I tested switches, failed renames and competing requests.",
    limit: "These are controlled cases. The example cannot rename or close a real session.",
    related: "workflow-recovery",
    choices: [
      {"tab":"Same session","value":"Ready to close","caption":"The rename was confirmed","note":"The intended conversation is still active. The plugin can finish the request after checking the new title.","rows":[["Requested","Session A"],["Active","Session A"],["Title","Verified"]]},
      {"tab":"Switched session","value":"Cancelled","caption":"The active session changed","note":"A test switches to a different session before the timer expires. The expected result is that the new session stays open and keeps its name.","rows":[["Requested","Session A"],["Active","Session B"],["Result","No rename or exit"]]},
    ]
  },
  'execution': {
    teaser: "I built a workflow that stopped for two decisions in a seven-task trial.",
    lead: "Some jobs can proceed on their own. Publishing a change or removing existing work needs a clear decision.",
    work: "I built a workflow that orders tasks by dependency and records completed steps in Git. A later session can pick up the plan and see which decisions are still open.",
    limit: "This trial used a test repository. The illustration cannot run jobs or release software.",
    related: "forging-skill",
    choices: [
      {"tab":"Task order","value":"5 completed","caption":"In dependency order","note":"In a controlled seven-task plan, task four ran before task three. The whole exercise involved 23 agent dispatches.","rows":[["First","T1, then T2"],["Next","T4, then T3"],["Recorded","T5"]]},
      {"tab":"Decision points","value":"2 paused","caption":"Explicit approval required","note":"The test release ran only after approval. The user chose to keep the old folder, so the workflow left it in place.","rows":[["T6","Test release"],["T7","Remove old files"],["Outcome","Files retained"]]},
    ]
  },
  'forging-skill': {
    teaser: "I changed how I tested a design review and exposed a missed contradiction.",
    lead: "The first test looked perfect. The multiple-choice options were giving the agent the right answer.",
    work: "I replaced the questions with open-ended scenarios. I wanted to know whether the agent would catch a contradiction in a design brief before making a plan.",
    limit: "The four scenarios are a small comparison. The original multiple-choice test suggested its own answers.",
    related: "academic-tools",
    choices: [
      {"tab":"Baseline","value":"3 of 4","caption":"Open-ended cases handled","note":"In the third scenario, two requirements conflicted about how to identify a record. The baseline tried to patch the text without resolving the conflict.","rows":[["Method","Pass"],["Existing brief","Pass"],["Contradiction","Missed"],["Open decisions","Pass"]]},
      {"tab":"With review","value":"4 of 4","caption":"Same four scenarios","note":"The review caught the conflict and called for a fresh design around the confirmed decisions. This was one set of four trials.","rows":[["Method","Pass"],["Existing brief","Pass"],["Contradiction","Pass"],["Open decisions","Pass"]]},
    ]
  },
  'academic-tools': {
    teaser: "I built two feedback tools with different rules for missing marking criteria.",
    lead: "A student asks for feedback but has no official marking scheme. What can each tool do?",
    work: "I built two feedback tools and wrote Python tests for their rules. Both ask for the marking criteria. Only the coursework tool can use a generic rubric with the writer’s permission.",
    limit: "These examples explain feedback rules without processing any student work.",
    related: "forging-skill",
    choices: [
      {"tab":"Coursework","value":"Offer a choice","caption":"Dr. Joe","note":"The tool asks whether the student wants feedback against general criteria. It explains that these are separate from the university’s own marking scheme.","rows":[["Assessment","Coursework"],["Official rubric","Missing"],["General rubric","Awaiting consent"]]},
      {"tab":"Dissertation","value":"Request rubric","caption":"Dr. Pavlov","note":"Without the official marking criteria, the tool withholds the dissertation mark. This example uses no student work.","rows":[["Assessment","Dissertation"],["Official rubric","Missing"],["Mark","Withheld"]]},
    ]
  },
};
```

- [ ] **Step 8: Run** `npm run test:unit && npm run astro -- check`. Verify 19 IDs, 38 paired choices plus the two additional angles, and no type errors.
- [ ] **Step 9: Commit.**

```bash
git add src/data/stories.ts src/lib/story.ts tests/unit/stories.test.ts
git commit -m "feat: catalogue project evidence, limitations and comparison states"
```

### Task 4: Seventeen static cases with accessible comparisons

**Files:**
- Create: `src/components/ProjectEvidence.astro`, `src/components/ProjectStory.astro`, `src/pages/projects/[slug].astro`
- Test: `tests/e2e/comparisons.spec.ts`

**Interfaces:**
- Consumes: `projects: Project[]`, `stories: Record<string,Story>`, `isShared(id)`, `routeName(id)`, `projectHref(id)`, `indexHref(id)`, `validateStories(ids, stories)`, `profile.github`, `profile.email` and `Base`.
- Produces: `ProjectStory({project: Project})` with an optional default evidence slot, `ProjectEvidence({id: string})` and 17 static paths. `[data-return]` identifies the return link. `[data-evidence]` scopes the comparison. No untrusted HTML.

- [ ] **Step 1: Create the red browser tests.** Use the catalogue’s IDs without importing images into the Playwright runner.

```ts
import { expect, test } from '@playwright/test';
import { stories } from '../../src/data/stories';
import { projectHref, isShared } from '../../src/lib/project-routes';

for (const [id, story] of Object.entries(stories).filter(([id]) => isShared(id))) {
  test('compare ' + id, async ({page}) => {
    expect((await page.goto(projectHref(id)))?.status()).toBe(200);
    const demo = page.locator('[data-evidence]');
    const first = demo.getByRole('radio').first();
    await expect(demo.locator('output').first()).toContainText(story.choices[0].value);
    await first.focus();
    await page.keyboard.press('ArrowRight');
    await expect(demo.getByRole('radio').last()).toBeChecked();
    await expect(demo.locator('[data-panel]:visible')).toContainText(story.choices[1].note);
    await expect(page.locator('main')).toContainText(story.limit);
    await expect(page.locator('[data-related]')).toHaveAttribute('href',projectHref(story.related));
  });
}
test('fictional progress is temporary', async ({page}) => {
  await page.goto('/projects/panoptes/');
  await page.getByRole('checkbox',{name:'Squat'}).check();
  await expect(page.locator('[data-progress]')).toHaveText('3 of 3');
  await page.getByRole('radio',{name:'Next week'}).check();
  await expect(page.locator('[data-progress]')).toHaveText('0 of 3');
  await page.reload();
  await expect(page.locator('[data-progress]')).toHaveText('2 of 3');
});
test.describe('read without scripts', () => {
  test.use({ javaScriptEnabled:false });
  test('both purchase order outcomes stay readable',async({page})=>{
    await page.goto('/projects/purchase-orders/');
    await expect(page.locator('[data-panel]:visible')).toHaveCount(2);
    await expect(page.getByRole('radio')).toHaveCount(0);
    await expect(page.locator('main')).toContainText('No change made');
  });
});
```

- [ ] **Step 2: Run** `npm run build && npx playwright test comparisons.spec.ts --max-failures=1`. Expect a missing project route.
- [ ] **Step 3: Write the comparison markup in ProjectEvidence.astro.** Render the answers in HTML. Use one fieldset for the choices, a fixed label for each row and a visible limit. The chart coordinates are column first for SVG, while text stays in row-column order.

```astro
---
import { stories } from '../data/stories';
interface Props { id: string }
const {id} = Astro.props;
const choices = stories[id].choices;
const example = ['purchase-orders','hotel-ai-chatbot','bora-pms','hotel-saas','retail','panoptes','drawing-automation'].includes(id);
---
<section class="evidence" data-evidence aria-labelledby="compare">
  <h2 id="compare">{example ? 'Try a fictional example' : 'Compare the evidence'}</h2>
  <fieldset hidden>
    <legend>Choose a view</legend>
    {choices.map((c,i)=><label><input type="radio" name="comparison" value={i} checked={i===0}/>{c.tab}</label>)}
  </fieldset>
  <output class="sr-only" aria-live="polite" aria-atomic="true">{choices[0].value}</output>
  {choices.map((c,i)=><section data-panel>
    <h3>{c.tab}</h3>
    <p class="value"><strong>{c.value}</strong> {c.caption}</p>
    {id==='qarm-fruit-sorting' && <meter min="0" max={i ? 14 : 27} value={i ? 7 : 26} aria-label={c.caption}/>}
    {id==='fred-factory' && <div class="timeline" aria-hidden="true">
      {(i ? [125.9,118.7,258.7] : [120,5.9]).map(seconds=><span style={{flex:String(seconds)}}/>)}
    </div>}
    {id==='lattice-planning' && <svg class="map" viewBox="-4 -4 108 108" role="img" aria-label={'Endpoint separation only, ' + c.tab}>
      <rect width="100" height="100" fill="#102940"/>
      <line x1={i?8:80} y1={i?1:10} x2={i?2:20} y2={i?8:80} stroke="white"/>
      <circle cx={i?8:80} cy={i?1:10} r="1.6" fill="#65ffcd"/>
      <circle cx={i?2:20} cy={i?8:80} r="1.6" fill="#ffce86"/>
    </svg>}
    {id==='drawing-automation' && <svg class="map" viewBox="0 0 240 130" role="img" aria-label={i?'Two sheets for the print pack':'Front and top views of an invented mount'}>
      {i===1 && <rect x="2" y="14" width="222" height="114" fill="#cbdde3"/>}
      <rect x="12" y="3" width="222" height="114" fill="white" stroke="#102940"/>
      <rect x="29" y="20" width="106" height="50" fill="#e3f4f1" stroke="#006e66"/>
      <circle cx="82" cy="45" r="15" fill="white" stroke="#102940"/>
      <rect x="29" y="85" width="106" height="12" fill="#e3f4f1" stroke="#006e66"/>
      <text x="154" y="69" fill="#102940">{i ? 'A3 / A4' : 'Part 01'}</text>
    </svg>}
    {c.rows && <dl>{c.rows.map(([term,value])=><div><dt>{term}</dt>
      <dd lang={id==='hotel-ai-chatbot' && term!=='Status' ? 'es' : 'en-GB'}>{value}</dd>
    </div>)}</dl>}
    <p>{c.note}</p>
  </section>)}
  {id==='panoptes' && <fieldset data-routine hidden>
    <legend>Sample routine</legend>
    {['Press','Row','Squat'].map(name=><label><input type="checkbox"/>{name}</label>)}
    <output data-progress aria-live="polite"></output>
  </fieldset>}
</section>
```

- [ ] **Step 4: Append the controller and scoped styles.** For Panoptes replace the static score with the live counter after enhancement. Keep all other readings in the visible panel and a separate polite announcement.

```astro
<script>
  for (const root of document.querySelectorAll<HTMLElement>('[data-evidence]')) {
    const controls = root.querySelector('fieldset')!;
    const radios = [...controls.querySelectorAll('input')];
    const panels = [...root.querySelectorAll<HTMLElement>('[data-panel]')];
    if (!radios.length || radios.length !== panels.length) continue;
    const routine = root.querySelector<HTMLFieldSetElement>('[data-routine]');
    const boxes = [...root.querySelectorAll<HTMLInputElement>('[data-routine] input')];
    const count = () => {
      if (routine) routine.querySelector('output')!.textContent =
        boxes.filter(b=>b.checked).length + ' of ' + boxes.length;
    };
    const choose = (i:number) => {
      panels.forEach((p,j)=> p.hidden=i!==j);
      const message=panels[i].querySelector('.value')!.textContent!;
      root.querySelector('output')!.textContent=message;
      if (routine) {
        panels[i].querySelector<HTMLElement>('.value')!.hidden=true;
        boxes.forEach((b,k)=>b.checked=i===0 && k<2);
        count();
        routine.hidden=false;
      }
    };
    routine?.addEventListener('change',count);
    radios.forEach((r,i)=>r.addEventListener('change',()=>choose(i)));
    radios[0].checked=true;
    choose(0);
    controls.hidden=false;
  }
</script>
<style>
  .evidence{padding:clamp(1rem,3vw,2rem);border-radius:14px;background:var(--wash)}
  h2{font-size:1.6rem}
  fieldset:not([hidden]){display:flex;gap:.5rem;flex-wrap:wrap;margin-block:1rem}
  label{display:flex;align-items:center;gap:.4rem;padding:.45rem .7rem;min-height:44px;border:1px solid var(--edge);border-radius:9px;cursor:pointer}
  label:has(:checked){background:var(--color-accent);color:white}
  label:focus-within{outline:3px solid #1677ce;outline-offset:3px}
  legend{margin-bottom:.4rem}
  h3,p,dl,.timeline{margin-top:.9rem}
  p{line-height:1.6}
  strong{display:block;color:var(--color-accent);font:650 1.8rem/1.2 var(--font-display)}
  dl div{display:flex;justify-content:space-between;gap:.5rem;flex-wrap:wrap;padding:.65rem 0;border-bottom:1px solid var(--color-hairline)}
  dd{font-weight:600}
  .timeline{display:flex;height:18px;gap:3px}
  .timeline span{background:var(--color-accent)}
  .timeline span:nth-child(2){background:#b36617}
  .timeline span:nth-child(3){background:var(--color-ink)}
  .map,meter{width:100%;max-height:230px;margin-top:.8rem}
</style>
```

- [ ] **Step 5: Create ProjectStory.astro.** Present the project name, outcome and interaction before optional sources. Reuse the existing gallery with a real article and h2 so its dialog works in the clean base. No dependency on the unfinished ImageViewer changes. FIAB uses the existing local animation and the assembled stage from the gallery. Keep the illustration under the comparison labelled as project material, separate from the specific trial.

```astro
---
import Base from '../layouts/Base.astro';
import ProjectGallery from './ProjectGallery.astro';
import ImageViewer from './ImageViewer.astro';
import ProjectEvidence from './ProjectEvidence.astro';
import { projects, type Project } from '../data/projects';
import { stories } from '../data/stories';
import { profile } from '../data/profile';
import { indexHref, projectHref } from '../lib/project-routes';
interface Props { project: Project }
const {project:p} = Astro.props;
const s = stories[p.slug];
const next = projects.find(q=>q.slug===s.related)!;
const links = (p.links ?? []).filter(([,u])=>!u.startsWith('#') && u!==projectHref(p.slug));
---
<Base title={p.title+' | Piero Flores'} description={s.teaser} ogType="article" ogImage={p.image?.src.src}>
  <article class="wrap story">
    <a class="more" data-return href={indexHref(p.slug)}>Back to projects</a>
    <div class="pair">
      <header>
        <p class="kicker">{p.context} · {p.period}</p>
        <h1>{p.title}</h1>
        <p class="lead">{s.lead}</p>
        <p class="result">{s.teaser}</p>
        <p>{s.work}</p>
      </header>
      <div><slot><ProjectEvidence id={p.slug}/></slot></div>
    </div>
    <section class="pair detail">
      <div>
        <h2>{p.image ? p.title+' in pictures' : 'How I checked the work'}</h2>
        <p>{p.detail}</p>
        <p><strong>What this shows</strong> · {s.limit}</p>
        <ul class="stack">{p.stack.map(t=><li>{t}</li>)}</ul>
      </div>
      {p.image && <div><ProjectGallery project={p} cover={p.image}/>
        {p.slug!=='atelier-metrology' && <p class="caption">{p.image.alt}</p>}
      </div>}
    </section>
    {(links.length>0 || p.repo) && <nav class="sources" aria-label="Project sources">
      {links.map(([name,url])=><a class="more" href={url}>{name}</a>)}
      {p.repo && <a class="more" href={profile.github+'/'+p.repo}>View code on GitHub</a>}
    </nav>}
    <nav class="sources" aria-label="Continue exploring">
      <a data-related class="more" href={projectHref(next.slug)}>{next.title}</a>
      <a class="more" href="/cv/">View CV</a>
      <a class="more" href={'mailto:'+profile.email}>Email Piero</a>
    </nav>
  </article>
  {p.image && <ImageViewer/>}
</Base>
<style>
  .story{padding-block:1rem 4rem;overflow-wrap:anywhere}
  .pair{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);align-items:start;gap:clamp(1.2rem,5vw,4rem);padding-block:clamp(1.3rem,4vw,4rem)}
  h1{font-size:clamp(2.15rem,4vw,4rem);margin-top:.65rem}
  h2{font-size:clamp(1.5rem,2.3vw,2.1rem)}
  p:not(.kicker){margin-top:1rem;line-height:1.6;color:var(--color-muted)}
  .lead{font-size:1.15rem}
  .story .result{color:var(--color-accent);font-weight:650}
  .pair .caption{font-size:.9rem}
  .sources,.detail{border-top:1px solid var(--color-hairline)}
  .sources{display:flex;flex-wrap:wrap;gap:.4rem 1.5rem;padding-block:1rem}
  a{min-height:44px}
  @media(max-width:820px){.pair{grid-template-columns:minmax(0,1fr)}}
</style>
```

- [ ] **Step 6: Create the shared route.** Astro isolates `getStaticPaths`. Use only imports and local variables inside it.

```astro
---
import { projects, type Project } from '../../data/projects';
import { stories } from '../../data/stories';
import { validateStories } from '../../lib/story';
import { isShared, routeName } from '../../lib/project-routes';
import ProjectStory from '../../components/ProjectStory.astro';
export function getStaticPaths() {
  validateStories(projects.map(p=>p.slug), stories);
  return projects.filter(p=>isShared(p.slug)).map(project=>({
    params:{slug:routeName(project.slug)}, props:{project}
  }));
}
interface Props { project: Project }
const {project}=Astro.props;
---
<ProjectStory project={project}/>
```

- [ ] **Step 7: Run** `npm run astro -- check && npm run build && npx playwright test comparisons.spec.ts`. Expect all 17 interactive transitions, a fresh workout after reload and two outcomes with scripts disabled. Inspect QArm, purchase orders, FrED and mobile planning. The index still uses the old destinations. The dedicated Atelier route is added immediately next, before any distribution.
- [ ] **Step 8: Commit.**

```bash
git add src/components/ProjectEvidence.astro src/components/ProjectStory.astro 'src/pages/projects/[slug].astro' tests/e2e/comparisons.spec.ts
git commit -m "feat: add seventeen recruiter case studies with local comparisons"
```
### Task 5: A public Atelier page independent of local files

**Files:**
- Create: `src/pages/projects/atelier-metrology.astro`, `src/components/ArcStudy.astro`
- Test: `tests/e2e/atelier-public.spec.ts`

**Interfaces:**
- Consumes: `ProjectStory({project})`, its default slot and `stories['atelier-metrology'].choices`.
- Produces: `ArcStudy()` with `#arc-study`, four radios and two always-readable tables. Both the slug and file name are `atelier-metrology`.

- [ ] **Step 1: Test keyboard operation and the independent studies.**

```ts
import { expect, test } from '@playwright/test';
const path='/projects/atelier-metrology/';
for (const width of [320,1440]) {
  test('arc study ' + width, async ({page})=>{
    await page.setViewportSize({width,height:844});
    await page.goto(path);
    const study = page.locator('#arc-study');
    await study.getByRole('radio').first().focus();
    for (const [i,value] of ['33.94','8.33','1.95','0.80'].entries()) {
      if (i) await page.keyboard.press('ArrowRight');
      await expect(study.getByRole('radio').nth(i)).toBeChecked();
      await expect(study.locator('output')).toContainText(value + ' µm');
    }
    await expect(page.getByRole('table')).toHaveCount(2);
    await expect(page.locator('html')).toHaveJSProperty('scrollWidth',width);
    await page.locator('a.preview').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('a.preview')).toBeFocused();
  });
}
test.describe('static rendering',()=>{
  test.use({javaScriptEnabled:false});
  test('all measurements are available',async({page})=>{
    await page.goto(path);
    await expect(page.getByRole('radio')).toHaveCount(0);
    await expect(page.getByRole('table').first()).toContainText('0.80');
    await expect(page.getByRole('table').last()).toContainText('143.0');
  });
});
```

- [ ] **Step 2: Run** `npm run build && npx playwright test atelier-public.spec.ts --max-failures=1`. Expect missing radio.
- [ ] **Step 3: Add the public page.** Reuse only the four tracked gallery figures. Never copy a directory from a draft.

```astro
---
import ProjectStory from '../../components/ProjectStory.astro';
import ArcStudy from '../../components/ArcStudy.astro';
import { projects } from '../../data/projects';
const project = projects.find(p=>p.slug==='atelier-metrology')!;
---
<ProjectStory project={project}><ArcStudy/></ProjectStory>
```

- [ ] **Step 4: Add ArcStudy.astro.** These are pooled results of the independent synthetic exercise. Keep table headings explicit. Validate the displayed rounding against the source numbers during the build.

```astro
---
import { stories } from '../data/stories';
const choices = stories['atelier-metrology'].choices;
const data = [
  [30,33.9429251,0.3554403,4.990613], [60,8.3269801,0.354079,4.9901951],
  [120,1.9455831,0.3512652,4.9894013], [180,0.8035842,0.3495076,4.9891829]
].map(([angle,sd,known,rms],i)=>{
  const c=choices[i];
  if (c.tab!==angle+'°' || c.value!==sd.toFixed(2)+' µm') throw new Error('Arc display disagrees with study');
  return {...c,angle,known:known.toFixed(2),rms:rms.toFixed(2)};
});
---
<section id="arc-study" aria-labelledby="question">
  <h2 id="question">How much of a circle is enough?</h2>
  <p>Each angle uses 6,000 synthetic profiles with 800 points each and 5 µm of noise per axis.
    Compare the spread of the fitted diameters.</p>
  <fieldset hidden>
    <legend>Visible arc</legend>
    {data.map((d,i)=><label><input type="radio" name="angle" value={d.angle} checked={i===0}
      data-result={d.value+' · '+d.note}/>{d.tab}</label>)}
  </fieldset>
  <svg viewBox="0 0 180 110" aria-hidden="true">
    <circle cx="90" cy="90" r="78" stroke="#8aa1b0" stroke-dasharray="3 4" fill="none"/>
    <circle class="arc" cx="90" cy="90" r="78" pathLength="360" fill="none" stroke="#006e66"
      stroke-width="7" stroke-dasharray="30 360" transform="rotate(-105 90 90)"/>
  </svg>
  <p>Diameter standard deviation</p>
  <output aria-live="polite" aria-atomic="true">{data[0].value} · {data[0].note}</output>
  <table>
    <caption>Synthetic results in µm</caption>
    <thead><tr><th scope="col">Arc</th><th scope="col">Fitted SD</th><th scope="col">Known centre SD</th><th scope="col">Mean radial RMS</th></tr></thead>
    <tbody>{data.map(d=><tr><th scope="row">{d.tab}</th><td>{d.value.split(' ')[0]}</td><td>{d.known}</td><td>{d.rms}</td></tr>)}</tbody>
  </table>
  <table>
    <caption>Separate simulation · four diameter sections</caption>
    <thead><tr><th scope="col">Mesh</th><th scope="col">Mean absolute diameter error</th></tr></thead>
    <tbody>{[['Coarse','143.0'],['Medium','16.4'],['Fine','1.8']].map(([name,v])=>
      <tr><th scope="row">{name}</th><td>{v} µm</td></tr>)}</tbody>
  </table>
  <p>The root mean square distance to the mesh stayed near 2.5 µm at six stations. Each mesh used one run with its own noise seed. The diameter comparison uses four sections.</p>
</section>
<script>
  const study=document.querySelector<HTMLElement>('#arc-study')!;
  const arc=study.querySelector('.arc')!;
  const items=study.querySelectorAll<HTMLInputElement>('input');
  for (const radio of items) radio.addEventListener('change',()=>{
    const a=Number(radio.value);
    arc.setAttribute('stroke-dasharray',a+' 360');
    arc.setAttribute('transform','rotate('+(-90-a/2)+' 90 90)');
    study.querySelector('output')!.textContent=radio.dataset.result!;
  });
  items[0].checked=true;
  study.querySelector('fieldset')!.hidden=false;
</script>
<style>
  section{background:var(--wash);padding:clamp(.75rem,2vw,1.6rem);border-radius:14px;line-height:1.55}
  h2{font-size:1.6rem}
  p,table,fieldset{margin-top:1rem}
  label{display:inline-flex;min-height:44px;align-items:center;gap:.35rem;padding:.45rem;cursor:pointer}
  svg{width:100%;max-height:160px}
  output{font-weight:600;color:var(--color-accent)}
  table{width:100%;table-layout:fixed;font-size:.9rem;text-align:right}
  caption{text-align:left;font-weight:650}
  th,td{padding:.6rem .18rem;border-bottom:1px solid var(--edge)}
  th:first-child{text-align:left}
</style>
```

- [ ] **Step 5: Run** `npm run astro -- check && npm run build && npx playwright test atelier-public.spec.ts gallery.spec.ts`. Check the four figures and absence of the private material from the built page. No dependence on local assembly models, replay screenshots or point clouds.
- [ ] **Step 6: Commit.**

```bash
git add src/pages/projects/atelier-metrology.astro src/components/ArcStudy.astro tests/e2e/atelier-public.spec.ts
git commit -m "feat: explain laser metrology with the public synthetic arc study"
```

### Task 6: Keep the live Moose viewer and make it usable without a pointer

**Files:**
- Modify: `src/pages/projects/clearpath-moose.astro`, `src/lib/moose-viewer.js`, `src/styles/moose.css`
- Test: append to `tests/e2e/moose.spec.ts`

**Interfaces:**
- Consumes: current `select(i)`, `view(name)`, `inspect`, `request()`, `scan.axes` and `verts`. Preserve `#points`, `#grid`, `#count`, `[data-source]` values, `#download`, camera controls, hashes and two real PLY downloads.
- Produces: `setPoint(k: number): void` inside the viewer, `#point-number` indexed from 1, `#point-readout` and `#map-fallback`. Keep the exact heading and return link name “Projects”.

- [ ] **Step 1: Add behaviour tests next to the existing download and camera checks.**

```ts
test('mobile navigation and actual point coordinates', async ({page})=>{
  await page.setViewportSize({width:320,height:844});
  await page.goto('/projects/clearpath-moose/');
  await expect(page.getByRole('link',{name:'Projects',exact:true})).toBeVisible();
  const slider = page.getByRole('slider',{name:'Point number'});
  const output = page.locator('#point-readout');
  await slider.press('Home');
  await expect(output).toContainText('X -9.0155 m, Y -18.8547 m, Z -3.6939 m');
  await slider.press('ArrowRight');
  await expect(output).toContainText('X -8.8593 m');
  await page.locator('[data-source="1"]').click();
  await expect(slider).toHaveAttribute('max','49241');
  await expect(output).toContainText('X -10.3787 m, Y -26.6542 m, Z -1.2756 m');
  await page.getByRole('button',{name:'Expand viewer'}).click();
  await slider.press('ArrowRight');
  await page.keyboard.press('Escape');
  await expect(slider).toBeVisible();
});
test.describe('Moose without scripts',()=>{
  test.use({javaScriptEnabled:false});
  test('explains both maps and keeps video controls',async({page})=>{
    await page.goto('/projects/clearpath-moose/');
    await expect(page.locator('#map-fallback')).toContainText('49,241');
    await expect(page.locator('#explorer button:visible')).toHaveCount(0);
    await expect(page.locator('video')).toHaveAttribute('preload','none');
  });
});
```

- [ ] **Step 2: Run** `npm run build && npx playwright test moose.spec.ts -g 'mobile navigation|without scripts'`. Expect hidden navigation and missing fallback.
- [ ] **Step 3: Adjust the Astro shell.** Import `indexHref, projectHref` from `../../lib/project-routes` and `profile` from `../../data/profile`. Change the existing return link and insert the static alternative immediately before the explorer. Replace only the opening figure tag, keeping the current stage and closing tag. Add the slider just before the end of `.stage` in place of the old noscript block. Put the last nav inside a new section at the end of main so the viewer’s existing inert selector covers it. Keep the video, method, attribution and existing public social poster.

```astro
<a class="back" data-return href={indexHref('moose-navigation')}>Projects</a>

<section id="map-fallback" aria-label="Map readings">
  <p>The five-minute scan contains 51,300 points. The separate reference map contains 49,241.
    We could see a cell after one reading. I needed three to rate its slope and roughness.
    The video and method are available below.</p>
</section>
<figure id="explorer" hidden aria-label="Interactive 3D point clouds from Webots">

<div class="point-picker">
  <label for="point-number">Point number</label>
  <input id="point-number" type="range" min="1" step="1" value="1"/>
  <output id="point-readout" for="point-number" aria-live="polite" aria-atomic="true"></output>
</div>

<section aria-label="Continue exploring"><nav class="case-links">
  <a data-related href={projectHref('lattice-planning')}>Compare motion planners</a>
  <a href="/cv/">View CV</a><a href={'mailto:'+profile.email}>Email Piero</a>
</nav></section>
```

Replace the source button contents with “5 min scan” and “Reference” respectively, preserving attributes. Add “I assigned a terrain cost only after three readings in a cell.” to the existing introduction. Change the canonical assignment to `const canonical = new URL(projectHref('moose-navigation'), Astro.site);`.

- [ ] **Step 4: Attach the readout inside the existing JS module.** Place the following after the existing canvas contexts. The final three lines replace the calls at the end of the module, after the resize observer registration. Keep all event registrations and the download code inside the context guard. Retain the module body between the two inserted blocks, including the declaration of selected, scan, verts and request. If either context is missing, leave the static alternative visible.

```js
if (floor && ctx) {
  const picker = one('#point-number');
  function setPoint(k) {
    const total = verts.length / 3;
    selected = k >= 0 && k < total ? k : -1;
    picker.max = String(total);
    picker.value = String(selected < 0 ? 1 : selected + 1);
    one('#point-readout').textContent = selected < 0 ? 'Select a point' :
      'Point ' + (k + 1) + ' · ' +
      scan.axes.map((axis,j) => 'XYZ'[j] + ' ' + axis[verts[3*k+j]] + ' m').join(', ');
    request();
  }
  picker.addEventListener('input', () => setPoint(picker.valueAsNumber - 1));
  picker.addEventListener('focus', () => setPoint(picker.valueAsNumber - 1));
```

Replace `selected = -1; request();` in `view` with `setPoint(0);`. In `inspect` replace the two terminal lines with `setPoint(selected === best ? -1 : best);`. In the Escape branch outside expanded mode use `setPoint(-1);`. Preserve the original initial variable declaration. Immediately after `ctx.putImageData(pixels, 0, 0);` set `one('#map-fallback').hidden = true;`. End the guard as follows.

```js
  select(0);
  one('#explorer').hidden = false;
  resize();
}
```

- [ ] **Step 5: Append CSS overrides.** Keep map controls above the canvas and point details inside the expanded stage. Avoid covering the camera selector at 320 px.

```css
#explorer[hidden],#map-fallback[hidden],.instructions{display:none!important}
.stage,.stage.expanded{--size:44px}
.back,.case-links a,.repo,#download{min-height:44px}
.case-links{display:flex;gap:1rem;flex-wrap:wrap}
.point-picker{position:absolute;inset:auto var(--pad) 6px;display:flex;flex-wrap:wrap;align-items:center;gap:0 .65rem;color:white;background:#102940ed;padding:0 8px;border-radius:8px}
.point-picker input{flex:1;min-width:85px;min-height:44px}
.point-picker output{width:100%;font-size:.81rem;padding-bottom:6px}
.tools,.height,.expanded .tools,.expanded .height{bottom:110px}
.camera .group button,.tools button{min-width:44px}
@media(max-width:660px){
  .brand span,.crumb{display:none}
  .back{display:inline-flex}
  .stage:not(.expanded){height:max(490px,65svh)}
  .sources{max-width:calc(100% - 84px)}
  .sources #count{margin-top:55px}
  .camera .group{top:60px;right:0}
  .sources button{padding:0 .4rem}
  .height{width:100px}
  .tools{gap:4px}
}
@media(max-height:470px) and (orientation:landscape){
  .stage.expanded{overflow:auto}
  .stage.expanded .point-picker{flex-wrap:nowrap}
  .stage.expanded .point-picker output{width:auto;flex:2}
  .stage.expanded .tools,.stage.expanded .height{bottom:82px}
}
```

Replace the old `.instructions` content with the same rotation, zoom, tap and shortcut guidance in a paragraph **after** the source description in the caption, outside the changing `#interpret` node. Preserve the canvas keyboard instructions in its accessible description.

```astro
<p>Drag or use the arrow keys to rotate. Pinch or use + and − to zoom.
  Tap a point or use the point number slider. Home resets the camera.</p>
```

- [ ] **Step 6: Run** `npm run astro -- check && npm run build && npx playwright test moose.spec.ts`. Confirm both byte-exact downloads, camera change, expanded focus, escape and 320 px width. Open the page with scripts blocked and inspect the alternative. Check layout in landscape. Leave the data file unchanged.
- [ ] **Step 7: Commit.**

```bash
git add src/pages/projects/clearpath-moose.astro src/lib/moose-viewer.js src/styles/moose.css tests/e2e/moose.spec.ts
git commit -m "feat: expose terrain readings by keyboard and keep mobile project navigation"
```

### Task 7: Make the project the primary destination

**Files:**
- Modify: `src/components/Featured.astro`, `src/components/ProjectCard.astro`, `src/components/ProjectGallery.astro`, `src/pages/projects.astro`, `src/styles/global.css`, `src/data/profile.ts` and `src/data/projects.ts`
- Test: `tests/e2e/portfolio.spec.ts` and `tests/e2e/gallery.spec.ts`

**Interfaces:**
- Consumes: `projectHref(id: string)` and `stories[id].teaser`. Preserve the seven featured records, their order, the blog links in the CV and the gallery structure.
- Produces: `article.project[id][data-search]` containing `h2 a[data-case]` and `a.more[data-case]`. The latter is a descriptive action. Old fragments, search terms, gallery and simulation remain independent of the title link.

- [ ] **Step 1: In portfolio.spec.ts replace the loop starting at “const links” through the line opening /cv/ with this block.** Preserve all job, structured-data, filter and keyboard tests. Use explicit fixture paths independent of the resolver.

```ts
  const featured = ['qarm-fruit-sorting','robodk-fiab','atelier-metrology','clearpath-moose',
    'fred-factory','purchase-orders','hotel-ai-chatbot'];
  await expect(page.locator('a.case-link')).toHaveCount(7);
  for (const [i,id] of featured.entries())
    await expect(page.locator('a.case-link').nth(i)).toHaveAttribute('href','/projects/'+id+'/');
  await page.locator('a.case-link').first().click();
  await expect(page).toHaveURL(/\/projects\/qarm-fruit-sorting\/$/);
  await expect(page.getByRole('heading',{level:1})).toHaveCount(1);
  await page.goto('/cv/');
  for (const id of ['purchase-orders','bora-pms','atelier-metrology','fred-factory'])
    await expect(page.locator('.resume a[href="/projects/'+id+'/"]')).toHaveCount(1);
```

- [ ] **Step 2: In gallery.spec.ts replace the locator targeting hashes in the text-only featured test.** Keep both assertions inside the loop. Append the new access test after the existing tests.

```ts
    const item = page.locator('.case-link[href="/projects/' + slug + '/"]');
```

```ts
test('title opens a page while the thumbnail opens the gallery',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/projects/');
  const card=page.locator('#qarm-fruit-sorting');
  await expect(page.locator('article.project h2 a[data-case]')).toHaveCount(19);
  const zoom=card.getByRole('link',{name:/4 images/});
  expect((await card.locator('h2').boundingBox())!.y).toBeLessThan((await zoom.boundingBox())!.y);
  await zoom.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(zoom).toBeFocused();
  await card.locator('h2 a').click();
  await expect(page).toHaveURL(/\/projects\/qarm-fruit-sorting\/$/);
});
```

- [ ] **Step 3: Run** `npm run build && npx playwright test portfolio.spec.ts gallery.spec.ts`. Expect anchor mismatch.
- [ ] **Step 4: Change Featured and profile.** In Featured add the imports, replace the old opening anchor, and replace the summary paragraph. No changes to simulation controls. In profile import only the pure route helper and replace the four link tuples at their original records.

```astro
import { projectHref } from '../lib/project-routes';
import { stories } from '../data/stories';
```

```astro
<a class="case-link" href={projectHref(p.slug)}>
```

```astro
<p>{stories[p.slug].teaser}</p>
```

```ts
import { projectHref } from '../lib/project-routes';
// In the corresponding four records, preserve the existing order.
link: ['Order matching',projectHref('purchase-orders')],
link: ['Hotel operations',projectHref('bora-pms')],
link: ['Optical metrology thesis',projectHref('atelier-metrology')],
link: ['FrED Factory',projectHref('fred-factory')],
```

- [ ] **Step 5: Remove the redundant Moose `links` property from projects.ts.** Keep the Booking system fragment in the catalogue only. In ProjectCard.astro retain the four existing imports and props, add the following frontmatter before the closing delimiter and replace the article. The original gallery stays in a sibling of the links.

```ts
import { stories } from '../data/stories';
import { projectHref } from '../lib/project-routes';
const href = projectHref(p.slug);
const text = [p.summary,p.detail,p.title,p.stack.join(' ')].join(' ');
const action = p.slug==='moose-navigation' ? 'Explore the 3D map' :
  p.slug==='atelier-metrology' ? 'Explore Atelier' : 'View project';
```

```astro
<article class="project" id={p.slug} tabindex="-1" data-category={p.category} data-search={text}>
  <div class="project-main">
    <h2><a data-case href={href}>{p.title}</a></h2>
    <p>{stories[p.slug].teaser}</p>
    <a class="more primary-case" data-case href={href}
      aria-label={action==='View project' ? action+' · '+p.title : action}>{action}<Icon name="arrow"/></a>
    <ul class="stack">{p.stack.map(t=><li>{t}</li>)}</ul>
    {(p.repo || p.links) && <div class="references">
      {p.links?.map(([title,url])=><a class="more" href={url}>{title}<Icon name={url.startsWith('https:')?'upRight':'arrow'} size={16}/></a>)}
      {p.repo && <a class="more" href={profile.github+'/'+p.repo}><Icon name="github" size={20}/>GitHub</a>}
    </div>}
  </div>
  <div class="project-meta">
    <span class="kicker">{p.category}</span><span>{p.context}</span><span>{p.period}</span>
    {p.image && <ProjectGallery project={p} cover={p.image}/>}
  </div>
</article>
```

- [ ] **Step 6: In ProjectGallery.astro replace the preview anchor’s aria-label. In projects.astro replace the mapping expression that reads only textContent.** Do not import the catalogue into a client-side script.

```astro
aria-label={(images.length>1 ? images.length+' images · ' : '')+'Enlarge image of '+project.title}
```

```ts
  const items = [...document.querySelectorAll<HTMLElement>('.project')].map(el=>({
    el, text: [el.textContent,el.dataset.search].join(' ').replace(/\s+/g,' ').toLowerCase()
  }));
```

- [ ] **Step 7: Append styles to global.css.** Remove the two old `.references a[href^="https://github.com/"]` rules including hover. Retain the 44 px target for all external links. Keep the title first on narrow screens and the media at the left on desktop.

```css
.project-main,.project-meta{min-width:0}
.project h2 a{display:inline-flex;align-items:center;min-height:44px}
.project h2 a:hover,.project h2 a:focus-visible{text-decoration:underline}
.project .primary-case{margin-top:.8rem;min-height:44px;padding:.55rem .9rem;color:white;background:var(--color-accent);border-radius:9px}
.project .primary-case:hover{background:var(--color-ink);color:white}
.project .references a,.gallery .preview{min-height:44px}
@media(min-width:721px){
 .project .project-main{grid-column:2;grid-row:1}
 .project .project-meta{grid-column:1;grid-row:1}
}
@media(max-width:720px){
 .project{grid-template-columns:minmax(0,1fr)}
 .project h2{overflow-wrap:anywhere}
}
```

- [ ] **Step 8: Run** `npm run astro -- check && npm run build && npx playwright test portfolio.spec.ts gallery.spec.ts social.spec.ts smoke.spec.ts moose.spec.ts projects-images.spec.ts motion.spec.ts cv.spec.ts`. Inspect the two text-only featured cards, FIAB play/stop, the four CV links, GitHub target height, camera wrist search, empty results and all gallery controls.
- [ ] **Step 9: Commit.**

```bash
git add src/components/{Featured,ProjectCard,ProjectGallery}.astro src/pages/projects.astro src/styles/global.css src/data/{profile,projects}.ts tests/e2e/{portfolio,gallery}.spec.ts
git commit -m "feat: link the home page, project index and CV to project stories"
```

### Task 8: Return to the correct filtered entry

**Files:**
- Create: `src/lib/project-return.ts`
- Modify: `src/pages/projects.astro`, `src/components/ProjectStory.astro`, `src/pages/projects/clearpath-moose.astro`, `src/layouts/Base.astro`
- Test: `tests/e2e/project-return.spec.ts`

**Interfaces:**
- Consumes: `a[data-case]` in the index, `a[data-return]` on every case, existing `restore(): void` and `apply(): void` in projects.astro.
- Produces: `connectIndex(): void` and `connectDetail(): void`. The origin is attached to a single history entry. A short-lived opaque fragment transfers it once. Never accept a destination URL from user input. Store only the project ID, area and query for the transition. Read nothing from storage on a plain independent arrival.

- [ ] **Step 1: Add a navigation regression suite.**

```ts
import { expect, test, type Page } from '@playwright/test';
async function openMap(page:Page) {
  await page.goto('/projects/');
  await page.getByRole('button',{name:'Robotics'}).click();
  await page.getByRole('searchbox').fill('moose');
  await page.locator('#moose-navigation h2 a').click();
  await expect(page).toHaveURL(/\/projects\/clearpath-moose\/$/);
}
test('filtered visit survives reload and returns focus',async({page})=>{
  await openMap(page);
  await page.reload();
  await page.locator('[data-return]').click();
  await expect(page.getByRole('searchbox')).toHaveValue('moose');
  await expect(page.locator('.count')).toHaveText('1 project');
  await expect(page.locator('#moose-navigation')).toBeFocused();
  await expect(page).toHaveURL(/area=Robotics&q=moose#moose-navigation$/);
});
test('independent visit does not inherit an older filter',async({page})=>{
  await openMap(page);
  await page.locator('a.brand').click();
  await page.locator('article[data-project="moose-navigation"] a.case-link').click();
  await page.locator('[data-return]').click();
  await expect(page.getByRole('searchbox')).toHaveValue('');
  await expect(page.locator('.count')).toHaveText('19 projects');
});
test('back, forward and incompatible legacy filters',async({page})=>{
  await openMap(page);
  await page.goBack();
  await expect(page.getByRole('searchbox')).toHaveValue('moose');
  await page.goForward();
  await expect(page.locator('[data-return]')).toBeVisible();
  await page.goto('/projects/?area=Robotics&q=moose#bora-pms');
  await expect(page.locator('#bora-pms')).toBeFocused();
  await expect(page).toHaveURL(/\/projects\/#bora-pms$/);
  await page.goto('/projects/hotel-ai-chatbot/');
  await page.locator('[data-related]').click();
  await expect(page).toHaveURL(/\/projects\/bora-pms\/$/);
});
test.describe('plain links',()=>{
  test.use({javaScriptEnabled:false});
  test('works without client code', async({page})=>{
    await page.goto('/projects/purchase-orders/');
    await page.locator('[data-return]').click();
    await expect(page).toHaveURL(/\/projects\/#purchase-orders$/);
  });
});
```

- [ ] **Step 2: Run** `npm run build && npx playwright test project-return.spec.ts`. Expect loss of filters and stale query parameters.
- [ ] **Step 3: Implement the transfer helpers.** A storage failure leaves a standard link. Preserve modified clicks, external sources, native Back and new tabs. The return URL is constructed locally. Never interpolate the query into markup.

```ts
type Origin = {id:string; area:string; q:string};
const ordinary = (e:MouseEvent) => !e.defaultPrevented && e.button===0 &&
  !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey;
function send(e:MouseEvent, link:HTMLAnchorElement, state:Origin) {
  if (!ordinary(e) || (!state.area && !state.q)) return;
  const target = new URL(link.href);
  if (target.origin!==location.origin) return;
  try {
    const key = 'project-' + crypto.randomUUID();
    sessionStorage.setItem(key, JSON.stringify(state));
    target.hash = key;
    location.assign(target);
    e.preventDefault();
  } catch {
    // Plain same-site link still works if storage is unavailable.
  }
}
function take(): Origin | undefined {
  if (!/^#project-[a-f0-9-]{36}$/.test(location.hash)) return;
  const key = location.hash.slice(1);
  history.replaceState(history.state,'',location.pathname+location.search);
  try {
    const raw=sessionStorage.getItem(key);
    sessionStorage.removeItem(key);
    const s=JSON.parse(raw || 'null');
    if (s && typeof s.id==='string' && /^[a-z0-9-]+$/.test(s.id) &&
        typeof s.area==='string' && typeof s.q==='string')
      return {id:s.id,area:s.area,q:s.q};
  } catch {
    // Standard unfiltered page when the one-use entry cannot be read.
  }
}
```

- [ ] **Step 4: Append the two connectors to the same module.** On Back restore focus to the original card via the list entry’s hash. An unfiltered departure uses the existing clean destination without a token.

```ts
export function connectIndex() {
  const received=take();
  if (received && document.getElementById(received.id)?.classList.contains('project')) {
    const u=new URL('/projects/',location.origin);
    if (received.area) u.searchParams.set('area',received.area);
    if (received.q) u.searchParams.set('q',received.q);
    u.hash=received.id;
    history.replaceState(history.state,'',u);
  }
  for (const link of document.querySelectorAll<HTMLAnchorElement>('a[data-case]')) {
    link.addEventListener('click',e=>{
      if (!ordinary(e)) return;
      const id=link.closest<HTMLElement>('article.project')!.id;
      const u=new URL(location.href);
      u.hash=id;
      history.replaceState(history.state,'',u);
      send(e,link,{id,area:u.searchParams.get('area') || '',q:u.searchParams.get('q') || ''});
    });
  }
}
export function connectDetail() {
  const back=document.querySelector<HTMLAnchorElement>('a[data-return]');
  if (!back) return;
  const id=back.hash.slice(1);
  const incoming=take();
  if (incoming?.id===id) history.replaceState({...history.state,projectOrigin:incoming},'',location.href);
  const state = history.state?.projectOrigin as Origin | undefined;
  if (state?.id===id) back.addEventListener('click', e=>send(e,back,state));
}
```

- [ ] **Step 5: Wire the index.** Import `connectIndex` at the start of the projects.astro script. Call it immediately before the first `restore()`. Replace the existing target block inside `restore` and keep the existing hashchange listener. On an unknown area, remove that parameter. Do not clear unrelated URL parameters.

```ts
    const url = new URL(location.href);
    if (topic==='All') url.searchParams.delete('area');
    const target = document.getElementById(location.hash.slice(1));
    if (target?.classList.contains('project')) {
      if (target.hidden) {
        topic='All';
        search.value='';
        url.searchParams.delete('area');
        url.searchParams.delete('q');
        apply();
      }
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'start'});
    }
    if (url.href!==location.href) history.replaceState(history.state,'',url);
```

```ts
  window.addEventListener('pageshow', e=>{ if(e.persisted) restore(); });
```

- [ ] **Step 6: Wire both shells.** Put the first block inside Base in ProjectStory.astro. Put the second before the viewer script in clearpath-moose.astro. Keep the navigation module independent of canvas initialisation.

```astro
<script>
  import { connectDetail } from '../lib/project-return';
  connectDetail();
</script>
```

```astro
<script>
  import { connectDetail } from '../../lib/project-return';
  connectDetail();
</script>
```

- [ ] **Step 7: Keep filter text out of analytics.** Add this head directive in Base.astro and gate its current beacon with `CF_BEACON_TOKEN && Astro.url.pathname.replace(/\/$/,'') !== '/projects'`. Keep case analytics unchanged. A manually shared index URL with `q` still reaches the static host. Do not add application logs, search events or claims about hosting-provider retention.

```astro
{Astro.url.pathname.replace(/\/$/,'')==='/projects' && <meta name="referrer" content="no-referrer"/>}
```

- [ ] **Step 8: Run** `npm run astro -- check && npm run build && npx playwright test project-return.spec.ts portfolio.spec.ts moose.spec.ts`. Verify a plain click and browser Back at 390 and 1440 px. With site storage disabled in the browser, verify the ordinary return remains available. Verify no transient fragment remains in the detail URL after navigation.
- [ ] **Step 9: Commit.**

```bash
git add src/lib/project-return.ts src/pages/projects.astro src/components/ProjectStory.astro src/pages/projects/clearpath-moose.astro src/layouts/Base.astro tests/e2e/project-return.spec.ts
git commit -m "feat: scope project return filters to the originating history entry"
```

### Task 9: Unique social previews and release contracts

**Files:**
- Create: `scripts/project-previews.mjs`, `public/og/projects/{routeName}.png` for the 18 non-Moose routes
- Modify: `src/components/ProjectStory.astro` and `src/layouts/Base.astro`
- Test: `tests/e2e/project-pages.spec.ts`

**Interfaces:**
- Consumes: static `dist/projects/<name>/index.html`, the production origin, the installed fonts, `stories` and `projectHref`. The script runs after a first build, in the same way as the repository’s existing home preview script.
- Produces: committed 1200 × 630 PNGs for the 18 cases using Base. Moose retains its real map poster. Distinct titles, descriptions, canonical and image URLs for all 19.

- [ ] **Step 1: Add release assertions.** The sitemap check examines the nested case URLs separately from the index. Keep the CI contract for unknown URLs.

```ts
import { readFile, readdir } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { stories } from '../../src/data/stories';
import { projectHref } from '../../src/lib/project-routes';

const ids=Object.keys(stories);
const origin='https://pieroscv.com';
test('static outputs match the catalogue',async({request})=>{
  const paths=ids.map(projectHref);
  expect(new Set(paths).size).toBe(19);
  const xml=await readFile('dist/sitemap-0.xml','utf8');
  const urls=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
  expect(urls.filter(u=>u.startsWith('/projects/') && u!=='/projects/').sort()).toEqual(paths.sort());
  expect(urls).toContain('/projects/');
  expect((await request.get('/projects/absent-case/')).status()).toBe(404);
  expect((await readdir('dist/_astro')).join(' ')).not.toMatch(/solidworks-assembly|rviz-replay|cloudcompare-sweep/i);
});
test('all pages have shareable and independent metadata',async({page,request})=>{
  test.setTimeout(90000);
  const titles=new Set(), images=new Set(), descriptions=new Set();
  for (const id of ids) {
    const path=projectHref(id);
    const res=await page.goto(path+'?area=Robotics');
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href',origin+path);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content',origin+path);
    await expect(page.locator('[data-return]')).toHaveAttribute('href','/projects/#'+id);
    await expect(page.locator('main a[href="'+path+'"]')).toHaveCount(0);
    titles.add(await page.title());
    descriptions.add(await page.locator('meta[name=description]').getAttribute('content'));
    const img=new URL((await page.locator('meta[property="og:image"]').getAttribute('content'))!);
    expect(img.origin).toBe(origin);
    images.add(img.href);
    const photo=await request.get(img.pathname);
    expect(photo.status()).toBe(200);
    expect(photo.headers()['content-type']).toMatch(/^image\//);
  }
  expect([titles.size,descriptions.size,images.size]).toEqual([19,19,19]);
});
test('each historical anchor reveals the right linked title',async({page})=>{
  test.setTimeout(90000);
  for (const id of ids) {
    await page.goto('/projects/#'+id);
    const title=page.locator('#'+id+' h2 a');
    await expect(title).toBeInViewport();
    await expect(title).toHaveAttribute('href',projectHref(id));
  }
});
test('examples stay local',async({page})=>{
  const calls:string[]=[];
  page.on('request',r=>{
    const u=new URL(r.url());
    if (['xhr','fetch','websocket'].includes(r.resourceType()) && u.hostname!=='cloudflareinsights.com')
      calls.push(u.origin+u.pathname);
  });
  for(const id of ['purchase-orders','hotel-ai-chatbot','bora-pms','hotel-saas','retail']) {
    await page.goto(projectHref(id));
    await page.getByRole('radio').last().check();
    await expect(page.getByRole('textbox')).toHaveCount(0);
    await expect(page.locator('input[type=file]')).toHaveCount(0);
    await expect(page.locator('main a[href*="github.com"]')).toHaveCount(0);
  }
  expect(calls).toEqual([]);
});
```

- [ ] **Step 2: Run** `npm run build && npx playwright test project-pages.spec.ts`. Expect duplicate generic images for cases without photos.
- [ ] **Step 3: Add the offline generator.** Use two locally installed WOFF2 files. Generate only from built HTML using a local offline document and the browser’s screenshot API. No changes to the live DOM or external media requests. Escape the smaller set of text characters represented in the already compiled title by reading its HTML text as text only.

```js
import { chromium } from 'playwright';
import { mkdir, readFile, readdir } from 'node:fs/promises';
const output = 'public/og/projects';
const font = async name => (await readFile('node_modules/@fontsource-variable/'+name+
  '/files/'+name+'-latin-wght-normal.woff2')).toString('base64');
const display=await font('space-grotesk'), body=await font('inter');
const entries=(await readdir('dist/projects',{withFileTypes:true})).filter(d=>d.isDirectory() && d.name!=='clearpath-moose');
if (entries.length!==18) throw new Error('Expected 18 generated previews');
await mkdir(output,{recursive:true});
const browser=await chromium.launch();
try {
  for(const {name} of entries) {
    const html=await readFile('dist/projects/'+name+'/index.html','utf8');
    const title=html.match(/<title>([^<]+)<\/title>/i)?.[1].split(' | ')[0];
    if (!title || !/^[a-z0-9-]+$/.test(name)) throw new Error(name);
    const page=await browser.newPage({viewport:{width:1200,height:630},javaScriptEnabled:false});
    const card='<!doctype html><html lang="en-GB"><meta charset="utf-8"><style>'+
      '@font-face{font-family:Display;src:url(data:font/woff2;base64,'+display+')}'+
      '@font-face{font-family:Text;src:url(data:font/woff2;base64,'+body+')}'+
      'body{margin:0;background:#f2f7f9;color:#102940;padding:72px;border-top:14px solid #006e66;font:32px Text}'+
      'h1{font:680 78px/1.06 Display;letter-spacing:-3px;text-wrap:balance;margin:60px 0}'+
      'footer{position:absolute;left:72px;bottom:60px;color:#006e66}</style>'+
      '<body>Piero Flores<h1>'+title+'</h1><footer>pieroscv.com/projects/'+name+'/</footer></body></html>';
    await page.route('https://preview.invalid/**',route=>route.fulfill({contentType:'text/html',body:card}));
    await page.goto('https://preview.invalid/'+name);
    const box=await page.locator('h1').boundingBox();
    if (!box || box.y+box.height>506) throw new Error('Review title layout: '+name);
    await page.screenshot({path:output+'/'+name+'.png'});
    await page.close();
  }
} finally { await browser.close(); }
```

- [ ] **Step 4: Use the resolver for the image and verify the canonical path.** In ProjectStory.astro add this to frontmatter and replace its Base opening element. Base already uses `Astro.url.pathname` for its canonical. Route the assertion through the resolver. Ensure the Astro site uses a trailing slash in the generated case canonical even when a server accepts slashless input.

```ts
const canonicalPath=projectHref(p.slug);
if (Astro.url.pathname.replace(/\/?$/, '/')!==canonicalPath) throw new Error('Wrong story route '+p.slug);
const preview='/og'+canonicalPath.slice(0,-1)+'.png';
```

```astro
<Base title={p.title+' | Piero Flores'} description={s.teaser} ogType="article" ogImage={preview} canonicalPath={canonicalPath}>
```

In Base.astro add `canonicalPath?: string` to Props and replace its canonical declaration.

```ts
const canonical = new URL(Astro.props.canonicalPath ?? Astro.url.pathname, Astro.site);
```

- [ ] **Step 5: Build twice, verify each preview and check the generated package.** Open the 18 generated PNGs and the real Moose poster. Check contrast, apostrophes, lengths and accents. No technical diagrams from private drafts should appear. Confirm the only media in Atelier are the already public four figures and the new typographic preview.

```bash
npm run astro -- check
npm run build && node scripts/project-previews.mjs && npm run build
npx playwright test project-pages.spec.ts
git status --short -- public/og/projects
```

- [ ] **Step 6: Commit the reviewed assets and test.**

```bash
git add scripts/project-previews.mjs src/components/ProjectStory.astro src/layouts/Base.astro tests/e2e/project-pages.spec.ts public/og/projects/*.png
git commit -m "feat: give project links their own social cards and verify public outputs"
```

### Task 10: Accessibility, visual baselines and handoff

**Files:**
- Modify: `tests/e2e/a11y.spec.ts`, `tests/e2e/visual.spec.ts`, `tests/e2e/project-pages.spec.ts`, `README.md`
- Review and update intentional snapshots only: `tests/e2e/visual.spec.ts-snapshots/<page>-<viewport>-chromium-{linux,win32}.png`

**Interfaces:**
- Consumes: all 19 production paths, both rendering modes, `stories`, `projectHref` and `visual:` test names.
- Produces: reproducible local release checks with no change to the CI trigger, no publication, no repository secrets and no submission to testing services.

- [ ] **Step 1: Extend axe to the 19 cases.** Import the two modules below into a11y.spec.ts. Replace only the old literal Moose entry in the paths array with the spread shown below. Preserve current public routes and the existing test loop. Also exercise the second panel and final arc.

```ts
import { stories } from '../../src/data/stories';
import { projectHref } from '../../src/lib/project-routes';
```

```ts
  ...Object.keys(stories).map(projectHref),
```

```ts
for(const id of Object.keys(stories).filter(id=>id!=='moose-navigation')){
  test('accessible alternate evidence '+id,async({page})=>{
    await page.goto(projectHref(id));
    await page.getByRole('radio').last().check();
    const result=await new AxeBuilder({page})
      .withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
    expect(result.violations).toEqual([]);
  });
}
```

- [ ] **Step 2: Append this test matrix to project-pages.spec.ts.** Include the index and every new detail, measuring the viewport with scripts enabled and reduced motion. The empty state already has separate filter coverage.

```ts
for (const width of [320,390,768,1024,1440]) {
  test('case widths and readable actions '+width, async({page})=>{
    test.setTimeout(120000);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.setViewportSize({width,height:844});
    for(const path of ['/projects/',...ids.map(projectHref)]) {
      await page.goto(path);
      await expect(page.locator('html')).toHaveJSProperty('scrollWidth',width);
      const controls=page.locator('[data-return],.primary-case,[data-evidence] label:visible,#arc-study label:visible,#explorer button:visible');
      expect(await controls.count()).toBeGreaterThan(0);
      for(const action of await controls.all()){
        const bounds=await action.boundingBox();
        expect(bounds?.height, path).toBeGreaterThanOrEqual(44);
      }
    }
  });
}
```

- [ ] **Step 3: Update the visual matrix.** Add `{ name: 'phone', width: 390, height: 900 },` to viewports. Append these entries to pages in visual.spec.ts. Preserve the existing 0.02 pixel ratio, full-page coverage and original eight pages. A clean run covers 14 pages at five widths per platform.

```ts
  {name:'qarm-case',path:'/projects/qarm-fruit-sorting/'},
  {name:'order-case',path:'/projects/purchase-orders/'},
  {name:'tracker-case',path:'/projects/panoptes/'},
  {name:'review-case',path:'/projects/forging-skill/'},
  {name:'atelier-case',path:'/projects/atelier-metrology/'},
  {name:'moose-case',path:'/projects/clearpath-moose/'},
```

- [ ] **Step 4: Run the red baseline comparison and non-visual tests before accepting any captures.** Expect new or changed image comparisons. Correct actual clipping, missing contrast, control labels or focus defects in the originating task. Do not weaken assertions. Review first appearance, two-column alignment, focus return, tab sequence, arrow keys, touch, reduced motion, fallback text and correspondence to the data.

```bash
npm run astro -- check && npm run build && npm run test:unit
npx playwright test --grep-invert 'visual:'
npx playwright test tests/e2e/visual.spec.ts --update-snapshots=none
```

- [ ] **Step 5: Update intentional snapshots locally.** Inspect diffs under `test-results` before regeneration and check staged filenames afterwards. Win32 and Linux images must come from their respective systems. Collect Linux references in a disposable local container using the installed Playwright version, with isolated Linux dependencies. Keep the mounted source read-only and expose only the screenshot directory for writes. Run the pipeline below only when Docker is running locally in Linux mode. Otherwise use a local Linux checkout of this same feature revision with the same lockfile, copy back only reviewed Linux PNGs, and report the gate incomplete until verified. Never trigger the automatic push in `.github/workflows/update-snapshots.yml`.

```bash
npx playwright test tests/e2e/visual.spec.ts --update-snapshots=changed
npm test
version=$(node -p "require('playwright/package.json').version")
root=$(pwd -W)
MSYS_NO_PATHCONV=1 docker run --rm --ipc=host \
  --mount "type=bind,source=$root,target=/source,readonly" \
  --mount "type=bind,source=$root/tests/e2e/visual.spec.ts-snapshots,target=/review" \
  "mcr.microsoft.com/playwright:v$version-noble" bash -ec '
    mkdir -p /tmp/app
    cd /source
    tar --exclude=.git --exclude=node_modules --exclude=dist --exclude=.astro --exclude=test-results -cf - . | tar -xf - -C /tmp/app
    cd /tmp/app
    npm ci
    npm run build
    npx playwright test tests/e2e/visual.spec.ts --update-snapshots=changed
    npm test
    cp tests/e2e/visual.spec.ts-snapshots/*-linux.png /review/
  '
```

- [ ] **Step 6: Update README.md under “Keeping the portfolio current”.** Replace the old four-featured instruction with this block.

```md
- Preserve the 19 legacy anchor IDs and seven current featured cards. Edit project facts in src/data/projects.ts and comparisons in src/data/stories.ts. Cross-link by project ID.
- Use src/lib/project-routes.ts for page destinations. Moose keeps /projects/clearpath-moose/ and Atelier keeps /projects/atelier-metrology/. Both are excluded from the shared route.
- Keep public project media in src/assets/projects. Use fictional business examples and approved material only. No client data or internal documents belong in the public build.
- After title or route changes run npm run build, node scripts/project-previews.mjs, then npm run build again. Review the generated cards. The home preview is separate.
- Run npm run astro -- check, npm test and review layouts at 320, 390, 768, 1024 and 1440 px. Check both Linux and Windows visual baselines.
```

- [ ] **Step 7: Compare release evidence with the baseline.** Repeat the baseline transfer measurement. Record the before/after figures and any additional requests. Check no map data, project videos, client documents or project-specific scripts for other cases load on the index. The pre-existing FIAB animation can load in view when motion is permitted. Inspect the built HTML, example controls and alt text. Verify page links still work offline from the static preview with GitHub inaccessible. No personal information should be sent by demo interaction. If the existing analytics token is active, count case paths only. Do not instrument choices or query text.
- [ ] **Step 8: Commit only reviewed files.** Check status for unexpected images, documentation, configuration or private material first. Leave the local feature branch unpublished.

```bash
git diff --check
git status --short
git add README.md tests/e2e/{a11y,visual,project-pages}.spec.ts tests/e2e/visual.spec.ts-snapshots/*-chromium-{win32,linux}.png
git diff --cached --stat
git commit -m "test: cover project accessibility and responsive release checks"
git status --short
```

## Cierre, validación y reversión

| Requisito de la especificación | Comprobación |
| --- | --- |
| Identidad, rutas, datos, enlaces heredados | 1, 3, 4, 5, 6, 7 y 9 |
| Contribución, evidencia, limitaciones, privacidad | 2, 3, 4, 5, 6 y 9 |
| Navegación, estado, filtros, búsqueda y salida sin scripts | 4 a 8 |
| Metadatos, rendimiento, accesibilidad, medios y coste | 4, 5, 6, 8, 9 y 10 |
| Medición, verificación manual, publicación y reversibilidad | 8, 9, 10 y este cierre |

Entregar la URL local de revisión, los archivos cambiados y los resultados reales de cada suite. Proponer la prueba de comprensión de la especificación a una persona ajena al desarrollo cuando Piero disponga de un participante. Mantenerla separada de la verificación automática. No contactar a terceros ni afirmar que ya se ha realizado.

La integración en producción es una decisión posterior de Piero. En local conservar la rama y la revisión auditada para comparar. Ante una regresión aislada de enlaces, revertir primero el commit de retorno y después el de navegación en orden inverso, con `git revert` sobre los identificadores verificados por `git log --oneline`. Mantener las páginas de detalle disponibles, actualizar las pruebas y capturas que dependen de los enlaces, y repetir todas las validaciones. Para una regresión general tras una publicación autorizada, restaurar la última versión válida desde el historial de despliegues y verificar el índice, el CV y Moose. No borrar la rama de Atelier ni reescribir el historial.
