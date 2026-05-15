import type { Modifier } from '../types'

export const MODIFIERS: Modifier[] = [
  { id: 'step-by-step', label: 'Paso a paso', text: 'Pensá paso a paso antes de dar tu respuesta final.' },
  { id: 'examples', label: 'Con ejemplos', text: 'Incluí al menos 2 ejemplos concretos para ilustrar.' },
  { id: 'word-limit', label: 'Límite de palabras', text: 'Limitá tu respuesta a {input} palabras.', hasInput: true, inputPlaceholder: '300', inputDefault: '300' },
  { id: 'no-clichés', label: 'Sin clichés', text: 'Evitá frases hechas, clichés y expresiones genéricas.' },
  { id: 'spanish', label: 'En español', text: 'Respondé siempre en español rioplatense.' },
  { id: 'english', label: 'In English', text: 'Respond in clear, professional English.' },
  { id: 'casual', label: 'Tono casual', text: 'Usá un tono conversacional y relajado, como si hablaras con un amigo.' },
  { id: 'formal', label: 'Tono formal', text: 'Mantené un tono profesional y formal en toda la respuesta.' },
  { id: 'pros-cons', label: 'Pros y contras', text: 'Incluí una sección de ventajas y desventajas.' },
  { id: 'bullet-points', label: 'Bullet points', text: 'Organizá la respuesta con bullets o listas.' },
  { id: 'no-markdown', label: 'Sin markdown', text: 'No uses markdown ni formato especial. Solo texto plano.' },
  { id: 'tldr', label: 'TL;DR al final', text: 'Agregá un resumen de 2-3 líneas al final bajo el título "TL;DR:".' },
  { id: 'emoji', label: 'Con emoji', text: 'Usá emojis con moderación para destacar puntos clave.' },
  { id: 'tables', label: 'Usá tablas', text: 'Cuando sea apropiado, presentá comparaciones en tabla.' },
  { id: 'code-blocks', label: 'Bloques de código', text: 'Todo código debe estar en bloques con el lenguaje especificado.' },
  { id: 'sources', label: 'Citá fuentes', text: 'Indica cuando algo es una suposición vs. hecho establecido.' },
  { id: 'devil-advocate', label: 'Abogado del diablo', text: 'También presentá el argumento contrario o la perspectiva opuesta.' },
  { id: 'eli5', label: 'ELI5', text: 'Explicá como si el lector tuviera 10 años, sin tecnicismos.' },
]
