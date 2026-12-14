import { useId, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileSpreadsheet,
  FileText,
  Printer,
  Search,
} from 'lucide-react';
import { exportTableToPDF, exportToCSV, exportToExcel } from '../services/exportService';
import { useDebounce } from '../hooks/useDebounce';

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

export function DataTable({
  data = [],
  columns = [],
  caption = 'Data Table',
  searchPlaceholder = 'Search records...',
  searchKeys = [],
  filters = [],
  initialSort = { key: '', direction: 'ascending' },
  pageSizeOptions = [10, 15, 25, 50],
  defaultPageSize = 15,
  exportFileName = 'grand-elite-report',
  exportTitle = '',
  isSimulation = false,
  headerActions = null,
  emptyMessage = 'No matching records found.',
  rowKey = 'id',
}) {
  const captionId = useId();
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 150);
  const [filterValues, setFilterValues] = useState({});
  const [sortState, setSortState] = useState(initialSort);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  const filteredData = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return data.filter((row) => {
      // Filter dropdown checks
      for (const f of filters) {
        const val = filterValues[f.key];
        if (val && val !== 'ALL') {
          const rowVal = typeof f.accessor === 'function' ? f.accessor(row) : row[f.key];
          if (String(rowVal) !== String(val)) return false;
        }
      }
      if (!q) return true;
      const keys = searchKeys.length > 0 ? searchKeys : columns.map((c) => c.key).filter(Boolean);
      return keys.some((k) => {
        const val = typeof k === 'function' ? k(row) : row[k];
        return String(val ?? '').toLowerCase().includes(q);
      });
    });
  }, [data, debouncedSearch, filters, filterValues, searchKeys, columns]);

  const sortedData = useMemo(() => {
    if (!sortState?.key) return filteredData;
    const col = columns.find((c) => c.key === sortState.key);
    const factor = sortState.direction === 'ascending' ? 1 : -1;

    return [...filteredData].sort((a, b) => {
      const va = col?.sortValue ? col.sortValue(a) : a[sortState.key];
      const vb = col?.sortValue ? col.sortValue(b) : b[sortState.key];
      if (col?.type === 'number') {
        return factor * ((Number(va) || 0) - (Number(vb) || 0));
      }
      return factor * collator.compare(String(va ?? ''), String(vb ?? ''));
    });
  }, [filteredData, sortState, columns]);

  const totalItems = sortedData.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage, pageSize]);

  const toggleSort = (col) => {
    if (!col.sortable) return;
    setSortState((prev) => {
      if (prev.key === col.key) {
        return {
          key: col.key,
          direction: prev.direction === 'ascending' ? 'descending' : 'ascending',
        };
      }
      return { key: col.key, direction: 'ascending' };
    });
    setPage(1);
  };

  const buildExportRows = () => {
    const exportCols = columns.filter((c) => !c.noExport && c.label);
    return sortedData.map((row) => {
      const obj = {};
      exportCols.forEach((c) => {
        const raw = c.exportValue ? c.exportValue(row) : row[c.key];
        obj[c.label] = raw ?? '';
      });
      return obj;
    });
  };

  const handleExportExcel = () => {
    exportToExcel(buildExportRows(), caption, `${exportFileName}.xlsx`);
  };

  const handleExportCSV = () => {
    exportToCSV(buildExportRows(), `${exportFileName}.csv`);
  };

  const handleExportPDF = () => {
    const exportCols = columns.filter((c) => !c.noExport && c.label);
    exportTableToPDF({
      title: exportTitle || caption,
      subtitle: `Total Records: ${sortedData.length}`,
      columns: exportCols.map((c) => c.label),
      rows: sortedData.map((row) =>
        exportCols.map((c) => String(c.exportValue ? c.exportValue(row) : row[c.key] ?? ''))
      ),
      filename: `${exportFileName}.pdf`,
      isSimulation,
    });
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50/70 p-3.5 lg:flex-row lg:items-center lg:justify-between no-print">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <search className="relative flex-1 min-w-[200px] max-w-xs">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-1.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-navy-700"
            />
          </search>

          {filters.map((f) => (
            <div key={f.key} className="flex items-center gap-1.5">
              <label htmlFor={`filter-${f.key}`} className="text-xs font-medium text-slate-600 sr-only">
                {f.label}
              </label>
              <select
                id={`filter-${f.key}`}
                value={filterValues[f.key] || 'ALL'}
                onChange={(e) => {
                  setFilterValues((prev) => ({ ...prev, [f.key]: e.target.value }));
                  setPage(1);
                }}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
              >
                <option value="ALL">All {f.label}</option>
                {f.options.map((opt) => {
                  const val = typeof opt === 'object' ? opt.value : opt;
                  const lbl = typeof opt === 'object' ? opt.label : opt;
                  return (
                    <option key={val} value={val}>
                      {lbl}
                    </option>
                  );
                })}
              </select>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {headerActions}
          <div className="flex items-center rounded-lg border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => window.print()}
              title="Print View"
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 rounded-md"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Print</span>
            </button>
            <button
              type="button"
              onClick={handleExportPDF}
              title="Download PDF"
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-50 rounded-md"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>PDF</span>
            </button>
            <button
              type="button"
              onClick={handleExportExcel}
              title="Export Excel (.xlsx)"
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50 rounded-md"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Excel</span>
            </button>
            <button
              type="button"
              onClick={handleExportCSV}
              title="Export CSV"
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-50 rounded-md"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* Semantic Scrollable Table */}
      <div
        tabIndex={0}
        role="region"
        aria-labelledby={captionId}
        className="erp-table-region max-h-[600px]"
      >
        <table className="min-w-full text-left text-xs sm:text-sm">
          <caption id={captionId} className="visually-hidden">
            {caption}
          </caption>
          <thead>
            <tr className="bg-slate-100/95 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600">
              {columns.map((col) => {
                const isSorted = sortState.key === col.key;
                const ariaSort = isSorted ? sortState.direction : undefined;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={ariaSort}
                    className={`border-b border-slate-200 bg-slate-100 whitespace-nowrap ${
                      col.sortable ? 'p-0' : 'px-3.5 py-2.5'
                    } ${col.align === 'right' ? 'text-right' : ''}`}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        aria-description="Sortable"
                        onClick={() => toggleSort(col)}
                        className={`flex w-full items-center gap-1.5 px-3.5 py-2.5 font-bold uppercase tracking-wider hover:bg-slate-200/70 transition-colors min-h-[36px] ${
                          col.align === 'right' ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        <span>{col.label}</span>
                        {isSorted ? (
                          sortState.direction === 'ascending' ? (
                            <ArrowUp className="w-3.5 h-3.5 text-navy-900" aria-hidden="true" />
                          ) : (
                            <ArrowDown className="w-3.5 h-3.5 text-navy-900" aria-hidden="true" />
                          )
                        ) : (
                          <ArrowUpDown className="w-3 h-3 text-slate-400" aria-hidden="true" />
                        )}
                      </button>
                    ) : (
                      col.label
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {pagedRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-sm text-slate-500">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              pagedRows.map((row, rIdx) => (
                <tr
                  key={row[rowKey] ?? rIdx}
                  className="hover:bg-navy-50/40 transition-colors"
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-3.5 py-2.5 text-xs text-slate-700 align-middle ${
                        col.align === 'right' ? 'text-right tabular-nums' : ''
                      } ${col.cellClassName || ''}`}
                    >
                      {col.render ? col.render(row) : row[col.key] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-xs text-slate-600 no-print">
        <div className="flex items-center gap-2">
          <span>
            Showing{' '}
            <strong className="text-slate-900">
              {totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1}
            </strong>{' '}
            –{' '}
            <strong className="text-slate-900">
              {Math.min(safePage * pageSize, totalItems)}
            </strong>{' '}
            of <strong className="text-slate-900">{totalItems}</strong> records
          </span>
          <select
            aria-label="Rows per page"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700"
          >
            {pageSizeOptions.map((n) => (
              <option key={n} value={n}>
                {n} / page
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Prev
          </button>
          <span className="px-2 font-medium text-slate-700 tabular-nums">
            Page {safePage} of {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Next
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
