import { TemplateSuratWordItem, TemplateSuratHistoryItem } from '../types';
import { DEFAULT_SKU_TEMPLATE } from '../utils/skuTemplate';

export const initialTemplateWordList: TemplateSuratWordItem[] = [
 {
 id: 'tpl-sku-1',
 jenisSuratId: '2',
 jenisSuratNama: 'Surat Keterangan Usaha',
 namaTemplate: 'Template Surat Keterangan Usaha (SKU) Word Kadomas',
 namaFile: 'Template_SKU_Kelurahan_Kadomas_v1.docx',
 templateHtml: DEFAULT_SKU_TEMPLATE,
 versi: 1,
 status: 'Aktif',
 createdAt: '2026-07-01T09:00:00.000Z',
 updatedAt: '2026-07-01T09:00:00.000Z',
 uploadedBy: 'Administrator'
 },
 {
 id: 'tpl-skd-1',
 jenisSuratId: '1',
 jenisSuratNama: 'Surat Keterangan Domisili',
 namaTemplate: 'Template Surat Keterangan Domisili (SKD) Standard',
 namaFile: 'Template_SKD_Kelurahan_Kadomas_v1.docx',
 templateHtml: `<div style="font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.5; padding: 20px;">
 <p style="text-align: center; text-transform: uppercase; font-weight: bold; font-size: 14pt; text-decoration: underline; margin-bottom: 2px;">
 SURAT KETERANGAN DOMISILI
 </p>
 <p style="text-align: center; font-weight: bold; margin-top: 0; margin-bottom: 20px;">
 Nomor: {{nomor_surat}}
 </p>

 <p style="text-indent: 30px;">
 Yang bertanda tangan di bawah ini Lurah Kadomas Kecamatan Pandeglang Kabupaten Pandeglang dengan ini menerangkan bahwa:
 </p>

 <table style="width: 100%; margin-left: 20px; margin-top: 10px; margin-bottom: 10px; border-collapse: collapse;">
 <tr><td style="width: 180px; padding: 3px;">Nama Lengkap</td><td style="width: 10px;">:</td><td><strong>{{nama}}</strong></td></tr>
 <tr><td style="padding: 3px;">NIK</td><td>:</td><td>{{nik}}</td></tr>
 <tr><td style="padding: 3px;">Tempat / Tgl. Lahir</td><td>:</td><td>{{tempat_lahir}}, {{tanggal_lahir}}</td></tr>
 <tr><td style="padding: 3px;">Jenis Kelamin</td><td>:</td><td>{{jenis_kelamin}}</td></tr>
 <tr><td style="padding: 3px;">Agama</td><td>:</td><td>{{agama}}</td></tr>
 <tr><td style="padding: 3px;">Status Perkawinan</td><td>:</td><td>{{status}}</td></tr>
 <tr><td style="padding: 3px;">Pekerjaan</td><td>:</td><td>{{pekerjaan}}</td></tr>
 <tr><td style="padding: 3px; vertical-align: top;">Alamat Domisili</td><td style="vertical-align: top;">:</td><td>{{alamat}} RT {{rt}} RW {{rw}} Kelurahan {{kelurahan}} Kecamatan {{kecamatan}} Kabupaten {{kabupaten}}</td></tr>
 </table>

 <p style="text-indent: 30px;">
 Berdasarkan keterangan dari Ketua RT/RW setempat, orang tersebut di atas adalah benar-benar warga yang berdomisili di lingkungan Kelurahan {{kelurahan}} Kecamatan {{kecamatan}} Kabupaten {{kabupaten}}.
 </p>
 
 <p style="text-indent: 30px;">
 Surat Keterangan Domisili ini dibuat untuk keperluan: <strong>{{keperluan}}</strong>.
 </p>

 <p style="text-indent: 30px;">
 Demikian Surat Keterangan Domisili ini dibuat dengan sebenarnya agar dapat dipergunakan sebagaimana mestinya.
 </p>

 <div style="margin-top: 40px; float: right; width: 280px; text-align: center;">
 <p>Kadomas, {{tanggal_surat}}</p>
 <p style="font-weight: bold;">LURAH KADOMAS</p>
 <div style="height: 60px;"></div>
 <p style="font-weight: bold; text-decoration: underline; margin-bottom: 0;">{{nama_penandatangan}}</p>
 <p style="margin-top: 0;">NIP. {{nip}}</p>
 </div>
 </div>`,
 versi: 1,
 status: 'Aktif',
 createdAt: '2026-07-05T10:30:00.000Z',
 updatedAt: '2026-07-05T10:30:00.000Z',
 uploadedBy: 'Admin Kelurahan'
 }
];

export const initialTemplateHistoryList: TemplateSuratHistoryItem[] = [
 {
 id: 'hist-sku-1',
 templateId: 'tpl-sku-1',
 versi: 1,
 namaFile: 'Template_SKU_Kelurahan_Kadomas_v1.docx',
 templateHtml: DEFAULT_SKU_TEMPLATE,
 uploadedBy: 'Administrator',
 createdAt: '2026-07-01T09:00:00.000Z'
 },
 {
 id: 'hist-skd-1',
 templateId: 'tpl-skd-1',
 versi: 1,
 namaFile: 'Template_SKD_Kelurahan_Kadomas_v1.docx',
 templateHtml: initialTemplateWordList[1].templateHtml,
 uploadedBy: 'Admin Kelurahan',
 createdAt: '2026-07-05T10:30:00.000Z'
 }
];
