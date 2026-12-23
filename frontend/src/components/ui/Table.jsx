// columns: [{ key, title, render: (row) => ... }]
// On a phone every row becomes a small block with the column title in front of each value.
export function Table({ columns, rows, caption }) {
  return (
    <div className="border border-line bg-white md:overflow-x-auto">
      <table className="block w-full text-left md:table">
        <caption className="sr-only">{caption}</caption>
        <thead className="hidden border-b border-line bg-desk/60 md:table-header-group">
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col" className="px-4 py-3 text-sm font-semibold text-muted">{column.title}</th>
            ))}
          </tr>
        </thead>
        <tbody className="block divide-y divide-line md:table-row-group">
          {rows.map((row) => (
            <tr key={row.id} className="block px-4 py-3 md:table-row md:p-0">
              {columns.map((column) => (
                <td key={column.key} className="flex gap-3 py-1 align-top md:table-cell md:px-4 md:py-3">
                  <span className="w-28 shrink-0 text-sm text-muted md:hidden" aria-hidden="true">{column.title}</span>
                  <div className="min-w-0 break-words">{column.render(row)}</div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
