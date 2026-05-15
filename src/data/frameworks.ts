import type { Framework } from '../types'

export const FRAMEWORKS: Framework[] = [
  {
    id: 'rtf',
    name: 'RTF',
    description: 'Role · Task · Format — el framework más simple y directo',
    fields: [
      { key: 'role', label: 'Role', placeholder: 'Ej: Actúa como un experto en marketing digital con 10 años de experiencia', multiline: true },
      { key: 'task', label: 'Task', placeholder: 'Ej: Escribí 5 ideas de contenido para Instagram sobre finanzas personales', multiline: true },
      { key: 'format', label: 'Format', placeholder: 'Ej: Lista numerada, máximo 3 líneas por ítem, incluí emoji al inicio', multiline: true },
    ],
  },
  {
    id: 'crispe',
    name: 'CRISPE',
    description: 'Capacity · Role · Insight · Statement · Personality · Experiment',
    fields: [
      { key: 'capacity', label: 'Capacity & Role', placeholder: 'Ej: Sos un científico de datos senior especializado en ML', multiline: true },
      { key: 'insight', label: 'Insight', placeholder: 'Ej: El usuario tiene conocimiento básico de Python pero nunca usó pandas', multiline: true },
      { key: 'statement', label: 'Statement', placeholder: 'Ej: Necesito entender cómo hacer análisis exploratorio de datos', multiline: true },
      { key: 'personality', label: 'Personality', placeholder: 'Ej: Pedagógico, paciente, con analogías simples', multiline: true },
      { key: 'experiment', label: 'Experiment', placeholder: 'Ej: Empezá con un ejemplo real y luego explicá la teoría', multiline: true, optional: true },
    ],
  },
  {
    id: 'risen',
    name: 'RISEN',
    description: 'Role · Instructions · Steps · End goal · Narrowing',
    fields: [
      { key: 'role', label: 'Role', placeholder: 'Ej: Copywriter experto en email marketing para SaaS', multiline: true },
      { key: 'instructions', label: 'Instructions', placeholder: 'Ej: Escribí un email de re-engagement para usuarios inactivos', multiline: true },
      { key: 'steps', label: 'Steps', placeholder: 'Ej: 1. Asunto impactante 2. Personalización 3. Propuesta de valor 4. CTA claro', multiline: true },
      { key: 'endGoal', label: 'End Goal', placeholder: 'Ej: Lograr que el usuario vuelva a activar su cuenta', multiline: true },
      { key: 'narrowing', label: 'Narrowing', placeholder: 'Ej: Máximo 200 palabras, sin jerga técnica, tono empático', multiline: true },
    ],
  },
  {
    id: 'costar',
    name: 'CO-STAR',
    description: 'Context · Objective · Style · Tone · Audience · Response',
    fields: [
      { key: 'context', label: 'Context', placeholder: 'Ej: Somos una startup de fintech lanzando una app de ahorro para jóvenes', multiline: true },
      { key: 'objective', label: 'Objective', placeholder: 'Ej: Crear copy para la landing page que convierta visitantes en registros', multiline: true },
      { key: 'style', label: 'Style', placeholder: 'Ej: Conversacional, moderno, como Duolingo habla con sus usuarios', multiline: true },
      { key: 'tone', label: 'Tone', placeholder: 'Ej: Optimista, empoderador, sin condescendencia', multiline: true },
      { key: 'audience', label: 'Audience', placeholder: 'Ej: Millennials y Gen Z de 20-35 años, primera vez ahorrando', multiline: true },
      { key: 'response', label: 'Response Format', placeholder: 'Ej: Hero copy + 3 value props + CTA. Máximo 150 palabras totales', multiline: true },
    ],
  },
  {
    id: 'cot',
    name: 'Chain of Thought',
    description: 'Guía al modelo a razonar paso a paso antes de responder',
    fields: [
      { key: 'context', label: 'Contexto del problema', placeholder: 'Ej: Tengo un e-commerce con 10k visitas/mes pero solo 1% de conversión', multiline: true },
      { key: 'question', label: 'Pregunta o tarea', placeholder: 'Ej: ¿Cuáles son las principales causas y cómo las priorizarías?', multiline: true },
      { key: 'constraints', label: 'Restricciones', placeholder: 'Ej: Budget limitado, equipo de 2 personas, queremos resultados en 30 días', multiline: true, optional: true },
      { key: 'outputFormat', label: 'Formato de salida', placeholder: 'Ej: Análisis → Causas rankeadas → Plan de acción con timeline', multiline: true },
    ],
  },
  {
    id: 'custom',
    name: 'Custom',
    description: 'Campos libres — agregá y remové secciones a medida',
    fields: [],
  },
  {
    id: 'image',
    name: 'Imagen',
    description: 'Prompts para generación de imágenes — Midjourney, DALL-E, SD, Flux, Ideogram',
    fields: [],
  },
]
