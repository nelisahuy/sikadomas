import mammoth from 'mammoth';
import { Document, Packer, Paragraph, TextRun, AlignmentType, Table, TableRow, TableCell, WidthType, BorderStyle } from 'docx';
import { saveAs } from 'file-saver';
import { AppConfig } from '../types';
import { formatTanggalLahir, formatTanggalSurat } from './dateUtils';

export function formatTemplateFilename(jenisSuratNama: string): string {
 const cleanName = jenisSuratNama
 .trim()
 .replace(/[^a-zA-Z0-9\s_]/g, '')
 .replace(/\s+/g, '_');
 return `Template_${cleanName}.docx`;
}

export async function parseDocxToHtml(file: File): Promise<{ html: string; base64: string }> {
 return new Promise((resolve, reject) => {
 const reader = new FileReader();
 reader.onload = async (e) => {
 try {
 const arrayBuffer = e.target?.result as ArrayBuffer;
 
 // Convert arrayBuffer to base64 for saving original file
 const bytes = new Uint8Array(arrayBuffer);
 let binary = '';
 const len = bytes.byteLength;
 for (let i = 0; i < len; i++) {
 binary += String.fromCharCode(bytes[i]);
 }
 const base64 = 'data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,' + window.btoa(binary);

 // Convert docx to html using mammoth
 const result = await mammoth.convertToHtml({ arrayBuffer }, {
 styleMap: [
 "p[style-name='Header'] => div.header > p:fresh",
 "p[style-name='Footer'] => div.footer > p:fresh",
 "u => u",
 "strike => del",
 "b => strong",
 "i => em"
 ]
 });
 
 // mammoth result.value contains the HTML
 let html = result.value || '';
 
 // Wrap in styled div for document preview and print formatting
 html = `<div class="word-template-content" style="font-family: 'Times New Roman', Times, serif; font-size: 12pt; line-height: 1.5; color: #000; text-align: justify; padding: 10px;">
 ${html}
 </div>`;

 resolve({ html, base64 });
 } catch (err) {
 reject(err);
 }
 };
 reader.onerror = (err) => reject(err);
 reader.readAsArrayBuffer(file);
 });
}

export function downloadDocxBase64(base64Data: string, filename: string) {
 try {
 const link = document.createElement('a');
 link.href = base64Data;
 link.download = filename.endsWith('.docx') ? filename : `${filename}.docx`;
 document.body.appendChild(link);
 link.click();
 document.body.removeChild(link);
 } catch (err) {
 console.error('Failed to download Word template file:', err);
 }
}

const noBorders = {
 top: { style: BorderStyle.NONE, size: 0, color: 'auto' },
 bottom: { style: BorderStyle.NONE, size: 0, color: 'auto' },
 left: { style: BorderStyle.NONE, size: 0, color: 'auto' },
 right: { style: BorderStyle.NONE, size: 0, color: 'auto' },
};

function createTableCellRow(label: string, valuePlaceholder: string): TableRow {
 return new TableRow({
 children: [
 new TableCell({
 width: { size: 30, type: WidthType.PERCENTAGE },
 borders: noBorders,
 children: [new Paragraph({ children: [new TextRun({ font: 'Arial', text: label, size: 24 })] })],
 }),
 new TableCell({
 width: { size: 5, type: WidthType.PERCENTAGE },
 borders: noBorders,
 children: [new Paragraph({ children: [new TextRun({ font: 'Arial', text: ':', size: 24 })] })],
 }),
 new TableCell({
 width: { size: 65, type: WidthType.PERCENTAGE },
 borders: noBorders,
 children: [new Paragraph({ children: [new TextRun({ font: 'Arial', text: valuePlaceholder, size: 24 })] })],
 }),
 ],
 });
}

export async function generateAndExportWordTemplate(jenisSuratNama: string, customFilename?: string) {
 const cleanTitle = jenisSuratNama.toUpperCase().startsWith('SURAT')
 ? jenisSuratNama.toUpperCase()
 : `SURAT KETERANGAN ${jenisSuratNama.toUpperCase()}`;

 const fileName = customFilename || formatTemplateFilename(jenisSuratNama);

 const doc = new Document({
 styles: {
 default: {
 document: {
 run: {
 font: 'Arial',
 size: 24, // 12pt
 color: '000000',
 },
 paragraph: {
 spacing: { line: 360 }, // 1.5 line spacing
 alignment: AlignmentType.JUSTIFIED,
 },
 },
 },
 },
 sections: [
 {
 properties: {
 page: {
 margin: {
 top: 1440,
 bottom: 1440,
 left: 1440,
 right: 1440,
 },
 },
 },
 children: [
 // Kop Surat
 new Paragraph({
 alignment: AlignmentType.CENTER,
 children: [
 new TextRun({ font: 'Arial', text: 'PEMERINTAH KABUPATEN PANDEGLANG', bold: true, size: 24 }),
 ],
 }),
 new Paragraph({
 alignment: AlignmentType.CENTER,
 children: [
 new TextRun({ font: 'Arial', text: 'KECAMATAN PANDEGLANG', bold: true, size: 24 }),
 ],
 }),
 new Paragraph({
 alignment: AlignmentType.CENTER,
 children: [
 new TextRun({ font: 'Arial', text: 'KELURAHAN KADOMAS', bold: true, size: 24 }),
 ],
 }),
 new Paragraph({
 alignment: AlignmentType.CENTER,
 children: [
 new TextRun({
 font: 'Arial',
 text: 'Jl. Raya Labuan - Pandeglang Km. 3, Kode Pos 42218 | Email: kelurahan.kadomas@pandeglangkab.go.id',
 size: 24,
 }),
 ],
 border: {
 bottom: { style: BorderStyle.SINGLE, size: 12, color: '000000' },
 },
 spacing: { after: 300 },
 }),

 // Judul Surat & Nomor
 new Paragraph({
 alignment: AlignmentType.CENTER,
 children: [
 new TextRun({
 font: 'Arial',
 text: cleanTitle,
 bold: true,
 size: 24,
 underline: {},
 }),
 ],
 spacing: { before: 200, after: 100 },
 }),
 new Paragraph({
 alignment: AlignmentType.CENTER,
 children: [
 new TextRun({ font: 'Arial', text: 'Nomor : {{nomor_surat}}', size: 24 }),
 ],
 spacing: { after: 300 },
 }),

 // Opening
 new Paragraph({
 children: [
 new TextRun({
 font: 'Arial',
 text: 'Yang bertanda tangan di bawah ini Lurah Kadomas Kecamatan Pandeglang Kabupaten Pandeglang menerangkan dengan sebenarnya bahwa:',
 size: 24,
 }),
 ],
 spacing: { after: 200 },
 }),

 // Table Biodata Warga with standard placeholders
 new Table({
 width: { size: 100, type: WidthType.PERCENTAGE },
 rows: [
 createTableCellRow('Nama Lengkap', '{{nama}}'),
 createTableCellRow('NIK', '{{nik}}'),
 createTableCellRow('Nomor KK', '{{kk}}'),
 createTableCellRow('Tempat, Tanggal Lahir', '{{tempat_lahir}}, {{tanggal_lahir}}'),
 createTableCellRow('Jenis Kelamin', '{{jenis_kelamin}}'),
 createTableCellRow('Agama', '{{agama}}'),
 createTableCellRow('Status Perkawinan', '{{status}}'),
 createTableCellRow('Pekerjaan', '{{pekerjaan}}'),
 createTableCellRow('Kewarganegaraan', '{{kewarganegaraan}}'),
 createTableCellRow('Alamat', '{{alamat}}'),
 createTableCellRow('RT / RW', '{{rt}} / {{rw}}'),
 createTableCellRow('Kelurahan / Desa', '{{kelurahan}}'),
 createTableCellRow('Kecamatan', '{{kecamatan}}'),
 createTableCellRow('Kabupaten / Kota', '{{kabupaten}}'),
 createTableCellRow('Provinsi', '{{provinsi}}'),
 createTableCellRow('Kode Pos', '{{kode_pos}}'),
 createTableCellRow('Jenis Usaha', '{{jenis_usaha}}'),
 createTableCellRow('Alamat Usaha', '{{alamat_usaha}}'),
 createTableCellRow('Keperluan', '{{keperluan}}'),
 ],
 }),

 // Closing Paragraph
 new Paragraph({
 children: [
 new TextRun({
 font: 'Arial',
 text: 'Berdasarkan data dan verifikasi lapangan, orang tersebut adalah benar-benar warga yang berdomisili di lingkungan Kelurahan {{kelurahan}} Kecamatan {{kecamatan}} Kabupaten {{kabupaten}}.',
 size: 24,
 }),
 ],
 spacing: { before: 300, after: 200 },
 }),
 new Paragraph({
 children: [
 new TextRun({
 font: 'Arial',
 text: 'Demikian Surat Keterangan ini dibuat dengan sebenarnya agar dapat dipergunakan sebagaimana mestinya.',
 size: 24,
 }),
 ],
 spacing: { after: 400 },
 }),

 // Tanda Tangan Section
 new Paragraph({
 alignment: AlignmentType.RIGHT,
 children: [
 new TextRun({ font: 'Arial', text: 'Kadomas, {{tanggal_surat}}', size: 24 }),
 ],
 }),
 new Paragraph({
 alignment: AlignmentType.RIGHT,
 children: [
 new TextRun({ font: 'Arial', text: '{{jabatan}}', bold: true, size: 24 }),
 ],
 spacing: { after: 200 },
 }),
 new Paragraph({
 alignment: AlignmentType.RIGHT,
 children: [
 new TextRun({ font: 'Arial', text: '[ {{qr_code}} ]', size: 24, color: '666666' }),
 ],
 spacing: { after: 600 },
 }),
 new Paragraph({
 alignment: AlignmentType.RIGHT,
 children: [
 new TextRun({ font: 'Arial', text: '{{nama_penandatangan}}', bold: true, underline: {}, size: 24 }),
 ],
 }),
 new Paragraph({
 alignment: AlignmentType.RIGHT,
 children: [
 new TextRun({ font: 'Arial', text: 'NIP. {{nip}}', size: 24 }),
 ],
 }),
 ],
 },
 ],
 });

 const blob = await Packer.toBlob(doc);
 saveAs(blob, fileName);
}

export function getTemplateDummyData(appConfig: AppConfig, jenisSuratNama: string = 'Surat Keterangan Usaha'): Record<string, string> {
 const isSKU = jenisSuratNama.toLowerCase().includes('usaha');
 const dateNow = formatTanggalSurat(new Date());

 return {
 nomor_surat: isSKU ? '400.10.5/02-1002/2026' : '470/02/KDM/VII/2026',
 no_register: '02',
 kode_klasifikasi: isSKU ? '400.10.5' : '470',
 kode_wilayah: '1002',
 tahun: '2026',
 tahun_surat: '2026',
 nama: 'BAMBANG HERMANTO',
 nik: '3601121508850002',
 kk: '3601120101150001',
 nomor_kk: '3601120101150001',
 tempat_lahir: 'PANDEGLANG',
 tanggal_lahir: formatTanggalLahir('1985-08-15'),
 jenis_kelamin: 'Laki-laki',
 agama: 'ISLAM',
 status: 'KAWIN',
 status_perkawinan: 'KAWIN',
 pekerjaan: 'WIRASWASTA',
 kewarganegaraan: 'WNI',
 alamat: 'Jl. Raya Labuan - Pandeglang Km. 3',
 rt: '001',
 rw: '002',
 kelurahan: 'Kadomas',
 kecamatan: appConfig.namaKecamatan || 'Pandeglang',
 kabupaten: appConfig.namaKabupaten || 'Pandeglang',
 provinsi: 'BANTEN',
 kode_pos: '42218',
 jenis_usaha: 'Toko Kelontong & Perdagangan Sembako',
 alamat_usaha: 'Jl. Raya Labuan Km. 3 Kel. Kadomas Kec. Pandeglang',
 keperluan: 'Persyaratan Administrasi & Keperluan Publik',
 tanggal_surat: dateNow,
 tanggal_persetujuan: dateNow,
 tanggal_tanda_tangan: dateNow,
 tanggal_pengesahan: dateNow,
 tanggal_cetak: dateNow,
 nama_penandatangan: appConfig.namaPimpinan || 'TIEN KARTINI, S.IP',
 jabatan: appConfig.jabatanPimpinan || 'LURAH KADOMAS',
 nip: appConfig.nipPimpinan || '19841116 201001 2 013',
 nama_lurah: appConfig.namaPimpinan || 'TIEN KARTINI, S.IP',
 nip_lurah: appConfig.nipPimpinan || '19841116 201001 2 013',
 qr_code: '[QR_CODE_ELECTRONIC_SIGNATURE]'
 };
}

export function replacePlaceholders(templateHtml: string, data: Record<string, string>): string {
 if (!templateHtml) return '';
 let result = templateHtml;

 // Iterate over data keys and replace {{key}} and {{ key }}
 Object.keys(data).forEach((key) => {
 const val = data[key] !== undefined && data[key] !== null ? data[key] : '';
 const regex = new RegExp(`\\{\\{\\s*${key}\\s*\\}\\}`, 'gi');
 result = result.replace(regex, val);
 });

 return result;
}

