function DataTable({
  columns = [],
  rows = [],
  emptyState,
  minWidthClass = 'min-w-[680px]',
  rowKey = (row, idx) => row.id ?? idx,
}) {
  return (
    <div className="overflow-x-auto">
      <table className={`w-full ${minWidthClass} border-collapse text-left text-sm`}>
        <thead>
          <tr className="border-b border-[#29292D] bg-[#101012]/80 text-[11px] font-semibold tracking-wide text-[#9999A1] uppercase">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-5 py-3 ${col.align === 'right' ? 'text-right' : ''} ${
                  col.headerClassName || ''
                }`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#29292D]">
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="p-6">
                {emptyState}
              </td>
            </tr>
          ) : (
            rows.map((row, idx) => (
              <tr
                key={rowKey(row, idx)}
                className="transition-colors hover:bg-[#1D1D20]/60"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-5 py-3.5 text-xs text-[#F5F5F5] ${
                      col.align === 'right' ? 'text-right' : ''
                    } ${col.cellClassName || ''}`}
                  >
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;
