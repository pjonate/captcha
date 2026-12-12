import { useEffect, useMemo, useState } from 'react'
import { getRecruitmentProcesses } from '../services/candidateService'

function useRecruitmentProcesses() {
  const [processes, setProcesses] = useState([])
  const [selectedProcessId, setSelectedProcessId] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')

  useEffect(() => {
    let isMounted = true

    getRecruitmentProcesses()
      .then((data) => {
        if (!isMounted) return
        setProcesses(data)
        setSelectedProcessId(data[0]?.id || '')
      })
      .catch(() => {
        if (isMounted) setError('No pudimos cargar los procesos. Intenta nuevamente.')
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [])

  const activeProcess = processes.find((process) => process.id === selectedProcessId) || processes[0]

  const filteredCandidates = useMemo(() => {
    if (!activeProcess) return []

    const normalizedQuery = query.trim().toLocaleLowerCase('es')
    if (!normalizedQuery) return activeProcess.candidates

    return activeProcess.candidates.filter((candidate) => [
      candidate.name,
      candidate.age,
      candidate.location,
      candidate.experience,
      candidate.auditLabel,
      candidate.adjustmentRequest,
      candidate.atsReason,
    ].some((value) => value.toLocaleLowerCase('es').includes(normalizedQuery)))
  }, [activeProcess, query])

  function selectProcess(processId) {
    setSelectedProcessId(processId)
    setQuery('')
  }

  return {
    processes,
    activeProcess,
    filteredCandidates,
    isLoading,
    error,
    query,
    setQuery,
    selectProcess,
  }
}

export default useRecruitmentProcesses
