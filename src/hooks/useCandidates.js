import { useEffect, useMemo, useState } from 'react'
import { getCandidates } from '../services/candidateService'

function useCandidates() {
  const [candidates, setCandidates] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState('Todos')

  useEffect(() => {
    let isMounted = true

    getCandidates()
      .then((data) => {
        if (isMounted) setCandidates(data)
      })
      .catch(() => {
        if (isMounted) setError('No pudimos cargar los currículums. Intenta nuevamente.')
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [])

  const filteredCandidates = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('es')

    return candidates.filter((candidate) => {
      const matchesQuery = !normalizedQuery || [
        candidate.name,
        candidate.email,
        candidate.role,
        ...candidate.skills,
      ].some((value) => value.toLocaleLowerCase('es').includes(normalizedQuery))
      const matchesFilter = activeFilter === 'Todos' || candidate.status === activeFilter
      return matchesQuery && matchesFilter
    })
  }, [activeFilter, candidates, query])

  return {
    candidates,
    filteredCandidates,
    isLoading,
    error,
    query,
    setQuery,
    activeFilter,
    setActiveFilter,
  }
}

export default useCandidates
