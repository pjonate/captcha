import { createServer } from 'node:http'
import { Buffer } from 'node:buffer'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { auditJobOffer } from './geminiAudit.js'

try {
  process.loadEnvFile(fileURLToPath(new URL('../.env', import.meta.url)))
} catch (error) {
  if (error.code !== 'ENOENT') throw error
}

const maxBodyBytes = 20_000
const port = Number(process.env.API_PORT || 3001)

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  })
  response.end(JSON.stringify(payload))
}

function requestError(statusCode, message) {
  const error = new Error(message)
  error.statusCode = statusCode
  return error
}

async function readJsonBody(request) {
  const chunks = []
  let size = 0

  for await (const chunk of request) {
    size += chunk.length
    if (size > maxBodyBytes) {
      throw requestError(413, 'La solicitud supera el tamaño permitido.')
    }
    chunks.push(chunk)
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    throw requestError(400, 'El cuerpo de la solicitud debe ser JSON válido.')
  }
}

function validateAuditRequest(body) {
  const expectedKeys = ['jobTitle', 'offer']
  const receivedKeys = body && typeof body === 'object' && !Array.isArray(body)
    ? Object.keys(body).sort()
    : []

  if (receivedKeys.length !== expectedKeys.length || !expectedKeys.every((key, index) => receivedKeys[index] === key)) {
    throw requestError(400, 'La solicitud solo puede incluir el título del puesto y el texto de la oferta.')
  }

  if (typeof body.jobTitle !== 'string' || body.jobTitle.trim().length === 0 || body.jobTitle.length > 200) {
    throw requestError(400, 'El título del puesto es obligatorio y no debe superar 200 caracteres.')
  }

  if (typeof body.offer !== 'string' || body.offer.trim().length === 0 || body.offer.length > 15_000) {
    throw requestError(400, 'La oferta es obligatoria y no debe superar 15.000 caracteres.')
  }

  return { jobTitle: body.jobTitle.trim(), offer: body.offer.trim() }
}

const server = createServer(async (request, response) => {
  if (request.method === 'GET' && request.url === '/api/health') {
    sendJson(response, 200, { status: 'ok', geminiConfigured: Boolean(process.env.GEMINI_API_KEY) })
    return
  }

  if (request.method !== 'POST' || request.url !== '/api/audits') {
    sendJson(response, 404, { error: 'Ruta no encontrada.' })
    return
  }

  try {
    if (!request.headers['content-type']?.includes('application/json')) {
      throw requestError(415, 'El contenido debe enviarse como application/json.')
    }

    const auditInput = validateAuditRequest(await readJsonBody(request))
    const result = await auditJobOffer(auditInput)
    sendJson(response, 200, result)
  } catch (error) {
    const statusCode = error.statusCode || 502
    if (statusCode >= 500) {
      console.error('Error al auditar la oferta con Gemini:', error.message)
    }
    sendJson(response, statusCode, {
      error: statusCode === 502
        ? 'Gemini no pudo completar la auditoría. Revisa el modelo y la clave de AI Studio.'
        : error.message,
    })
  }
})

if (!Number.isInteger(port) || port < 1 || port > 65_535) {
  throw new Error('API_PORT debe ser un puerto válido.')
}

server.requestTimeout = 120_000
server.listen(port, '127.0.0.1', () => {
  console.log(`Audit API escuchando en http://127.0.0.1:${port}`)
})
