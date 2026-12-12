import { useState } from 'react'
import { createProcessAudit } from '../services/auditService'

function useAudit() {
  const [isAuditing, setIsAuditing] = useState(false)
  const [error, setError] = useState('')

  async function runAudit(process) {
    setIsAuditing(true)
    setError('')

    try {
      return await createProcessAudit(process)
    } catch (auditError) {
      setError(auditError instanceof Error ? auditError.message : 'No se pudo completar la auditoría.')
      return null
    } finally {
      setIsAuditing(false)
    }
  }

  return { isAuditing, error, runAudit, clearError: () => setError('') }
}

export default useAudit
