const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrPreciseFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCurrency(amount, precise = false) {
  const num = Number(amount || 0);
  if (Number.isNaN(num)) return '₹0';
  return precise ? inrPreciseFormatter.format(num) : inrFormatter.format(num);
}

export function formatNumber(value) {
  const num = Number(value || 0);
  if (Number.isNaN(num)) return '0';
  return new Intl.NumberFormat('en-IN').format(num);
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return String(dateStr);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return String(dateStr);
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function addDaysISO(dateStr, days) {
  const d = new Date(dateStr || todayISO());
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function diffNights(checkIn, checkOut) {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 1;
  const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff);
}

export function generateId(prefix, existingList = [], pad = 3) {
  const max = existingList.reduce((acc, item) => {
    const idStr = String(item?.id || '');
    const match = idStr.match(/(\d+)$/);
    const num = match ? parseInt(match[1], 10) : 0;
    return Math.max(acc, num);
  }, 0);
  return `${prefix}-${String(max + 1).padStart(pad, '0')}`;
}

export function calculateGrade(percentage) {
  const pct = Number(percentage || 0);
  if (pct >= 90) return { grade: 'O', gpa: 10.0, remark: 'Outstanding' };
  if (pct >= 80) return { grade: 'A+', gpa: 9.0, remark: 'Excellent' };
  if (pct >= 70) return { grade: 'A', gpa: 8.0, remark: 'Very Good' };
  if (pct >= 60) return { grade: 'B+', gpa: 7.0, remark: 'Good' };
  if (pct >= 50) return { grade: 'B', gpa: 6.0, remark: 'Above Average' };
  if (pct >= 40) return { grade: 'C', gpa: 5.0, remark: 'Pass' };
  return { grade: 'F', gpa: 0.0, remark: 'Needs Improvement' };
}

export function getInitials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'GE';
}

export function calculateHotelRoomGst(roomRatePerNight, igstMode = false) {
  const rate = Number(roomRatePerNight || 0);
  // Standard Indian GST hotel room tariff slabs
  let gstRate = 0;
  if (rate > 7500) gstRate = 18;
  else if (rate > 1000) gstRate = 12;

  const gstAmount = (rate * gstRate) / 100;
  return {
    rate,
    gstRate,
    cgstRate: igstMode ? 0 : gstRate / 2,
    sgstRate: igstMode ? 0 : gstRate / 2,
    igstRate: igstMode ? gstRate : 0,
    cgstAmount: igstMode ? 0 : Number((gstAmount / 2).toFixed(2)),
    sgstAmount: igstMode ? 0 : Number((gstAmount / 2).toFixed(2)),
    igstAmount: igstMode ? Number(gstAmount.toFixed(2)) : 0,
    totalGst: Number(gstAmount.toFixed(2)),
    totalWithGst: Number((rate + gstAmount).toFixed(2)),
  };
}
