export async function createProcessAudit(process) {
  const response = await fetch('/api/audits', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      jobTitle: process.title,
      offer: process.offer,
    }),
  })

  let payload
  try {
    payload = await response.json()
  } catch {
    throw new Error('El servidor devolvió una respuesta inválida.')
  }

  if (!response.ok) {
    throw new Error(payload.error || 'No se pudo completar la auditoría.')
  }

  return payload
}
