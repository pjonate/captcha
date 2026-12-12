import process from 'node:process'
import { GoogleGenAI } from '@google/genai'
import { AUDIT_RESPONSE_SCHEMA, AUDIT_SYSTEM_INSTRUCTION } from './auditInstructions.js'

const riskLevels = ['alto', 'medio', 'bajo']
const findingSeverities = ['alta', 'media', 'baja']
const analysisDimensions = ['fairness', 'transparency', 'accessibility', 'socioeconomicImpact']

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0
}

function validateReport(report) {
  if (
    !report ||
    typeof report !== 'object' ||
    !isNonEmptyString(report.executiveSummary) ||
    !riskLevels.includes(report.overallRisk) ||
    !isNonEmptyString(report.suggestedRewrite) ||
    !Array.isArray(report.findings) ||
    !Array.isArray(report.reviewChecklist) ||
    !Array.isArray(report.limitations) ||
    !analysisDimensions.every((dimension) => isNonEmptyString(report[dimension])) ||
    !report.reviewChecklist.every(isNonEmptyString) ||
    !report.limitations.every(isNonEmptyString)
  ) {
    throw new Error('Gemini devolvió un informe incompleto o con un formato inválido.')
  }

  const findingsAreValid = report.findings.every((finding) => (
    finding &&
    isNonEmptyString(finding.title) &&
    isNonEmptyString(finding.category) &&
    findingSeverities.includes(finding.severity) &&
    isNonEmptyString(finding.evidence) &&
    isNonEmptyString(finding.analysis) &&
    isNonEmptyString(finding.recommendation)
  ))

  if (!findingsAreValid) {
    throw new Error('Gemini devolvió hallazgos con campos incompletos.')
  }

  return report
}

export async function auditJobOffer({ jobTitle, offer }) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    const error = new Error('Falta GEMINI_API_KEY. Configura la clave de AI Studio en .env.')
    error.statusCode = 503
    throw error
  }

  const model = process.env.GEMINI_MODEL || 'gemini-4-hydrogen'
  const client = new GoogleGenAI({ apiKey })
  const interaction = await client.interactions.create({
    model,
    system_instruction: AUDIT_SYSTEM_INSTRUCTION,
    input: JSON.stringify({ jobTitle, offer }),
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: AUDIT_RESPONSE_SCHEMA,
    },
    store: false,
  })

  if (!isNonEmptyString(interaction.output_text)) {
    throw new Error('Gemini no devolvió texto para el informe.')
  }

  let parsedReport
  try {
    parsedReport = JSON.parse(interaction.output_text)
  } catch {
    throw new Error('Gemini devolvió una respuesta que no es JSON válido.')
  }

  return {
    report: validateReport(parsedReport),
    model,
    generatedAt: new Date().toISOString(),
  }
}
