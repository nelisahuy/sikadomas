import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType } from 'docx';
import { saveAs } from 'file-saver';

/**
 * Export array of objects to a Word (.docx) file
 */
export async function exportToWord<T extends Record<string, any>>(
 data: T[],
 fileName: string,
 title: string
) {
 if (data.length === 0) return;

 const keys = Object.keys(data[0]);

 const doc = new Document({
 sections: [
 {
 children: [
 new Paragraph({
 children: [
 new TextRun({
 text: title,
 bold: true,
 size: 32,
 }),
 ],
 spacing: { after: 400 },
 }),
 new Table({
 width: { size: 100, type: WidthType.PERCENTAGE },
 rows: [
 // Header Row
 new TableRow({
 children: keys.map(
 (key) =>
 new TableCell({
 children: [new Paragraph({ children: [new TextRun({ text: key.toUpperCase(), bold: true })] })],
 })
 ),
 }),
 // Data Rows
 ...data.map(
 (item) =>
 new TableRow({
 children: keys.map(
 (key) =>
 new TableCell({
 children: [new Paragraph({ children: [new TextRun({ text: String(item[key] ?? '') })] })],
 })
 ),
 })
 ),
 ],
 }),
 ],
 },
 ],
 });

 const blob = await Packer.toBlob(doc);
 saveAs(blob, `${fileName}.docx`);
}
