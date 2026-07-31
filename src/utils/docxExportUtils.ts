import { Document, Packer, Paragraph, Table, TableRow, TableCell, TextRun, WidthType, BorderStyle, HeadingLevel, AlignmentType } from 'docx';
import { saveAs } from 'file-saver';
import { KelembagaanItem } from '../types';

export const exportKelembagaanToDocx = async (kelembagaanList: KelembagaanItem[], filename: string) => {
 const categories = Array.from(new Set(kelembagaanList.map(k => k.category)));

 // Generate sections for each category
 const children: any[] = [
 new Paragraph({
 text: "LAPORAN REKAPITULASI KELEMBAGAAN MASYARAKAT",
 heading: HeadingLevel.HEADING_1,
 alignment: AlignmentType.CENTER,
 spacing: { after: 200 }
 }),
 new Paragraph({
 text: `Periode: ${new Date().getFullYear()} | Tanggal Cetak: ${new Date().toLocaleDateString('id-ID')}`,
 alignment: AlignmentType.CENTER,
 spacing: { after: 400 }
 })
 ];

 // Rekapitulasi Table
 children.push(
 new Paragraph({
 text: "I. Tabel Rekapitulasi per Kelembagaan",
 heading: HeadingLevel.HEADING_2,
 spacing: { before: 400, after: 200 }
 })
 );

 const rekapRows = [
 new TableRow({
 children: [
 new TableCell({ children: [new Paragraph({ text: "No", alignment: AlignmentType.CENTER })] }),
 new TableCell({ children: [new Paragraph({ text: "Nama Kelembagaan", alignment: AlignmentType.CENTER })] }),
 new TableCell({ children: [new Paragraph({ text: "Jumlah Anggota", alignment: AlignmentType.CENTER })] }),
 new TableCell({ children: [new Paragraph({ text: "Ketua/Penanggung Jawab", alignment: AlignmentType.CENTER })] }),
 new TableCell({ children: [new Paragraph({ text: "RT", alignment: AlignmentType.CENTER })] }),
 new TableCell({ children: [new Paragraph({ text: "RW", alignment: AlignmentType.CENTER })] }),
 new TableCell({ children: [new Paragraph({ text: "Alamat Sekretariat", alignment: AlignmentType.CENTER })] }),
 new TableCell({ children: [new Paragraph({ text: "Status", alignment: AlignmentType.CENTER })] }),
 ]
 })
 ];

 categories.forEach((cat, idx) => {
 const members = kelembagaanList.filter(k => k.category === cat);
 const ketua = members.find(m => m.position.toLowerCase().includes('ketua')) || members[0];
 
 rekapRows.push(new TableRow({
 children: [
 new TableCell({ children: [new Paragraph({ text: (idx + 1).toString(), alignment: AlignmentType.CENTER })] }),
 new TableCell({ children: [new Paragraph(cat)] }),
 new TableCell({ children: [new Paragraph({ text: members.length.toString(), alignment: AlignmentType.CENTER })] }),
 new TableCell({ children: [new Paragraph(ketua ? ketua.name : '-')] }),
 new TableCell({ children: [new Paragraph({ text: ketua?.rt || '-', alignment: AlignmentType.CENTER })] }),
 new TableCell({ children: [new Paragraph({ text: ketua?.rw || '-', alignment: AlignmentType.CENTER })] }),
 new TableCell({ children: [new Paragraph(ketua?.address || '-')] }),
 new TableCell({ children: [new Paragraph({ text: "Aktif", alignment: AlignmentType.CENTER })] }),
 ]
 }));
 });

 children.push(new Table({
 width: { size: 100, type: WidthType.PERCENTAGE },
 rows: rekapRows
 }));

 children.push(
 new Paragraph({
 text: "II. Detail Anggota Per Kelembagaan",
 heading: HeadingLevel.HEADING_2,
 spacing: { before: 800, after: 200 }
 })
 );

 categories.forEach(cat => {
 const members = kelembagaanList.filter(k => k.category === cat);
 if (members.length === 0) return;

 children.push(new Paragraph({
 children: [new TextRun({ text: `Nama Kelembagaan: ${cat}`, bold: true, underline: {} })],
 spacing: { before: 400, after: 200 }
 }));

 const memberRows = [
 new TableRow({
 children: [
 new TableCell({ children: [new Paragraph({ text: "No", alignment: AlignmentType.CENTER })] }),
 new TableCell({ children: [new Paragraph({ text: "Nama", alignment: AlignmentType.CENTER })] }),
 new TableCell({ children: [new Paragraph({ text: "NIK", alignment: AlignmentType.CENTER })] }),
 new TableCell({ children: [new Paragraph({ text: "Jabatan", alignment: AlignmentType.CENTER })] }),
 new TableCell({ children: [new Paragraph({ text: "RT", alignment: AlignmentType.CENTER })] }),
 new TableCell({ children: [new Paragraph({ text: "RW", alignment: AlignmentType.CENTER })] }),
 new TableCell({ children: [new Paragraph({ text: "Alamat", alignment: AlignmentType.CENTER })] }),
 new TableCell({ children: [new Paragraph({ text: "No HP", alignment: AlignmentType.CENTER })] }),
 new TableCell({ children: [new Paragraph({ text: "Status", alignment: AlignmentType.CENTER })] }),
 ]
 })
 ];

 members.forEach((m, idx) => {
 memberRows.push(new TableRow({
 children: [
 new TableCell({ children: [new Paragraph({ text: (idx + 1).toString(), alignment: AlignmentType.CENTER })] }),
 new TableCell({ children: [new Paragraph(m.name || '-')] }),
 new TableCell({ children: [new Paragraph(m.nik || '-')] }),
 new TableCell({ children: [new Paragraph(m.position || '-')] }),
 new TableCell({ children: [new Paragraph({ text: m.rt || '-', alignment: AlignmentType.CENTER })] }),
 new TableCell({ children: [new Paragraph({ text: m.rw || '-', alignment: AlignmentType.CENTER })] }),
 new TableCell({ children: [new Paragraph(m.address || '-')] }),
 new TableCell({ children: [new Paragraph(m.phone || '-')] }),
 new TableCell({ children: [new Paragraph({ text: m.status || 'Aktif', alignment: AlignmentType.CENTER })] }),
 ]
 }));
 });

 children.push(new Table({
 width: { size: 100, type: WidthType.PERCENTAGE },
 rows: memberRows
 }));
 });

 const doc = new Document({
 sections: [{
 properties: {},
 children: children
 }]
 });

 const blob = await Packer.toBlob(doc);
 saveAs(blob, filename);
};
