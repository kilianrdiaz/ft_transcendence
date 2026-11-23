# Planly — sistema de diseño

Estilo social, limpio y adaptable. Tailwind v4, `src/index.css`, `components/ui/styles.ts` y `components/ui/Controls.tsx`. La aplicación mantiene el selector de tema existente.

| Token | Claro | Oscuro |
|---|---|---|
| Principal | violet-600 (#7c3aed) | violet-500 (#8b5cf6) |
| Fondo | slate-50 | slate-950 |
| Tarjeta | white | slate-900 |
| Texto | slate-900 | slate-100 |
| Borde | slate-200 | slate-700 |
| Estado positivo | emerald-600/700 | emerald-300/400 |
| Estado de error | rose-700/800 | rose-200/300 |

Tipografía: Inter si está disponible en el sistema; fallback system-ui. Títulos `pageTitle`, secciones `sectionTitle`, cuerpo text-sm, ayudas text-xs. Espaciado de Tailwind, superficies 2xl, botones xl. No codificar estados únicamente por color; usar texto. Para eventos aplica `readableTextColor` con cálculo de luminancia.

## Componentes

| Componente | Uso |
|---|---|
| Button | Primario, secundario, destructivo, disabled y submit |
| Input | Campo de formulario |
| Select | Opciones |
| Field | Etiqueta y control |
| Card | Contenedor de contenido |
| Badge | Estado corto |
| Spinner | Cargando |
| Notice | Éxito y error |
| Avatar | Imagen o inicial |
| ImagePicker | Selección y vista previa de imagen |
| PageHeading | Cabecera y acción de creación |
| EmptyState | Lista vacía |
| Presence | Estado de amistad online/no disponible |
| ToastProvider | Avisos de mutaciones |
| EventCard | Tarjeta de evento |

Iconos: mantener símbolos de navegación coherentes del proyecto (⌂ inicio, ▦ calendario, ◎ explorar, ▤ mis eventos, ♧ amigos/grupos, ✉ mensajes, ◉ perfil, ◷ disponibilidad) y proporcionar etiqueta accessible. Revisar unificación del resto de iconos y componentes antiguos: no basta documentar para afirmar que el módulo está validado. No declarar cumplimiento WCAG completo sin auditoría.
