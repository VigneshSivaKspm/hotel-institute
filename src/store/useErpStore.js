import { create } from 'zustand';
import {
  clearAllDatabase,
  loadAllSandboxes,
  loadCoreState,
  saveAllSandboxes,
  saveCoreState,
  saveStudentSandbox,
} from '../services/indexedDb';
import { generateInstituteSeedData } from '../data/instituteSeed';
import { createInitialHotelSandbox } from '../data/hotelSeed';
import {
  addDaysISO,
  calculateGrade,
  calculateHotelRoomGst,
  generateId,
  todayISO,
} from '../utils/formatters';

function persistCore(core) {
  saveCoreState(core);
}

export const useErpStore = create((set, get) => ({
  initialized: false,
  loading: true,
  core: null,
  sandboxes: {},
  academicYearFilter: '2025-26',
  activeTrainingStudentId: 'GE-2025-001',

  setAcademicYearFilter: (year) => set({ academicYearFilter: year }),
  setActiveTrainingStudentId: (studentId) => {
    get().ensureSandbox(studentId);
    set({ activeTrainingStudentId: studentId });
  },

  initStore: async () => {
    set({ loading: true });
    let core = await loadCoreState();
    let sandboxes = await loadAllSandboxes();

    if (!core || !Array.isArray(core.students) || core.students.length === 0) {
      const seed = generateInstituteSeedData();
      core = seed.core;
      sandboxes = seed.sandboxes;
      await saveCoreState(core);
      await saveAllSandboxes(sandboxes);
    }

    set({
      core,
      sandboxes: sandboxes || {},
      academicYearFilter: core.settings?.academicYear || '2025-26',
      initialized: true,
      loading: false,
    });
  },

  // Generic helper to mutate a core collection cleanly
  mutateCore: (updater) => {
    const prevCore = get().core;
    if (!prevCore) return;
    const nextCore = updater(prevCore);
    persistCore(nextCore);
    set({ core: nextCore });
  },

  addCollectionItem: (collectionKey, item) => {
    get().mutateCore((core) => ({
      ...core,
      [collectionKey]: [item, ...(core[collectionKey] || [])],
    }));
  },

  updateCollectionItem: (collectionKey, id, patch) => {
    get().mutateCore((core) => ({
      ...core,
      [collectionKey]: (core[collectionKey] || []).map((row) =>
        row.id === id ? { ...row, ...patch } : row
      ),
    }));
  },

  deleteCollectionItem: (collectionKey, id) => {
    get().mutateCore((core) => ({
      ...core,
      [collectionKey]: (core[collectionKey] || []).filter((row) => row.id !== id),
    }));
  },

  updateSettings: (patch) => {
    get().mutateCore((core) => ({
      ...core,
      settings: { ...core.settings, ...patch },
    }));
  },

  // Connected Admission Workflow: Creates Student + Updates Batch + Initializes Fee + Allocates Hostel + Seeds Virtual Hotel
  admitStudent: (payload) => {
    const core = get().core;
    if (!core) return null;

    const course = core.courses.find((c) => c.id === payload.courseId) || core.courses[0];
    const batch = core.batches.find((b) => b.id === payload.batchId) || core.batches[0];
    const newStudentId = generateId('GE-2025', core.students, 3);
    const batchCount = core.students.filter((s) => s.batchId === batch.id).length;

    const scholarshipAmt = Number(payload.scholarshipAmount || 0);
    const hostelOpted = Boolean(payload.hostelResident);
    const hostelFee = hostelOpted ? 60000 : 0;
    const totalFee = Math.max(0, course.totalFee + hostelFee - scholarshipAmt);
    const initialPay = Math.min(totalFee, Math.max(0, Number(payload.initialPayment || 0)));
    const pendingFee = Math.max(0, totalFee - initialPay);

    const newStudent = {
      id: newStudentId,
      rollNo: `${batch.code}-${String(batchCount + 1).padStart(2, '0')}`,
      name: payload.name.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      gender: payload.gender || 'Male',
      dob: payload.dob || '2005-05-15',
      city: payload.city || 'Mumbai',
      courseId: course.id,
      courseName: course.name,
      batchId: batch.id,
      batchCode: batch.code,
      academicYear: batch.academicYear,
      semester: batch.semester || 1,
      admissionDate: todayISO(),
      guardianName: payload.guardianName || 'Guardian',
      guardianPhone: payload.guardianPhone || payload.phone,
      totalFee,
      scholarshipAmount: scholarshipAmt,
      paidFee: initialPay,
      pendingFee,
      hostelResident: hostelOpted,
      attendancePct: 100,
      cgpa: 0,
      status: 'Active',
      practicalScoreAvg: 0,
      skillBadges: ['Hospitality Induction'],
    };

    const nextTransactions = [...core.feeTransactions];
    if (initialPay > 0) {
      const txnId = generateId('TXN', nextTransactions, 4);
      nextTransactions.unshift({
        id: txnId,
        receiptNo: `GE-RCP-${10001 + nextTransactions.length}`,
        studentId: newStudent.id,
        studentName: newStudent.name,
        courseId: course.id,
        courseName: course.name,
        batchId: batch.id,
        academicYear: batch.academicYear,
        date: todayISO(),
        feeHead: 'Admission & Tuition Fee',
        description: 'Admission Enrollment Initial Fee Payment',
        amount: initialPay,
        mode: payload.paymentMode || 'UPI',
        reference: payload.paymentRef || `ADM-${Date.now().toString().slice(-6)}`,
        status: 'Paid',
        collectedBy: payload.collectedBy || 'Admissions & Accounts Office',
      });
    }

    const nextInstallments = [...core.installments];
    if (pendingFee > 0) {
      nextInstallments.unshift({
        id: generateId('INS', nextInstallments, 3),
        studentId: newStudent.id,
        studentName: newStudent.name,
        batchId: batch.id,
        installmentNo: 2,
        dueDate: addDaysISO(todayISO(), 45),
        amount: pendingFee,
        status: 'Upcoming',
      });
    }

    let nextBeds = core.hostelBeds;
    if (hostelOpted) {
      const targetWing = newStudent.gender === 'Female' ? 'Cauvery Girls Hostel' : 'Nanda Devi Boys Hostel';
      const vacantBed = core.hostelBeds.find((b) => b.wing === targetWing && b.status === 'Vacant') ||
        core.hostelBeds.find((b) => b.status === 'Vacant');
      if (vacantBed) {
        nextBeds = core.hostelBeds.map((b) =>
          b.id === vacantBed.id
            ? {
                ...b,
                studentId: newStudent.id,
                studentName: newStudent.name,
                status: 'Occupied',
                messPlan: 'Full Veg/Non-Veg Mess',
              }
            : b
        );
      }
    }

    let nextEnquiries = core.enquiries;
    if (payload.enquiryId) {
      nextEnquiries = core.enquiries.map((e) =>
        e.id === payload.enquiryId
          ? { ...e, stage: 'Enrolled', notes: `Converted to Student ${newStudent.id}` }
          : e
      );
    }

    const nextNotifications = [
      {
        id: `NTF-${Date.now()}`,
        title: `New Admission: ${newStudent.name} (${newStudent.id}) enrolled in ${batch.code}`,
        role: 'admin',
        time: 'Just now',
        read: false,
      },
      ...core.notifications,
    ];

    const nextCore = {
      ...core,
      students: [newStudent, ...core.students],
      feeTransactions: nextTransactions,
      installments: nextInstallments,
      hostelBeds: nextBeds,
      enquiries: nextEnquiries,
      notifications: nextNotifications,
    };
    persistCore(nextCore);

    // Create independent virtual hotel sandbox for the newly admitted student
    const sandbox = createInitialHotelSandbox(newStudent.id, newStudent.name);
    saveStudentSandbox(newStudent.id, sandbox);

    set((state) => ({
      core: nextCore,
      sandboxes: { ...state.sandboxes, [newStudent.id]: sandbox },
    }));

    return newStudent;
  },

  // Connected Fee Collection
  recordFeePayment: ({ studentId, amount, mode, feeHead, description, reference, collectedBy }) => {
    const core = get().core;
    if (!core) return null;
    const student = core.students.find((s) => s.id === studentId);
    if (!student) return null;

    const payAmount = Math.max(1, Number(amount || 0));
    const txnId = generateId('TXN', core.feeTransactions, 4);
    const txn = {
      id: txnId,
      receiptNo: `GE-RCP-${10001 + core.feeTransactions.length}`,
      studentId: student.id,
      studentName: student.name,
      courseId: student.courseId,
      courseName: student.courseName,
      batchId: student.batchId,
      academicYear: student.academicYear,
      date: todayISO(),
      feeHead: feeHead || 'Tuition & Lab Fee Installment',
      description: description || 'Fee Collection Receipt',
      amount: payAmount,
      mode: mode || 'UPI',
      reference: reference || `REF-${Date.now().toString().slice(-6)}`,
      status: 'Paid',
      collectedBy: collectedBy || 'Rajeshwari Kulkarni',
    };

    const nextPaid = student.paidFee + payAmount;
    const nextPending = Math.max(0, student.totalFee - nextPaid);

    const nextStudents = core.students.map((s) =>
      s.id === studentId ? { ...s, paidFee: nextPaid, pendingFee: nextPending } : s
    );

    const nextInstallments = core.installments.map((ins) =>
      ins.studentId === studentId && nextPending === 0 ? { ...ins, status: 'Paid', amount: 0 } :
      ins.studentId === studentId ? { ...ins, amount: nextPending } : ins
    );

    let nextShifts = core.cashRegisterShifts;
    if (mode === 'Cash' && core.cashRegisterShifts?.length > 0) {
      nextShifts = core.cashRegisterShifts.map((sh, i) =>
        i === 0 && sh.status === 'Open'
          ? {
              ...sh,
              cashInflows: sh.cashInflows + payAmount,
              closingBalance: sh.closingBalance + payAmount,
            }
          : sh
      );
    }

    const nextCore = {
      ...core,
      students: nextStudents,
      feeTransactions: [txn, ...core.feeTransactions],
      installments: nextInstallments,
      cashRegisterShifts: nextShifts,
    };
    persistCore(nextCore);
    set({ core: nextCore });
    return txn;
  },

  awardScholarship: ({ studentId, schemeName, amount, approvedBy }) => {
    const core = get().core;
    const student = core?.students.find((s) => s.id === studentId);
    if (!student) return;
    const grant = Math.max(0, Number(amount || 0));
    const entry = {
      id: generateId('SCH', core.scholarships, 3),
      studentId: student.id,
      studentName: student.name,
      schemeName,
      amount: grant,
      academicYear: student.academicYear,
      approvedBy: approvedBy || 'Dr. Vikramaditya Oberoi',
      date: todayISO(),
      status: 'Disbursed',
    };
    const nextTotal = Math.max(student.paidFee, student.totalFee - grant);
    const nextPending = Math.max(0, nextTotal - student.paidFee);

    get().mutateCore((c) => ({
      ...c,
      scholarships: [entry, ...c.scholarships],
      students: c.students.map((s) =>
        s.id === studentId
          ? {
              ...s,
              scholarshipAmount: (s.scholarshipAmount || 0) + grant,
              totalFee: nextTotal,
              pendingFee: nextPending,
            }
          : s
      ),
    }));
  },

  applyFeeDiscount: ({ studentId, reason, amount, approvedBy }) => {
    const core = get().core;
    const student = core?.students.find((s) => s.id === studentId);
    if (!student) return;
    const disc = Math.max(0, Number(amount || 0));
    const entry = {
      id: generateId('DSC', core.discounts, 2),
      studentId: student.id,
      studentName: student.name,
      reason,
      amount: disc,
      approvedBy: approvedBy || 'Rajeshwari Kulkarni',
      date: todayISO(),
      status: 'Applied',
    };
    const nextTotal = Math.max(student.paidFee, student.totalFee - disc);
    const nextPending = Math.max(0, nextTotal - student.paidFee);
    get().mutateCore((c) => ({
      ...c,
      discounts: [entry, ...c.discounts],
      students: c.students.map((s) =>
        s.id === studentId ? { ...s, totalFee: nextTotal, pendingFee: nextPending } : s
      ),
    }));
  },

  processFeeRefund: ({ studentId, reason, amount, mode }) => {
    const core = get().core;
    const student = core?.students.find((s) => s.id === studentId);
    if (!student) return;
    const amt = Math.max(0, Number(amount || 0));
    const entry = {
      id: generateId('RFD', core.refunds, 2),
      studentId: student.id,
      studentName: student.name,
      reason,
      amount: amt,
      mode: mode || 'Bank Transfer (NEFT/RTGS)',
      date: todayISO(),
      status: 'Processed',
    };
    get().mutateCore((c) => ({
      ...c,
      refunds: [entry, ...c.refunds],
      incomeExpenses: [
        {
          id: generateId('IE', c.incomeExpenses, 2),
          date: todayISO(),
          type: 'Expense',
          category: 'Student Fee / Deposit Refund',
          description: `${reason} — ${student.name} (${student.id})`,
          amount: amt,
          mode: mode || 'NEFT',
          reference: entry.id,
        },
        ...c.incomeExpenses,
      ],
      cashRegisterShifts:
        mode === 'Cash'
          ? c.cashRegisterShifts.map((sh, i) =>
              i === 0 && sh.status === 'Open'
                ? {
                    ...sh,
                    cashOutflows: sh.cashOutflows + amt,
                    closingBalance: Math.max(0, sh.closingBalance - amt),
                  }
                : sh
            )
          : c.cashRegisterShifts,
    }));
  },

  // Attendance Batch Save
  saveAttendanceBatch: ({ date, batchId, subjectName, entries }) => {
    get().mutateCore((core) => {
      const filtered = core.attendanceRecords.filter(
        (r) => !(r.date === date && r.batchId === batchId && r.subjectName === subjectName)
      );
      const newRecords = entries.map((e) => ({
        id: `ATT-${date}-${batchId}-${e.studentId}`,
        date,
        batchId,
        subjectName,
        studentId: e.studentId,
        studentName: e.studentName,
        status: e.status,
      }));
      const combined = [...newRecords, ...filtered];

      // Recalculate attendance % for modified students
      const statusMap = new Map(entries.map((e) => [e.studentId, e.status]));
      const nextStudents = core.students.map((st) => {
        if (!statusMap.has(st.id)) return st;
        const stLogs = combined.filter((r) => r.studentId === st.id);
        if (stLogs.length === 0) return st;
        const presentCount = stLogs.filter((r) => r.status === 'Present' || r.status === 'On Duty').length;
        const pct = Number(((presentCount / stLogs.length) * 100).toFixed(1));
        return { ...st, attendancePct: pct };
      });

      return { ...core, attendanceRecords: combined, students: nextStudents };
    });
  },

  // Marks Entry Save
  saveExamMarksBatch: (examId, marksRows) => {
    get().mutateCore((core) => {
      const exam = core.exams.find((e) => e.id === examId);
      if (!exam) return core;

      const others = core.examMarks.filter((m) => m.examId !== examId);
      const updatedRows = marksRows.map((row) => {
        const theory = Number(row.theoryMarks || 0);
        const practical = Number(row.practicalMarks || 0);
        const total = theory + practical;
        const max = (exam.theoryMax || 70) + (exam.practicalMax || 30);
        const pct = (total / max) * 100;
        const { grade } = calculateGrade(pct);
        return {
          id: `MRK-${examId}-${row.studentId}`,
          examId,
          examTitle: exam.title,
          subjectName: exam.subjectName,
          studentId: row.studentId,
          studentName: row.studentName,
          batchId: exam.batchId,
          theoryMarks: theory,
          theoryMax: exam.theoryMax || 70,
          practicalMarks: practical,
          practicalMax: exam.practicalMax || 30,
          totalMarks: total,
          maxMarks: max,
          grade,
          status: pct >= (core.settings?.passingMarksPct || 40) ? 'Pass' : 'Fail',
        };
      });

      const allMarks = [...updatedRows, ...others];
      const nextStudents = core.students.map((st) => {
        const stMarks = allMarks.filter((m) => m.studentId === st.id);
        if (stMarks.length === 0) return st;
        const avgPct = stMarks.reduce((acc, m) => acc + (m.totalMarks / m.maxMarks) * 100, 0) / stMarks.length;
        return { ...st, cgpa: Number((avgPct / 10).toFixed(2)) };
      });

      return {
        ...core,
        examMarks: allMarks,
        students: nextStudents,
        exams: core.exams.map((e) => (e.id === examId ? { ...e, status: 'Published' } : e)),
      };
    });
  },

  // Library Issue & Return
  issueLibraryBook: ({ bookId, borrowerId, borrowerName, dueDate }) => {
    get().mutateCore((core) => {
      const book = core.libraryBooks.find((b) => b.id === bookId);
      if (!book || book.availableCopies <= 0) return core;
      const issue = {
        id: generateId('BISS', core.bookIssues, 3),
        bookId,
        bookTitle: book.title,
        borrowerId,
        borrowerName,
        issueDate: todayISO(),
        dueDate: dueDate || addDaysISO(todayISO(), 14),
        status: 'Issued',
        fineAmount: 0,
      };
      return {
        ...core,
        bookIssues: [issue, ...core.bookIssues],
        libraryBooks: core.libraryBooks.map((b) =>
          b.id === bookId
            ? {
                ...b,
                availableCopies: b.availableCopies - 1,
                status: b.availableCopies - 1 > 0 ? 'Available' : 'All Issued',
              }
            : b
        ),
      };
    });
  },

  returnLibraryBook: (issueId) => {
    get().mutateCore((core) => {
      const issue = core.bookIssues.find((i) => i.id === issueId);
      if (!issue || issue.status === 'Returned') return core;
      return {
        ...core,
        bookIssues: core.bookIssues.map((i) =>
          i.id === issueId ? { ...i, status: 'Returned', returnDate: todayISO() } : i
        ),
        libraryBooks: core.libraryBooks.map((b) =>
          b.id === issue.bookId
            ? { ...b, availableCopies: Math.min(b.totalCopies, b.availableCopies + 1), status: 'Available' }
            : b
        ),
      };
    });
  },

  // Hostel Bed Allocation
  allocateHostelBed: ({ bedId, studentId, messPlan }) => {
    get().mutateCore((core) => {
      const student = core.students.find((s) => s.id === studentId);
      if (!student) return core;
      return {
        ...core,
        hostelBeds: core.hostelBeds.map((b) =>
          b.id === bedId
            ? { ...b, studentId: student.id, studentName: student.name, status: 'Occupied', messPlan: messPlan || 'Full Veg/Non-Veg Mess' }
            : b
        ),
        students: core.students.map((s) => (s.id === studentId ? { ...s, hostelResident: true } : s)),
      };
    });
  },

  vacateHostelBed: (bedId) => {
    get().mutateCore((core) => {
      const bed = core.hostelBeds.find((b) => b.id === bedId);
      return {
        ...core,
        hostelBeds: core.hostelBeds.map((b) =>
          b.id === bedId ? { ...b, studentId: '', studentName: '', status: 'Vacant', messPlan: '—' } : b
        ),
        students: bed?.studentId
          ? core.students.map((s) => (s.id === bed.studentId ? { ...s, hostelResident: false } : s))
          : core.students,
      };
    });
  },

  // Student LMS & Assessment actions
  submitAssignment: ({ assignmentId, studentId, studentName, responseText }) => {
    get().mutateCore((core) => {
      const existing = core.assignmentSubmissions.find(
        (s) => s.assignmentId === assignmentId && s.studentId === studentId
      );
      if (existing) {
        return {
          ...core,
          assignmentSubmissions: core.assignmentSubmissions.map((s) =>
            s.id === existing.id
              ? { ...s, responseText, submittedDate: todayISO(), status: 'Submitted' }
              : s
          ),
        };
      }
      return {
        ...core,
        assignmentSubmissions: [
          {
            id: generateId('ASUB', core.assignmentSubmissions, 2),
            assignmentId,
            studentId,
            studentName,
            submittedDate: todayISO(),
            responseText,
            marksObtained: null,
            feedback: '',
            status: 'Submitted',
          },
          ...core.assignmentSubmissions,
        ],
      };
    });
  },

  gradeAssignmentSubmission: (submissionId, marksObtained, feedback) => {
    get().mutateCore((core) => ({
      ...core,
      assignmentSubmissions: core.assignmentSubmissions.map((s) =>
        s.id === submissionId
          ? { ...s, marksObtained: Number(marksObtained), feedback, status: 'Graded' }
          : s
      ),
    }));
  },

  submitOnlineTestAttempt: ({ testId, studentId, studentName, answers }) => {
    const core = get().core;
    const test = core?.onlineTests.find((t) => t.id === testId);
    if (!test) return null;
    let score = 0;
    test.questions.forEach((q, idx) => {
      if (Number(answers[idx]) === Number(q.correctIndex)) {
        score += Number(q.marks || 5);
      }
    });
    const attempt = {
      id: generateId('TATT', core.onlineTestAttempts, 2),
      testId,
      studentId,
      studentName,
      score,
      maxMarks: test.maxMarks,
      date: todayISO(),
      answers,
    };
    get().mutateCore((c) => ({
      ...c,
      onlineTestAttempts: [attempt, ...c.onlineTestAttempts],
    }));
    return attempt;
  },

  setVideoLessonProgress: (videoId, pct) => {
    get().mutateCore((core) => ({
      ...core,
      videoProgress: { ...(core.videoProgress || {}), [videoId]: pct },
    }));
  },

  saveStudentResume: (studentId, resumeData) => {
    get().mutateCore((core) => ({
      ...core,
      studentResumes: { ...(core.studentResumes || {}), [studentId]: resumeData },
    }));
  },

  // Practical Training Submission & Faculty Evaluation
  submitPracticalExercise: ({ scenarioId, studentId, notes }) => {
    const core = get().core;
    const scenario = core?.practicalScenarios.find((p) => p.id === scenarioId);
    const student = core?.students.find((s) => s.id === studentId);
    const sandbox = get().ensureSandbox(studentId);
    if (!scenario || !student) return null;

    const occCount = sandbox.rooms.filter((r) => r.status.startsWith('Occupied')).length;
    const snapshotSummary = `Occ Rooms: ${occCount}/50 | Invoices: ${sandbox.invoices.length} | KOTs: ${sandbox.kots.length} | Audits: ${sandbox.nightAuditHistory.length} | Complaints: ${sandbox.complaints.length}`;

    const submission = {
      id: generateId('PSUB', core.practicalSubmissions, 3),
      scenarioId: scenario.id,
      scenarioTitle: scenario.title,
      moduleKey: scenario.moduleKey,
      studentId: student.id,
      studentName: student.name,
      batchId: student.batchId,
      submittedAt: todayISO(),
      notes,
      snapshotSummary,
      status: 'Pending Review',
      scores: null,
      totalScore: null,
      facultyRemarks: '',
      evaluatedBy: '',
    };

    get().mutateCore((c) => ({
      ...c,
      practicalSubmissions: [submission, ...c.practicalSubmissions],
      notifications: [
        {
          id: `NTF-${Date.now()}`,
          title: `${student.name} submitted practical exercise: ${scenario.title}`,
          role: 'faculty',
          time: 'Just now',
          read: false,
        },
        ...c.notifications,
      ],
    }));

    return submission;
  },

  evaluatePracticalSubmission: ({ submissionId, scores, facultyRemarks, evaluatedBy }) => {
    const totalScore =
      Number(scores.technical || 0) +
      Number(scores.financial || 0) +
      Number(scores.etiquette || 0) +
      Number(scores.turnaround || 0);

    get().mutateCore((core) => {
      const target = core.practicalSubmissions.find((p) => p.id === submissionId);
      if (!target) return core;

      const nextSubmissions = core.practicalSubmissions.map((p) =>
        p.id === submissionId
          ? {
              ...p,
              scores,
              totalScore,
              facultyRemarks,
              evaluatedBy,
              status: 'Evaluated',
              evaluatedDate: todayISO(),
            }
          : p
      );

      const studentSubs = nextSubmissions.filter(
        (p) => p.studentId === target.studentId && p.status === 'Evaluated'
      );
      const avg = studentSubs.length
        ? Math.round(studentSubs.reduce((a, b) => a + (b.totalScore || 0), 0) / studentSubs.length)
        : totalScore;

      const nextStudents = core.students.map((st) => {
        if (st.id !== target.studentId) return st;
        const badges = new Set(st.skillBadges || []);
        if (totalScore >= 85) {
          badges.add(`${target.moduleKey.replace('-', ' ').toUpperCase()} Mastery`);
        }
        return { ...st, practicalScoreAvg: avg, skillBadges: [...badges] };
      });

      return {
        ...core,
        practicalSubmissions: nextSubmissions,
        students: nextStudents,
        notifications: [
          {
            id: `NTF-${Date.now()}`,
            title: `Practical Score Published: ${totalScore}/100 for ${target.scenarioTitle}`,
            role: 'student',
            time: 'Just now',
            read: false,
          },
          ...core.notifications,
        ],
      };
    });
  },

  markNotificationsRead: () => {
    get().mutateCore((core) => ({
      ...core,
      notifications: core.notifications.map((n) => ({ ...n, read: true })),
    }));
  },

  // ===========================================================================
  // INDEPENDENT PER-STUDENT VIRTUAL HOTEL SANDBOX ENGINE
  // ===========================================================================
  ensureSandbox: (studentId) => {
    const existing = get().sandboxes[studentId];
    if (existing) return existing;
    const student = get().core?.students.find((s) => s.id === studentId);
    const created = createInitialHotelSandbox(studentId, student?.name || 'Trainee Student');
    saveStudentSandbox(studentId, created);
    set((state) => ({
      sandboxes: { ...state.sandboxes, [studentId]: created },
    }));
    return created;
  },

  mutateSandbox: (studentId, updater) => {
    const current = get().ensureSandbox(studentId);
    const next = updater(current);
    saveStudentSandbox(studentId, next);
    set((state) => ({
      sandboxes: { ...state.sandboxes, [studentId]: next },
    }));
    return next;
  },

  resetSandbox: (studentId) => {
    const student = get().core?.students.find((s) => s.id === studentId);
    const fresh = createInitialHotelSandbox(studentId, student?.name || 'Trainee Student');
    saveStudentSandbox(studentId, fresh);
    set((state) => ({
      sandboxes: { ...state.sandboxes, [studentId]: fresh },
    }));
    return fresh;
  },

  // Hotel Actions
  hotelCreateReservation: (studentId, payload) => {
    let created = null;
    get().mutateSandbox(studentId, (sb) => {
      const cat = sb.roomCategories.find((c) => c.id === payload.categoryId) || sb.roomCategories[0];
      let guest = sb.guests.find((g) => g.id === payload.guestId);
      let nextGuests = sb.guests;
      if (!guest) {
        guest = {
          id: generateId('GST', sb.guests, 3),
          name: payload.guestName,
          email: payload.guestEmail || 'guest@demo-hotel.in',
          phone: payload.guestPhone || '+91 98000 00000',
          city: payload.city || 'Mumbai',
          idType: payload.idType || 'Passport',
          idNumber: payload.idNumber || 'IND-DEMO-01',
          vipTier: payload.vipTier || 'Standard',
          nationality: 'Indian',
          preferences: payload.specialRequest || '',
          staysCount: 1,
        };
        nextGuests = [guest, ...sb.guests];
      }

      const res = {
        id: generateId('RES', sb.reservations, 4),
        guestId: guest.id,
        guestName: guest.name,
        guestPhone: guest.phone,
        categoryId: cat.id,
        categoryName: cat.name,
        roomId: payload.roomId || '',
        roomNumber: payload.roomNumber || '',
        checkIn: payload.checkIn || sb.businessDate,
        checkOut: payload.checkOut || addDaysISO(sb.businessDate, 2),
        adults: Number(payload.adults || 2),
        children: Number(payload.children || 0),
        source: payload.source || 'Direct Website',
        mealPlan: payload.mealPlan || 'CP (Room + Breakfast)',
        ratePerNight: Number(payload.ratePerNight || cat.baseRate),
        advancePaid: Number(payload.advancePaid || 0),
        status: 'Confirmed',
        specialRequest: payload.specialRequest || '',
        grcSigned: false,
      };
      created = res;

      const nextRooms = payload.roomId
        ? sb.rooms.map((r) => (r.id === payload.roomId ? { ...r, status: 'Reserved' } : r))
        : sb.rooms;

      return {
        ...sb,
        guests: nextGuests,
        reservations: [res, ...sb.reservations],
        rooms: nextRooms,
      };
    });
    return created;
  },

  hotelCheckInGuest: (studentId, { reservationId, roomId, idType, idNumber, advancePaid, grcNotes }) => {
    get().mutateSandbox(studentId, (sb) => {
      const res = sb.reservations.find((r) => r.id === reservationId);
      const room = sb.rooms.find((r) => r.id === roomId);
      if (!res || !room) return sb;

      const gst = calculateHotelRoomGst(res.ratePerNight || room.rate);
      const totalAdv = Number(advancePaid ?? res.advancePaid ?? 0);

      const nextReservations = sb.reservations.map((r) =>
        r.id === reservationId
          ? {
              ...r,
              roomId: room.id,
              roomNumber: room.roomNumber,
              status: 'Checked In',
              grcSigned: true,
              advancePaid: totalAdv,
              specialRequest: grcNotes || r.specialRequest,
            }
          : r
      );

      const nextGuests = sb.guests.map((g) =>
        g.id === res.guestId
          ? { ...g, idType: idType || g.idType, idNumber: idNumber || g.idNumber }
          : g
      );

      const nextRooms = sb.rooms.map((r) =>
        r.id === room.id
          ? {
              ...r,
              status: 'Occupied Clean',
              currentReservationId: res.id,
              currentGuestName: res.guestName,
            }
          : r
      );

      const folio = {
        id: generateId('FOL', sb.folios, 4),
        reservationId: res.id,
        roomId: room.id,
        roomNumber: room.roomNumber,
        guestId: res.guestId,
        guestName: res.guestName,
        status: 'Open',
        charges: [
          {
            id: `CHG-${Date.now()}`,
            date: sb.businessDate,
            code: 'RM-TARIFF',
            description: `Room Tariff (${room.categoryName}) - Night 1`,
            qty: 1,
            rate: res.ratePerNight || room.rate,
            tax: gst.totalGst,
            total: gst.totalWithGst,
            department: 'Rooms',
          },
        ],
        payments:
          totalAdv > 0
            ? [
                {
                  id: `FPY-${Date.now()}`,
                  date: sb.businessDate,
                  mode: 'Advance Deposit',
                  amount: totalAdv,
                  reference: `ADV-${res.id}`,
                },
              ]
            : [],
      };

      const nextCash =
        totalAdv > 0
          ? {
              ...sb.cashRegister,
              cashReceived: sb.cashRegister.cashReceived + totalAdv,
              transactions: [
                {
                  id: `CSH-${Date.now()}`,
                  time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
                  description: `Check-In Deposit Rm ${room.roomNumber} (${res.guestName}) [SIM]`,
                  type: 'Inflow',
                  amount: totalAdv,
                },
                ...sb.cashRegister.transactions,
              ],
            }
          : sb.cashRegister;

      return {
        ...sb,
        reservations: nextReservations,
        guests: nextGuests,
        rooms: nextRooms,
        folios: [folio, ...sb.folios],
        cashRegister: nextCash,
      };
    });
  },

  hotelCheckOutGuest: (studentId, { folioId, paymentMode = 'Credit Card', discount = 0 }) => {
    let generatedInvoice = null;
    get().mutateSandbox(studentId, (sb) => {
      const folio = sb.folios.find((f) => f.id === folioId);
      if (!folio) return sb;

      const subtotal = folio.charges.reduce((s, c) => s + Number(c.rate) * Number(c.qty || 1), 0);
      const taxAmount = folio.charges.reduce((s, c) => s + Number(c.tax || 0), 0);
      const paidAlready = folio.payments.reduce((s, p) => s + Number(p.amount || 0), 0);
      const grandTotal = Math.max(0, subtotal + taxAmount - Number(discount || 0));
      const balanceDue = Math.max(0, grandTotal - paidAlready);

      const inv = {
        id: `INV-SIM-${1001 + sb.invoices.length}`,
        type: 'Room Folio Settlement',
        guestName: folio.guestName,
        roomNumber: folio.roomNumber,
        date: sb.businessDate,
        subtotal: Number(subtotal.toFixed(2)),
        taxAmount: Number(taxAmount.toFixed(2)),
        discount: Number(discount || 0),
        grandTotal: Number(grandTotal.toFixed(2)),
        paymentMode,
        isSimulation: true,
        items: folio.charges,
      };
      generatedInvoice = inv;

      const nextFolios = sb.folios.map((f) =>
        f.id === folioId
          ? {
              ...f,
              status: 'Settled',
              payments:
                balanceDue > 0
                  ? [
                      ...f.payments,
                      {
                        id: `FPY-${Date.now()}`,
                        date: sb.businessDate,
                        mode: paymentMode,
                        amount: balanceDue,
                        reference: inv.id,
                      },
                    ]
                  : f.payments,
            }
          : f
      );

      const nextRooms = sb.rooms.map((r) =>
        r.id === folio.roomId
          ? {
              ...r,
              status: 'Vacant Dirty',
              linenChanged: false,
              currentReservationId: null,
              currentGuestName: null,
            }
          : r
      );

      const nextReservations = sb.reservations.map((r) =>
        r.id === folio.reservationId ? { ...r, status: 'Checked Out' } : r
      );

      const nextCash =
        paymentMode === 'Cash' && balanceDue > 0
          ? {
              ...sb.cashRegister,
              cashReceived: sb.cashRegister.cashReceived + balanceDue,
              transactions: [
                {
                  id: `CSH-${Date.now()}`,
                  time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
                  description: `Checkout Folio ${inv.id} Rm ${folio.roomNumber} [SIM]`,
                  type: 'Inflow',
                  amount: balanceDue,
                },
                ...sb.cashRegister.transactions,
              ],
            }
          : sb.cashRegister;

      return {
        ...sb,
        folios: nextFolios,
        rooms: nextRooms,
        reservations: nextReservations,
        invoices: [inv, ...sb.invoices],
        transactions: [
          {
            id: `HTXN-${sb.transactions.length + 1}`,
            date: sb.businessDate,
            type: 'Room Checkout',
            reference: inv.id,
            guestOrTable: `${folio.guestName} (Rm ${folio.roomNumber})`,
            amount: inv.grandTotal,
            mode: paymentMode,
            isSimulation: true,
          },
          ...sb.transactions,
        ],
        accountingEntries: [
          {
            id: generateId('HACC', sb.accountingEntries, 3),
            date: sb.businessDate,
            department: 'Rooms',
            account: 'Room Folio Settlement',
            type: 'Credit',
            amount: inv.grandTotal,
            reference: inv.id,
            isSimulation: true,
          },
          ...sb.accountingEntries,
        ],
        cashRegister: nextCash,
      };
    });
    return generatedInvoice;
  },

  hotelPostFolioCharge: (studentId, folioId, charge) => {
    get().mutateSandbox(studentId, (sb) => ({
      ...sb,
      folios: sb.folios.map((f) =>
        f.id === folioId
          ? {
              ...f,
              charges: [
                ...f.charges,
                {
                  id: `CHG-${Date.now()}`,
                  date: sb.businessDate,
                  code: charge.code || 'MISC',
                  description: charge.description,
                  qty: Number(charge.qty || 1),
                  rate: Number(charge.rate || 0),
                  tax: Number(charge.tax || 0),
                  total: Number(charge.qty || 1) * Number(charge.rate || 0) + Number(charge.tax || 0),
                  department: charge.department || 'Misc',
                },
              ],
            }
          : f
      ),
    }));
  },

  hotelPlacePosOrder: (studentId, { tableId, orderType, roomNumber, steward, items, settleNow, paymentMode, discountPct = 0 }) => {
    let result = { kot: null, invoice: null };
    get().mutateSandbox(studentId, (sb) => {
      const kotId = generateId('KOT', sb.kots, 3);
      const table = sb.tables.find((t) => t.id === tableId);
      const kot = {
        id: kotId,
        tableId: tableId || '',
        tableNumber: roomNumber ? `${table?.tableNumber || 'IRD'} (Rm ${roomNumber})` : table?.tableNumber || 'Takeaway',
        station: items[0]?.station || 'Hot Range',
        steward: steward || table?.steward || 'Steward',
        createdAt: new Date().toISOString(),
        status: 'Pending',
        orderType: orderType || 'Dine-In',
        roomNumber: roomNumber || '',
        items: items.map((it) => ({
          menuId: it.id,
          name: it.name,
          qty: it.qty,
          notes: it.notes || '',
          station: it.station,
          price: it.price,
        })),
      };
      result.kot = kot;

      const rawSubtotal = items.reduce((s, it) => s + it.price * it.qty, 0);
      const discountAmt = Number(((rawSubtotal * Number(discountPct || 0)) / 100).toFixed(2));
      const netSubtotal = Math.max(0, rawSubtotal - discountAmt);
      const taxAmount = Number((netSubtotal * 0.05).toFixed(2));
      const grandTotal = Number((netSubtotal + taxAmount).toFixed(2));

      let nextInvoices = sb.invoices;
      let nextFolios = sb.folios;
      let nextTransactions = sb.transactions;
      let nextAccounting = sb.accountingEntries;
      let nextCash = sb.cashRegister;

      if (settleNow || orderType === 'Room Post') {
        const inv = {
          id: `INV-SIM-${1001 + sb.invoices.length}`,
          type: orderType === 'Room Post' ? 'Room Service (Posted to Folio)' : 'Restaurant POS Bill',
          guestName: orderType === 'Room Post' ? `Room ${roomNumber} Guest` : `Table ${table?.tableNumber || 'POS'}`,
          roomNumber: roomNumber || table?.tableNumber || 'Takeaway',
          date: sb.businessDate,
          subtotal: rawSubtotal,
          taxAmount,
          discount: discountAmt,
          grandTotal,
          paymentMode: orderType === 'Room Post' ? 'Posted to Room Folio' : paymentMode || 'UPI',
          isSimulation: true,
          items: items.map((it) => ({
            date: sb.businessDate,
            code: it.code,
            description: it.name,
            qty: it.qty,
            rate: it.price,
            tax: Number((it.price * it.qty * 0.05).toFixed(2)),
            total: Number((it.price * it.qty * 1.05).toFixed(2)),
          })),
        };
        result.invoice = inv;
        nextInvoices = [inv, ...sb.invoices];

        if (orderType === 'Room Post' && roomNumber) {
          nextFolios = sb.folios.map((f) =>
            f.roomNumber === roomNumber && f.status === 'Open'
              ? {
                  ...f,
                  charges: [
                    ...f.charges,
                    {
                      id: `CHG-${Date.now()}`,
                      date: sb.businessDate,
                      code: kotId,
                      description: `Restaurant / IRD Order (${kotId})`,
                      qty: 1,
                      rate: netSubtotal,
                      tax: taxAmount,
                      total: grandTotal,
                      department: 'F&B',
                    },
                  ],
                }
              : f
          );
        } else if (paymentMode === 'Cash') {
          nextCash = {
            ...sb.cashRegister,
            cashReceived: sb.cashRegister.cashReceived + grandTotal,
            transactions: [
              {
                id: `CSH-${Date.now()}`,
                time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
                description: `POS Cash ${inv.id} (${table?.tableNumber || 'Takeaway'}) [SIM]`,
                type: 'Inflow',
                amount: grandTotal,
              },
              ...sb.cashRegister.transactions,
            ],
          };
        }

        nextTransactions = [
          {
            id: `HTXN-${sb.transactions.length + 1}`,
            date: sb.businessDate,
            type: inv.type,
            reference: inv.id,
            guestOrTable: `${inv.guestName} (${inv.roomNumber})`,
            amount: inv.grandTotal,
            mode: inv.paymentMode,
            isSimulation: true,
          },
          ...sb.transactions,
        ];

        nextAccounting = [
          {
            id: generateId('HACC', sb.accountingEntries, 3),
            date: sb.businessDate,
            department: 'F&B',
            account: 'Restaurant POS Revenue',
            type: 'Credit',
            amount: netSubtotal,
            reference: inv.id,
            isSimulation: true,
          },
          ...sb.accountingEntries,
        ];
      }

      const nextTables = tableId
        ? sb.tables.map((t) =>
            t.id === tableId
              ? {
                  ...t,
                  status: settleNow ? 'Cleaning' : 'Occupied',
                  currentKotId: settleNow ? null : kotId,
                  serviceStep: settleNow ? 'Table Cleared' : 'Order Fired to Kitchen',
                  guestsSeated: settleNow ? 0 : t.guestsSeated || 2,
                }
              : t
          )
        : sb.tables;

      return {
        ...sb,
        kots: [kot, ...sb.kots],
        tables: nextTables,
        invoices: nextInvoices,
        folios: nextFolios,
        transactions: nextTransactions,
        accountingEntries: nextAccounting,
        cashRegister: nextCash,
      };
    });
    return result;
  },

  hotelUpdateKotStatus: (studentId, kotId, nextStatus) => {
    get().mutateSandbox(studentId, (sb) => ({
      ...sb,
      kots: sb.kots.map((k) => (k.id === kotId ? { ...k, status: nextStatus } : k)),
    }));
  },

  hotelUpdateTable: (studentId, tableId, patch) => {
    get().mutateSandbox(studentId, (sb) => ({
      ...sb,
      tables: sb.tables.map((t) => (t.id === tableId ? { ...t, ...patch } : t)),
    }));
  },

  hotelUpdateRoom: (studentId, roomId, patch) => {
    get().mutateSandbox(studentId, (sb) => ({
      ...sb,
      rooms: sb.rooms.map((r) => (r.id === roomId ? { ...r, ...patch } : r)),
    }));
  },

  hotelCreateLaundryOrder: (studentId, order) => {
    get().mutateSandbox(studentId, (sb) => {
      const newOrder = {
        ...order,
        id: generateId('LND', sb.laundryOrders, 3),
        receivedDate: sb.businessDate,
        status: 'Received',
        postedToFolio: false,
      };
      return { ...sb, laundryOrders: [newOrder, ...sb.laundryOrders] };
    });
  },

  hotelAdvanceLaundry: (studentId, orderId, nextStatus, postToFolio = false) => {
    get().mutateSandbox(studentId, (sb) => {
      const order = sb.laundryOrders.find((o) => o.id === orderId);
      if (!order) return sb;
      let nextFolios = sb.folios;
      let posted = order.postedToFolio;

      if (postToFolio && !order.postedToFolio) {
        const tax = Number((order.totalAmount * 0.05).toFixed(2));
        nextFolios = sb.folios.map((f) =>
          f.roomNumber === order.roomNumber && f.status === 'Open'
            ? {
                ...f,
                charges: [
                  ...f.charges,
                  {
                    id: `CHG-${Date.now()}`,
                    date: sb.businessDate,
                    code: order.id,
                    description: `Guest Valet Laundry (${order.serviceType})`,
                    qty: 1,
                    rate: order.totalAmount,
                    tax,
                    total: Number((order.totalAmount + tax).toFixed(2)),
                    department: 'Laundry',
                  },
                ],
              }
            : f
        );
        posted = true;
      }

      return {
        ...sb,
        folios: nextFolios,
        laundryOrders: sb.laundryOrders.map((o) =>
          o.id === orderId ? { ...o, status: nextStatus, postedToFolio: posted } : o
        ),
      };
    });
  },

  hotelCreatePurchaseOrder: (studentId, poPayload) => {
    get().mutateSandbox(studentId, (sb) => {
      const po = {
        ...poPayload,
        id: `PO-SIM-${401 + sb.purchaseOrders.length}`,
        date: sb.businessDate,
        status: 'Approved',
      };
      return { ...sb, purchaseOrders: [po, ...sb.purchaseOrders] };
    });
  },

  hotelReceivePurchaseOrder: (studentId, poId) => {
    get().mutateSandbox(studentId, (sb) => {
      const po = sb.purchaseOrders.find((p) => p.id === poId);
      if (!po || po.status === 'Received (GRN)') return sb;

      const qtyMap = new Map(po.items.map((it) => [it.inventoryId, Number(it.qty)]));
      const nextInv = sb.inventory.map((item) =>
        qtyMap.has(item.id)
          ? { ...item, stockQty: item.stockQty + qtyMap.get(item.id), lastUpdated: sb.businessDate }
          : item
      );

      return {
        ...sb,
        inventory: nextInv,
        purchaseOrders: sb.purchaseOrders.map((p) =>
          p.id === poId ? { ...p, status: 'Received (GRN)', receivedDate: sb.businessDate } : p
        ),
        accountingEntries: [
          {
            id: generateId('HACC', sb.accountingEntries, 3),
            date: sb.businessDate,
            department: 'Stores & Purchase',
            account: `GRN Payable — ${po.supplierName}`,
            type: 'Debit',
            amount: po.totalCost,
            reference: po.id,
            isSimulation: true,
          },
          ...sb.accountingEntries,
        ],
      };
    });
  },

  hotelAdjustInventoryStock: (studentId, inventoryId, deltaQty) => {
    get().mutateSandbox(studentId, (sb) => ({
      ...sb,
      inventory: sb.inventory.map((i) =>
        i.id === inventoryId
          ? { ...i, stockQty: Math.max(0, i.stockQty + Number(deltaQty)), lastUpdated: sb.businessDate }
          : i
      ),
    }));
  },

  hotelRecordCashDrawerAction: (studentId, { type, description, amount, closeShift = false }) => {
    get().mutateSandbox(studentId, (sb) => {
      const amt = Number(amount || 0);
      const nextCash = { ...sb.cashRegister };
      if (amt > 0) {
        if (type === 'Inflow') nextCash.cashReceived += amt;
        else nextCash.cashPaidOut += amt;
        nextCash.transactions = [
          {
            id: `CSH-${Date.now()}`,
            time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
            description: `${description} [SIM]`,
            type,
            amount: amt,
          },
          ...nextCash.transactions,
        ];
      }
      if (closeShift) {
        nextCash.closed = true;
      }
      return { ...sb, cashRegister: nextCash };
    });
  },

  hotelRunNightAudit: (studentId) => {
    let auditReport = null;
    get().mutateSandbox(studentId, (sb) => {
      const occupiedRooms = sb.rooms.filter((r) => r.status.startsWith('Occupied'));
      let postedRoomRev = 0;
      let postedRoomTax = 0;

      const nextFolios = sb.folios.map((folio) => {
        if (folio.status !== 'Open') return folio;
        const room = sb.rooms.find((r) => r.id === folio.roomId);
        const rate = room?.rate || 4500;
        const gst = calculateHotelRoomGst(rate);
        postedRoomRev += rate;
        postedRoomTax += gst.totalGst;

        return {
          ...folio,
          charges: [
            ...folio.charges,
            {
              id: `CHG-NA-${Date.now()}-${folio.roomNumber}`,
              date: sb.businessDate,
              code: 'NA-RM-POST',
              description: `Night Audit Room Tariff (${room?.categoryName || 'Room'})`,
              qty: 1,
              rate,
              tax: gst.totalGst,
              total: gst.totalWithGst,
              department: 'Rooms',
            },
          ],
        };
      });

      const occCount = occupiedRooms.length;
      const occupancyPct = Math.round((occCount / sb.rooms.length) * 100);
      const adr = occCount > 0 ? Math.round(postedRoomRev / occCount) : 0;
      const revpar = Math.round(postedRoomRev / sb.rooms.length);
      const fbRev = sb.invoices
        .filter((inv) => inv.date === sb.businessDate && inv.type.includes('POS'))
        .reduce((s, inv) => s + Number(inv.subtotal || 0), 0);
      const laundryRev = sb.laundryOrders
        .filter((l) => l.receivedDate === sb.businessDate)
        .reduce((s, l) => s + Number(l.totalAmount || 0), 0);

      const nextDate = addDaysISO(sb.businessDate, 1);

      auditReport = {
        id: `NA-${String(sb.nightAuditHistory.length + 1).padStart(3, '0')}`,
        businessDate: sb.businessDate,
        totalRooms: sb.rooms.length,
        occupiedRooms: occCount,
        occupancyPct,
        adr,
        revpar,
        roomRevenue: Math.round(postedRoomRev),
        fbRevenue: Math.round(fbRev),
        laundryRevenue: Math.round(laundryRev),
        totalTax: Math.round(postedRoomTax + fbRev * 0.05),
        cashVariance: 0,
        status: 'Completed & Balanced',
        auditedBy: sb.studentName,
      };

      return {
        ...sb,
        businessDate: nextDate,
        folios: nextFolios,
        nightAuditHistory: [auditReport, ...sb.nightAuditHistory],
        accountingEntries: [
          {
            id: generateId('HACC', sb.accountingEntries, 3),
            date: sb.businessDate,
            department: 'Rooms',
            account: `Night Audit Room Revenue (${auditReport.id})`,
            type: 'Credit',
            amount: Math.round(postedRoomRev),
            reference: auditReport.id,
            isSimulation: true,
          },
          ...sb.accountingEntries,
        ],
        cashRegister: {
          ...sb.cashRegister,
          businessDate: nextDate,
          closed: false,
          openingFloat: sb.cashRegister.openingFloat + sb.cashRegister.cashReceived - sb.cashRegister.cashPaidOut,
          cashReceived: 0,
          cashPaidOut: 0,
          transactions: [
            {
              id: `CSH-ROLL-${Date.now()}`,
              time: '00:05 AM',
              description: `Night Audit Carryover Float (${nextDate})`,
              type: 'Opening',
              amount: sb.cashRegister.openingFloat + sb.cashRegister.cashReceived - sb.cashRegister.cashPaidOut,
            },
          ],
        },
      };
    });
    return auditReport;
  },

  hotelSaveComplaint: (studentId, complaint) => {
    get().mutateSandbox(studentId, (sb) => {
      const exists = sb.complaints.some((c) => c.id === complaint.id);
      const updated = exists
        ? sb.complaints.map((c) => (c.id === complaint.id ? { ...c, ...complaint } : c))
        : [{ ...complaint, id: generateId('CMP', sb.complaints, 3), reportedAt: new Date().toISOString() }, ...sb.complaints];
      return { ...sb, complaints: updated };
    });
  },

  hotelAddCommunication: (studentId, comm) => {
    get().mutateSandbox(studentId, (sb) => ({
      ...sb,
      communications: [
        { ...comm, id: generateId('COM', sb.communications, 3), date: sb.businessDate },
        ...sb.communications,
      ],
    }));
  },

  hotelSaveRecipe: (studentId, recipe) => {
    get().mutateSandbox(studentId, (sb) => ({
      ...sb,
      recipes: [{ ...recipe, id: generateId('RCP', sb.recipes, 2) }, ...sb.recipes],
    }));
  },

  hotelLogFoodProduction: (studentId, log) => {
    get().mutateSandbox(studentId, (sb) => ({
      ...sb,
      foodProductionLogs: [
        { ...log, id: generateId('FPR', sb.foodProductionLogs, 2), date: sb.businessDate },
        ...sb.foodProductionLogs,
      ],
    }));
  },

  hotelRecordGstExercise: (studentId, result) => {
    get().mutateSandbox(studentId, (sb) => ({
      ...sb,
      gstExercisesCompleted: [
        { ...result, id: `GSTEX-${Date.now()}`, date: sb.businessDate },
        ...(sb.gstExercisesCompleted || []),
      ],
    }));
  },

  // Backup, Restore & Factory Reset
  exportFullBackup: () => {
    const { core, sandboxes } = get();
    return JSON.stringify(
      {
        app: 'Grand Elite IHMCT ERP & Virtual Hotel Training System',
        exportedAt: new Date().toISOString(),
        version: '1.0',
        core,
        sandboxes,
      },
      null,
      2
    );
  },

  restoreFullBackup: async (parsedJson) => {
    if (!parsedJson?.core?.students || !parsedJson?.core?.courses) {
      throw new Error('Invalid backup file format. Missing institute core datasets.');
    }
    await saveCoreState(parsedJson.core);
    await saveAllSandboxes(parsedJson.sandboxes || {});
    set({
      core: parsedJson.core,
      sandboxes: parsedJson.sandboxes || {},
      academicYearFilter: parsedJson.core.settings?.academicYear || '2025-26',
    });
  },

  resetToFactoryDemo: async () => {
    await clearAllDatabase();
    const seed = generateInstituteSeedData();
    await saveCoreState(seed.core);
    await saveAllSandboxes(seed.sandboxes);
    set({
      core: seed.core,
      sandboxes: seed.sandboxes,
      academicYearFilter: seed.core.settings?.academicYear || '2025-26',
    });
  },
}));
