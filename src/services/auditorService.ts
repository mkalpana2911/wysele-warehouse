import type { AuditReportRecord } from '../types/auditor';

export function exportRowsToCsv(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>
): void {
  const csvContent = [
    headers.join(','),
    ...rows.map((r) =>
      r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    ),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportRowsToExcel(
  filename: string,
  sheetTitle: string,
  headers: string[],
  rows: Array<Array<string | number>>
): void {
  const esc = (v: string | number) =>
    String(v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  const headerCells = headers
    .map((h) => `<Cell><Data ss:Type="String">${esc(h)}</Data></Cell>`)
    .join('');
  const bodyRows = rows
    .map(
      (r) =>
        `<Row>${r
          .map((cell) => {
            const type = typeof cell === 'number' ? 'Number' : 'String';
            return `<Cell><Data ss:Type="${type}">${esc(cell)}</Data></Cell>`;
          })
          .join('')}</Row>`
    )
    .join('');

  const xml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Worksheet ss:Name="${esc(sheetTitle.slice(0, 30))}">
  <Table>
   <Row>${headerCells}</Row>
   ${bodyRows}
  </Table>
 </Worksheet>
</Workbook>`;

  const blob = new Blob([xml], {
    type: 'application/vnd.ms-excel;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.xls') ? filename : `${filename}.xls`;
  link.click();
  URL.revokeObjectURL(url);
}

export function openPrintablePdfReport(
  title: string,
  subtitle: string,
  metrics: Array<{ label: string; value: string | number }>,
  headers: string[],
  rows: Array<Array<string | number>>
): void {
  const win = window.open('', '_blank', 'width=980,height=720');
  if (!win) {
    window.print();
    return;
  }
  const esc = (v: string | number) =>
    String(v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  win.document.write(`<!doctype html>
<html>
<head>
  <title>${esc(title)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #2B1E12; padding: 32px; }
    h1 { margin: 0 0 4px; font-size: 22px; color: #493722; }
    p.sub { margin: 0 0 20px; font-size: 12px; color: #6B5D4D; }
    .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 24px; }
    .card { border: 1px solid #EDE3D4; background: #FAF5EC; border-radius: 10px; padding: 10px 12px; }
    .card span { display: block; font-size: 11px; color: #6B5D4D; }
    .card strong { font-size: 18px; color: #493722; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th, td { border: 1px solid #EDE3D4; padding: 7px 9px; text-align: left; }
    th { background: #FBF6ED; color: #493722; text-transform: uppercase; font-size: 10px; }
  </style>
</head>
<body>
  <h1>${esc(title)}</h1>
  <p class="sub">${esc(subtitle)}</p>
  <div class="grid">
    ${metrics
      .map(
        (m) =>
          `<div class="card"><span>${esc(m.label)}</span><strong>${esc(m.value)}</strong></div>`
      )
      .join('')}
  </div>
  <table>
    <thead><tr>${headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
    <tbody>
      ${rows
        .map(
          (r) =>
            `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`
        )
        .join('')}
    </tbody>
  </table>
  <script>window.onload = () => { window.print(); };</script>
</body>
</html>`);
  win.document.close();
}

export function downloadAuditReportFile(
  report: AuditReportRecord,
  format: 'csv' | 'excel' | 'pdf'
): void {
  const headers = [
    'Report ID',
    'Title',
    'Category',
    'Warehouse',
    'Audit Type',
    'Generated Date',
    'Auditor',
    'Scope',
    'Findings',
    'Discrepancies',
    'Recommendation',
  ];
  const rows: Array<Array<string | number>> = [
    [
      report.id,
      report.title,
      report.category,
      report.warehouseName,
      report.auditType,
      report.generatedDate,
      report.auditorName,
      report.scope,
      report.findingsCount,
      report.discrepanciesCount,
      report.recommendation,
    ],
  ];

  if (format === 'pdf') {
    openPrintablePdfReport(
      report.title,
      `${report.id} · ${report.warehouseName} · Generated ${report.generatedDate} by ${report.auditorName}`,
      [
        { label: 'Category', value: report.category },
        { label: 'Warehouse', value: report.warehouseName },
        { label: 'Findings', value: report.findingsCount },
        { label: 'Discrepancies', value: report.discrepanciesCount },
      ],
      headers,
      rows
    );
    return;
  }
  if (format === 'excel') {
    exportRowsToExcel(`${report.id}.xls`, report.category, headers, rows);
    return;
  }
  exportRowsToCsv(`${report.id}.csv`, headers, rows);
}
