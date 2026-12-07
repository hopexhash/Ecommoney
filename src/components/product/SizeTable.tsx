export function SizeTable({ guide, highlight }: { guide: { caption: string; columns: string[]; rows: string[][] }; highlight?: string }) {
  return (
    <div className="overflow-x-auto overflow-y-hidden">
      <table className="w-full min-w-[420px] border-collapse text-left text-[13px]">
        <caption className="label mb-4 text-left text-muted">{guide.caption}</caption>
        <thead>
          <tr className="border-b border-line-strong">
            {guide.columns.map((c) => (
              <th key={c} scope="col" className="py-3 pr-4 font-medium text-espresso">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {guide.rows.map((r) => (
            <tr key={r[0]} className={`border-b border-line ${highlight === r[0] ? "bg-cream" : ""}`}>
              {r.map((cell, i) =>
                i === 0 ? (
                  <th key={i} scope="row" className="py-3 pl-1 pr-4 font-medium text-espresso">{cell}</th>
                ) : (
                  <td key={i} className="py-3 pr-4 tabular-nums text-muted">{cell}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
