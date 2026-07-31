export const printLaporan = (title: string, tableHeaders: string[], tableData: any[][]) => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const tableRows = tableData.map((row, idx) => `
    <tr>
      <td style="border: 1px solid #ddd; padding: 8px; text-align: center;">${idx + 1}</td>
      ${row.map(cell => `<td style="border: 1px solid #ddd; padding: 8px;">${cell}</td>`).join('')}
    </tr>
  `).join('');

  const headersHtml = tableHeaders.map(th => `<th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; text-align: center;">${th}</th>`).join('');

  const htmlContent = `
    <html>
      <head>
        <title>Cetak Laporan - ${title}</title>
        <style>
          body { font-family: Arial, sans-serif; font-size: 12pt; margin: 20px; }
          .kop-surat { text-align: center; border-bottom: 3px solid black; padding-bottom: 10px; margin-bottom: 20px; }
          .kop-surat h3 { margin: 0; font-size: 14pt; font-weight: normal; }
          .kop-surat h2 { margin: 0; font-size: 16pt; font-weight: bold; }
          .kop-surat h1 { margin: 0; font-size: 18pt; font-weight: bold; }
          .kop-surat p { margin: 5px 0 0 0; font-size: 11pt; }
          .laporan-title { text-align: center; margin-bottom: 20px; font-weight: bold; text-decoration: underline; text-transform: uppercase; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 11pt; }
          th, td { border: 1px solid #ddd; padding: 8px; }
          th { background-color: #f2f2f2; }
          .tanda-tangan { margin-top: 50px; float: right; text-align: center; width: 300px; font-size: 12pt; }
          .tanda-tangan p { margin: 0; }
          @media print {
            @page { size: landscape; margin: 15mm; }
          }
        </style>
      </head>
      <body>
        <div class="kop-surat">
          <h3>PEMERINTAH KABUPATEN PANDEGLANG</h3>
          <h2>KECAMATAN PANDEGLANG</h2>
          <h1>KELURAHAN KADOMAS</h1>
          <p>Jl. Raya Labuan Km. 3 Kadomas, Pandeglang, Banten 42218</p>
        </div>

        <div class="laporan-title">LAPORAN DATA ${title.toUpperCase()}</div>

        <table>
          <thead>
            <tr>
              <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; text-align: center; width: 50px;">No</th>
              ${headersHtml}
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>

        <div class="tanda-tangan">
          <p>Kadomas, ${new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          <p>LURAH KADOMAS</p>
          <br><br><br><br><br>
          <p style="font-weight: bold; text-decoration: underline;">........................................</p>
          <p>NIP. ........................................</p>
        </div>

        <script>
          window.onload = function() {
            window.print();
            setTimeout(() => {
              window.close();
            }, 500);
          }
        </script>
      </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(htmlContent);
  printWindow.document.close();
};
