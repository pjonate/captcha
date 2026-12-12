# Escudo Laboral

Aplicación React para revisar de forma preventiva dos procesos sintéticos de selección. Incluye antecedentes locales de postulantes, currículums descargables y un informe de auditoría de ofertas generado con Gemini. El informe apoya la revisión humana; no toma decisiones de contratación.

## Requisitos

- Node.js 20.19 o posterior, o 22.12 o posterior (requisito de Vite 8).
- Una clave de API de Google AI Studio con acceso al modelo configurado.

## Configuración de Gemini

1. Crea una clave de API en [Google AI Studio](https://aistudio.google.com/apikey).
2. Desde la raíz del proyecto, copia `.env.example` como `.env`:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Abre `.env` y reemplaza `GEMINI_API_KEY` por tu clave. Si tu cuenta no tiene acceso al modelo predeterminado, configura `GEMINI_MODEL` con un modelo disponible para esa clave.
4. Inicia el proyecto:

   ```powershell
   npm install
   npm run dev
   ```

El comando inicia Vite y el servidor local de auditoría. Abre la dirección que indique Vite. La clave permanece en el servidor y `.env` está excluido de Git; no la escribas en archivos del frontend ni la compartas.

## System Instructions

Las instrucciones que rigen las auditorías están en `server/auditInstructions.js`, junto con el esquema del informe. Puedes editar `AUDIT_SYSTEM_INSTRUCTION` para adaptar la metodología. Para usar las mismas instrucciones en un prompt guardado en AI Studio, copia allí el texto de esa constante: los prompts guardados en AI Studio no se importan automáticamente a esta aplicación.

La llamada a Gemini recibe únicamente el título del puesto y el texto de la oferta del proceso seleccionado. Nombres, edades, currículums, motivos de descarte del ATS y ajustes declarados se mantienen en el navegador y se agregan en una sección local del informe. La integración usa `store: false`; aun así, verifica que el envío del texto de las ofertas a Google cumpla las políticas de privacidad de tu organización.

## Diseño del informe

Gemini entrega un resumen, nivel de riesgo orientativo, hallazgos con evidencia y recomendaciones, análisis de justicia/transparencia/accesibilidad/impacto socioeconómico, propuesta de redacción y una lista de revisión humana. La instrucción prohíbe puntuar o clasificar postulantes, inferir diagnósticos y recomendar decisiones individuales. El resultado debe verificarse por una persona y no sustituye asesoría legal.

## Comandos

- `npm run dev`: inicia el frontend y el API local de auditoría.
- `npm run dev:web`: inicia solo Vite.
- `npm run dev:api`: inicia solo el API. Requiere `.env` para llamar a Gemini.
- `npm run build`: genera la versión de producción del frontend.
- `npm run lint`: ejecuta ESLint.
- `npm run preview`: sirve localmente el build de Vite.

El API escucha únicamente en `127.0.0.1` y Vite reenvía `/api` al servidor local durante el desarrollo. Antes de desplegarlo, añade autenticación, límites de uso y controles adecuados para producción.

Si ya hay una instancia anterior de Vite abierta en el puerto 5173, detenla y vuelve a ejecutar `npm run dev` para que se cargue la configuración nueva del proxy.
