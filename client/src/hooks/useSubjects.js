import { useCallback, useEffect, useState } from 'react';
import { subjectService } from '../services/subjectService';
import { useAuth } from './useAuth';

export function useSubjects() {
  const { user, loading: authLoading } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSubjects = useCallback(async () => {
    if (!user) {
      setSubjects([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await subjectService.getSubjects();
      setSubjects(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading) {
      fetchSubjects();
    }
  }, [authLoading, fetchSubjects]);

  const addSubject = useCallback(async (payload) => {
    const created = await subjectService.createSubject(payload);
    setSubjects((prev) => [...prev, created]);
    return created;
  }, []);

  return {
    subjects,
    loading,
    error,
    addSubject,
    refetch: fetchSubjects,
  };
}
