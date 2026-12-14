import { useState } from 'react';
import { BookOpen, Plus, RotateCcw } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { Tabs } from '../../components/Tabs';
import { ModalDialog } from '../../components/ModalDialog';
import { FormField, inputClass } from '../../components/FormField';
import { addDaysISO, formatCurrency, formatDate, generateId, todayISO } from '../../utils/formatters';

export function AdminLibraryPage() {
  useDocumentTitle('Library Management');
  const { core, addCollectionItem, issueLibraryBook, returnLibraryBook } = useErpStore();
  const { showToast } = useToast();

  const books = core?.libraryBooks || [];
  const issues = core?.bookIssues || [];
  const students = core?.students || [];

  const [tab, setTab] = useState('catalog');
  const [addBookOpen, setAddBookOpen] = useState(false);
  const [issueBookTarget, setIssueBookTarget] = useState(null);
  const [borrowerId, setBorrowerId] = useState(students[0]?.id || '');

  const [bookForm, setBookForm] = useState({
    title: '',
    author: '',
    category: 'Food Production',
    isbn: '',
    shelf: 'R-A-1',
    totalCopies: 4,
  });

  const handleAddBook = (e) => {
    e.preventDefault();
    const id = generateId('LIB', books, 3);
    addCollectionItem('libraryBooks', {
      id,
      ...bookForm,
      totalCopies: Number(bookForm.totalCopies),
      availableCopies: Number(bookForm.totalCopies),
      status: 'Available',
    });
    showToast(`Added book ${bookForm.title} (${id})`, 'success');
    setAddBookOpen(false);
  };

  const handleIssue = (e) => {
    e.preventDefault();
    const st = students.find((s) => s.id === borrowerId);
    if (!st || !issueBookTarget) return;
    issueLibraryBook({
      bookId: issueBookTarget.id,
      borrowerId: st.id,
      borrowerName: st.name,
      dueDate: addDaysISO(todayISO(), 14),
    });
    showToast(`Issued "${issueBookTarget.title}" to ${st.name}`, 'success');
    setIssueBookTarget(null);
  };

  const bookCols = [
    { key: 'id', label: 'Book ID', sortable: true },
    { key: 'title', label: 'Title', sortable: true, render: (r) => <div><p className="font-semibold">{r.title}</p><p className="text-[11px] text-slate-500">ISBN: {r.isbn}</p></div> },
    { key: 'author', label: 'Author', sortable: true },
    { key: 'category', label: 'Category', sortable: true },
    { key: 'shelf', label: 'Shelf' },
    { key: 'availableCopies', label: 'Avail / Total', render: (r) => <strong className="tabular-nums">{r.availableCopies} / {r.totalCopies}</strong> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      noExport: true,
      render: (r) =>
        r.availableCopies > 0 ? (
          <button
            type="button"
            onClick={() => setIssueBookTarget(r)}
            className="rounded bg-navy-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-navy-800"
          >
            Issue
          </button>
        ) : (
          <span className="text-[11px] text-slate-400">Out</span>
        ),
    },
  ];

  const issueCols = [
    { key: 'id', label: 'Issue ID', sortable: true },
    { key: 'bookTitle', label: 'Book Title', sortable: true },
    { key: 'borrowerName', label: 'Borrower', sortable: true, render: (r) => `${r.borrowerName} (${r.borrowerId})` },
    { key: 'issueDate', label: 'Issued', render: (r) => formatDate(r.issueDate) },
    { key: 'dueDate', label: 'Due Date', render: (r) => formatDate(r.dueDate) },
    { key: 'fineAmount', label: 'Fine', type: 'number', render: (r) => formatCurrency(r.fineAmount) },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Return',
      noExport: true,
      render: (r) =>
        r.status !== 'Returned' && (
          <button
            type="button"
            onClick={() => {
              returnLibraryBook(r.id);
              showToast(`Returned "${r.bookTitle}"`, 'success');
            }}
            className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
          >
            <RotateCcw className="w-3 h-3" /> Return
          </button>
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Library Management"
        subtitle="Manage culinary & hospitality reference catalog (300 books), circulation issues, and overdue tracking."
        badge={`${books.length} Books`}
        actions={
          <button type="button" onClick={() => setAddBookOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800">
            <Plus className="w-3.5 h-3.5" /> Add Book
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard label="Catalog Titles" value={books.length} icon={BookOpen} accent="navy" />
        <StatCard label="Total Copies" value={books.reduce((a, b) => a + b.totalCopies, 0)} icon={BookOpen} accent="blue" />
        <StatCard label="Active Issues" value={issues.filter((i) => i.status !== 'Returned').length} icon={BookOpen} accent="amber" />
        <StatCard label="Overdue Books" value={issues.filter((i) => i.status === 'Overdue').length} icon={BookOpen} accent="rose" />
      </div>

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { key: 'catalog', label: 'Book Catalog', count: books.length },
          { key: 'issues', label: 'Circulation & Returns', count: issues.length },
        ]}
      />

      {tab === 'catalog' ? (
        <DataTable data={books} columns={bookCols} caption="Institute Library Catalog" searchPlaceholder="Search book title, author, ISBN..." exportFileName="GrandElite_Library_Catalog" />
      ) : (
        <DataTable data={issues} columns={issueCols} caption="Book Issues & Returns" searchPlaceholder="Search book, borrower..." exportFileName="GrandElite_Library_Issues" />
      )}

      <ModalDialog
        open={addBookOpen}
        onClose={() => setAddBookOpen(false)}
        title="Add New Library Book"
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setAddBookOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="book-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Save Book</button>
          </>
        }
      >
        <form id="book-form" onSubmit={handleAddBook} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FormField label="Book Title" required className="sm:col-span-2">{(p) => <input {...p} type="text" value={bookForm.title} onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Author" required>{(p) => <input {...p} type="text" value={bookForm.author} onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Category">{(p) => <input {...p} type="text" value={bookForm.category} onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="ISBN">{(p) => <input {...p} type="text" value={bookForm.isbn} onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })} className={inputClass} />}</FormField>
          <FormField label="Copies">{(p) => <input {...p} type="number" min="1" value={bookForm.totalCopies} onChange={(e) => setBookForm({ ...bookForm, totalCopies: e.target.value })} className={inputClass} />}</FormField>
        </form>
      </ModalDialog>

      <ModalDialog
        open={Boolean(issueBookTarget)}
        onClose={() => setIssueBookTarget(null)}
        title={`Issue Book — ${issueBookTarget?.title}`}
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setIssueBookTarget(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" form="issue-book-form" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Confirm Issue</button>
          </>
        }
      >
        <form id="issue-book-form" onSubmit={handleIssue} className="space-y-3">
          <FormField label="Select Student Borrower">
            {(p) => (
              <select {...p} value={borrowerId} onChange={(e) => setBorrowerId(e.target.value)} className={inputClass}>
                {students.slice(0, 100).map((s) => <option key={s.id} value={s.id}>{s.name} ({s.id})</option>)}
              </select>
            )}
          </FormField>
          <p className="text-xs text-slate-500">Standard lending period: 14 days.</p>
        </form>
      </ModalDialog>
    </div>
  );
}
