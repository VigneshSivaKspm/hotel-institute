import { useAuth } from '../context/AuthContext';
import { useErpStore } from '../store/useErpStore';

export function useCurrentStudent() {
  const { user } = useAuth();
  const { core, activeTrainingStudentId } = useErpStore();
  const students = core?.students || [];
  const targetId = user?.role === 'student' ? user.linkedId : activeTrainingStudentId;
  return students.find((s) => s.id === targetId) || students[0] || null;
}
