import { useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useErpStore } from '../store/useErpStore';
import { ROLES } from '../utils/constants';

export function useActiveSandbox() {
  const { user } = useAuth();
  const { core, sandboxes, activeTrainingStudentId, ensureSandbox } = useErpStore();

  const targetStudentId =
    user?.role === ROLES.STUDENT ? user.linkedId : activeTrainingStudentId || 'GE-2025-001';

  const student = useMemo(
    () => core?.students?.find((s) => s.id === targetStudentId) || core?.students?.[0] || null,
    [core?.students, targetStudentId]
  );

  useEffect(() => {
    if (targetStudentId) {
      ensureSandbox(targetStudentId);
    }
  }, [targetStudentId, ensureSandbox]);

  const sandbox = sandboxes[targetStudentId] || null;

  return { studentId: targetStudentId, student, sandbox };
}
