import React, { useState, useMemo } from 'react';
import { PelayananItem, PelayananStatus, JenisSuratItem, PendudukItem, UserSession, AppConfig, TemplateSuratWordItem, TemplateSuratHistoryItem, BerkasPersyaratanItem, StatusVerifikasiBerkas } from '../../types';
import { DocumentPreviewModal } from '../modals/DocumentPreviewModal';
import { ensureBerkasPersyaratan, generateKtpDataUrl, generateKkDataUrl, generatePengantarRtDataUrl } from '../../utils/berkasUtils';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
// @ts-ignore
import domtoimage from 'dom-to-image-more';
import { printLaporan } from '../../utils/printUtils';
import { exportToExcel } from '../../utils/excelUtils';
import { exportData } from '../../utils/exportUtils';
import { DEFAULT_SKU_TEMPLATE } from '../../utils/skuTemplate';
import { MasterTemplateSuratView } from './MasterTemplateSuratView';
import { formatTanggalLahir, formatTanggalSurat } from '../../utils/dateUtils';
import { generateAndExportWordTemplate, formatTemplateFilename, downloadDocxBase64, replacePlaceholders } from '../../utils/docxUtils';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
interface PelayananViewProps {
 pelayananList: PelayananItem[];
 jenisSuratList: JenisSuratItem[];
 pendudukList: PendudukItem[];
 currentUser?: UserSession | null;
 appConfig: AppConfig;
 templateWordList?: TemplateSuratWordItem[];
 templateHistoryList?: TemplateSuratHistoryItem[];
 onAddPelayanan: (item: Omit<PelayananItem, 'id'>) => void;
 onUpdatePelayanan: (item: PelayananItem) => void;
 onDeletePelayanan: (id: string) => void;
 onAddJenisSurat: (item: Omit<JenisSuratItem, 'id'>) => void;
 onUpdateJenisSurat: (item: JenisSuratItem) => void;
 onDeleteJenisSurat: (id: string) => void;
 onDeleteAllJenisSurat?: () => void;
 onAddTemplateWord?: (newItem: Omit<TemplateSuratWordItem, 'id' | 'createdAt' | 'updatedAt'>) => void;
 onUpdateTemplateWord?: (updatedItem: TemplateSuratWordItem) => void;
 onDeleteTemplateWord?: (id: string) => void;
 onRestoreHistoryVersion?: (templateId: string, historyItem: TemplateSuratHistoryItem) => void;
}

type TabType = 'dashboard' | 'form' | 'daftar' | 'master' | 'master_template';

const getSuratDummyData = (item: PelayananItem, appConfig: AppConfig): Record<string, string> => {
 const isSKU = item.jenisSurat === 'Surat Keterangan Usaha';
 const kodeKlasifikasi = item.kodeKlasifikasi || (isSKU ? '400.10.5' : '470');
 const tahun = item.tahunSurat || String(new Date().getFullYear());
 
 let formattedNomor = item.nomorSurat || '';
 let noRegister = '02';
 if (formattedNomor) {
 if (formattedNomor.includes('/')) {
 const parts = formattedNomor.split('/');
 if (parts[1]) {
 noRegister = parts[1].split('-')[0] || parts[1];
 }
 } else {
 noRegister = formattedNomor;
 }
 } else {
 noRegister = '02';
 formattedNomor = isSKU ? `${kodeKlasifikasi}/${noRegister}-1002/${tahun}` : `${kodeKlasifikasi}/${noRegister}/${tahun}`;
 }

 const namaPimpinan = appConfig.namaPimpinan || 'TIEN KARTINI, S.IP';
 const nipPimpinan = appConfig.nipPimpinan || '19841116 201001 2 013';
 const jabatanPimpinan = appConfig.jabatanPimpinan || 'LURAH KADOMAS';

 return {
 nomor_surat: formattedNomor,
 no_register: noRegister,
 kode_klasifikasi: kodeKlasifikasi,
 kode_wilayah: '1002',
 tahun_surat: tahun,
 tahun: tahun,
 tanggal_surat: formatTanggalSurat(item.tanggalSurat),
 tanggal_persetujuan: formatTanggalSurat(item.tanggalSurat),
 tanggal_tanda_tangan: formatTanggalSurat(item.tanggalSurat),
 tanggal_pengesahan: formatTanggalSurat(item.tanggalSurat),
 nama: item.nama || '',
 nik: item.nik || '',
 kk: item.nomorKk || '',
 nomor_kk: item.nomorKk || '',
 tempat_lahir: item.tempatLahir || 'PANDEGLANG',
 tanggal_lahir: formatTanggalLahir(item.tanggalLahir),
 jenis_kelamin: item.jenisKelamin || 'Laki-laki',
 status_perkawinan: item.statusPerkawinan || 'BELUM KAWIN',
 status: item.statusPerkawinan || 'BELUM KAWIN',
 agama: item.agama || 'ISLAM',
 pekerjaan: item.pekerjaan || 'WIRASWASTA',
 alamat: item.alamat || 'Jl. Raya Kadomas',
 rt: item.rt || '001',
 rw: item.rw || '002',
 kelurahan: item.kelurahan || 'Kadomas',
 kecamatan: item.kecamatan || 'Pandeglang',
 kabupaten: item.kabupatenKota || 'Pandeglang',
 provinsi: 'BANTEN',
 keperluan: item.keperluan || '',
 jenis_usaha: item.keperluan || 'Usaha Perdagangan / Jasa',
 alamat_usaha: item.alamat ? item.alamat : 'Kel. Kadomas Kec. Pandeglang',
 nama_lurah: namaPimpinan,
 nip_lurah: nipPimpinan,
 nama_penandatangan: namaPimpinan,
 nip: nipPimpinan,
 jabatan: jabatanPimpinan,
 tanggal_cetak: formatTanggalSurat(new Date())
 };
};

const getContentHtml = (
 item: PelayananItem,
 templateObj: JenisSuratItem | undefined,
 appConfig: AppConfig,
 templateWordList?: TemplateSuratWordItem[]
) => {
 const dummyData = getSuratDummyData(item, appConfig);

 // Check for active Word template first
 if (templateWordList && templateWordList.length > 0) {
 const activeWordTpl = templateWordList.find(t => 
 t.status === 'Aktif' && 
 (
 t.jenisSuratNama.toLowerCase() === item.jenisSurat.toLowerCase() || 
 (templateObj && t.jenisSuratId === templateObj.id)
 )
 );

 if (activeWordTpl && activeWordTpl.templateHtml) {
 return replacePlaceholders(activeWordTpl.templateHtml, dummyData);
 }
 }

 let rawTemplate = templateObj?.templateHtml;
 if (!rawTemplate && item.jenisSurat === 'Surat Keterangan Usaha') {
 rawTemplate = DEFAULT_SKU_TEMPLATE;
 }

 if (rawTemplate) {
 return replacePlaceholders(rawTemplate, dummyData);
 }

 if (item.jenisSurat === 'Surat Keterangan Usaha') {
 return replacePlaceholders(DEFAULT_SKU_TEMPLATE, dummyData);
 }

 return `
 <div class="surat-title" style="text-align: center; text-transform: uppercase; font-weight: bold; text-decoration: underline; font-size: 12pt; margin-top: 10px;">${item.jenisSurat}</div>
 <div class="surat-nomor" style="text-align: center; margin-bottom: 16px; font-weight: bold; font-size: 11pt;">Nomor: ${item.nomorSurat}</div>
 
 <div class="content" style="margin-top: 10px; text-align: justify; font-size: 11pt; line-height: 1.35;">
 <p style="margin-bottom: 8px;">Pemerintah Kelurahan ${item.kelurahan || 'Kadomas'} Kecamatan ${item.kecamatan || 'Pandeglang'} Kabupaten ${item.kabupatenKota || 'Pandeglang'} menerangkan bahwa :</p>
 <table style="margin-left: 20px; margin-top: 6px; margin-bottom: 12px; width: calc(100% - 20px); border-collapse: collapse;">
 <tr><td style="width: 150px; padding: 2px 4px; vertical-align: top;">Nama Lengkap</td><td style="width: 10px; padding: 2px 4px; vertical-align: top;">:</td><td style="padding: 2px 4px; vertical-align: top;"><strong>${item.nama}</strong></td></tr>
 <tr><td style="padding: 2px 4px; vertical-align: top;">NIK</td><td style="padding: 2px 4px; vertical-align: top;">:</td><td style="padding: 2px 4px; vertical-align: top;">${item.nik}</td></tr>
 <tr><td style="padding: 2px 4px; vertical-align: top;">Nomor KK</td><td style="padding: 2px 4px; vertical-align: top;">:</td><td style="padding: 2px 4px; vertical-align: top;">${item.nomorKk}</td></tr>
 <tr><td style="padding: 2px 4px; vertical-align: top;">Tempat/Tgl Lahir</td><td style="padding: 2px 4px; vertical-align: top;">:</td><td style="padding: 2px 4px; vertical-align: top;">${item.tempatLahir}, ${formatTanggalLahir(item.tanggalLahir)}</td></tr>
 <tr><td style="padding: 2px 4px; vertical-align: top;">Jenis Kelamin</td><td style="padding: 2px 4px; vertical-align: top;">:</td><td style="padding: 2px 4px; vertical-align: top;">${item.jenisKelamin}</td></tr>
 <tr><td style="padding: 2px 4px; vertical-align: top;">Agama</td><td style="padding: 2px 4px; vertical-align: top;">:</td><td style="padding: 2px 4px; vertical-align: top;">${item.agama}</td></tr>
 <tr><td style="padding: 2px 4px; vertical-align: top;">Pekerjaan</td><td style="padding: 2px 4px; vertical-align: top;">:</td><td style="padding: 2px 4px; vertical-align: top;">${item.pekerjaan}</td></tr>
 <tr><td style="padding: 2px 4px; vertical-align: top;">Alamat</td><td style="padding: 2px 4px; vertical-align: top;">:</td><td style="padding: 2px 4px; vertical-align: top;">${item.alamat} RT ${item.rt} RW ${item.rw}</td></tr>
 </table>
 <p style="margin-bottom: 8px;">Berdasarkan keterangan yang ada pada kami, orang tersebut di atas benar-benar penduduk Kelurahan ${item.kelurahan} dan surat keterangan ini dibuat untuk keperluan: <strong>${item.keperluan}</strong>.</p>
 <p style="margin-bottom: 16px;">Demikian surat keterangan ini dibuat untuk dapat dipergunakan sebagaimana mestinya.</p>
 </div>
 
 <div class="ttd" style="width: 250px; float: right; text-align: center; margin-top: 25px; font-size: 11pt;">
 <p style="margin: 0;">${item.kelurahan}, ${formatTanggalSurat(item.tanggalSurat)}</p>
 <p style="margin: 0 0 45px 0;">Lurah ${item.kelurahan}</p>
 <p style="margin: 0; font-weight: bold; text-decoration: underline;">${appConfig.namaPimpinan || 'TIEN KARTINI, S.IP'}</p>
 <p style="margin: 0;">NIP. ${appConfig.nipPimpinan || '19841116 201001 2 013'}</p>
 </div>
 <div style="clear: both;"></div>`;
};


export const PelayananView: React.FC<PelayananViewProps> = ({
 pelayananList,
 jenisSuratList,
 pendudukList,
 currentUser,
 appConfig,
 templateWordList,
 templateHistoryList,
 onAddPelayanan,
 onUpdatePelayanan,
 onDeletePelayanan,
 onAddJenisSurat,
 onUpdateJenisSurat,
 onDeleteJenisSurat,
 onDeleteAllJenisSurat,
 onAddTemplateWord,
 onUpdateTemplateWord,
 onDeleteTemplateWord,
 onRestoreHistoryVersion,
}) => {
   const isMasyarakat = currentUser?.role === 'Masyarakat' || currentUser?.role === 'Warga';
  const isOfficer = !isMasyarakat;
  const [activeTab, setActiveTab] = useState<TabType>(isMasyarakat ? 'daftar' : 'dashboard');
  const [isLoading, setIsLoading] = useState(false);
 
 const handleExportWordTemplateFromMaster = async (js: JenisSuratItem) => {
 const filename = formatTemplateFilename(js.nama);
 const existingTpl = templateWordList?.find(t => t.jenisSuratId === js.id && t.status === 'Aktif');
 if (existingTpl?.fileBase64) {
 downloadDocxBase64(existingTpl.fileBase64, filename);
 } else {
 await generateAndExportWordTemplate(js.nama, filename);
 }
 };

 const safePelayananList = (currentUser?.role === 'Masyarakat' || currentUser?.role === 'Warga')
 ? pelayananList.filter(p => {
     const userNik = currentUser?.nip || '';
     const userId = currentUser?.id || '';
     const username = currentUser?.username || '';
     
     const isMyNik = p.nik && userNik && p.nik.trim() === userNik.trim();
     const isMyCreatedBy = p.createdBy && userId && p.createdBy.trim() === userId.trim();
     const isMyUsername = p.createdBy && username && p.createdBy.trim() === username.trim();
     
     return isMyNik || isMyCreatedBy || isMyUsername;
   })
 : pelayananList;

 // Dashboard Stats
 const totalPermohonan = safePelayananList.length;
 const suratDiproses = safePelayananList.filter(p => p.status === 'Sedang Diproses' || p.status === 'Menunggu Verifikasi' || p.status === 'Menunggu Tanda Tangan').length;
 const suratSelesai = safePelayananList.filter(p => p.status === 'Selesai').length;
 const suratDitolak = safePelayananList.filter(p => p.status === 'Ditolak').length;
 const todayStr = new Date().toISOString().split('T')[0];
 const permohonanHariIni = safePelayananList.filter(p => p.dateRequested && p.dateRequested.startsWith(todayStr)).length;

 // Chart Data (Mocking monthly for now, or calculate based on dateRequested)
 const chartData = useMemo(() => {
 const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
 const data = months.map(m => ({ name: m, total: 0 }));
 safePelayananList.forEach(p => {
 if (p.dateRequested) {
 const date = new Date(p.dateRequested);
 const monthIndex = date.getMonth();
 if(monthIndex >= 0 && monthIndex < 12) {
 data[monthIndex].total += 1;
 }
 }
 });
 return data;
 }, [pelayananList]);

 // FORM STATE
 const initialFormState = {
 nik: '',
 nomorKk: '',
 nama: '',
 tempatLahir: '',
 tanggalLahir: '',
 jenisKelamin: 'Laki-laki',
 agama: 'Islam',
 statusPerkawinan: 'Belum Kawin',
 pendidikan: '',
 pekerjaan: '',
 alamat: '',
 rt: '',
 rw: '',
 kelurahan: 'Kadomas',
 kecamatan: 'Pandeglang',
 kabupatenKota: 'Pandeglang',
 nomorHp: '',
 email: '',
 jenisSurat: '',
 keperluan: '',
 persyaratan: [] as string[],
 isManualSurat: false,
 kodeKlasifikasi: '',
 nomorSurat: '',
 tahunSurat: new Date().getFullYear().toString(),
 tanggalSurat: new Date().toISOString().split('T')[0]
 };
 const [formData, setFormData] = useState(initialFormState);

 // Form Requirement Documents Upload State
 const initialFormBerkas: BerkasPersyaratanItem[] = [
 {
 id: 'form-ktp',
 namaBerkas: 'KTP (Kartu Tanda Penduduk)',
 statusUpload: 'Belum Diunggah',
 statusVerifikasi: 'Menunggu Verifikasi',
 },
 {
 id: 'form-kk',
 namaBerkas: 'Kartu Keluarga (KK)',
 statusUpload: 'Belum Diunggah',
 statusVerifikasi: 'Menunggu Verifikasi',
 },
 {
 id: 'form-rt',
 namaBerkas: 'Surat Pengantar RT/RW',
 statusUpload: 'Belum Diunggah',
 statusVerifikasi: 'Menunggu Verifikasi',
 },
 ];
 const [formBerkas, setFormBerkas] = useState<BerkasPersyaratanItem[]>(initialFormBerkas);

 const handleFormFileUpload = (berkasId: string, e: React.ChangeEvent<HTMLInputElement>) => {
 const file = e.target.files?.[0];
 if (!file) return;

 const reader = new FileReader();
 reader.onload = () => {
 const dataUrl = reader.result as string;
 setFormBerkas((prev) =>
 prev.map((b) => {
 if (b.id === berkasId) {
 return {
 ...b,
 statusUpload: 'Sudah Diunggah',
 fileName: file.name,
 fileType: file.type || 'image/png',
 fileUrl: dataUrl,
 fileSize: `${(file.size / 1024).toFixed(1)} KB`,
 statusVerifikasi: 'Menunggu Verifikasi',
 uploadedAt: new Date().toISOString(),
 };
 }
 return b;
 })
 );
 };
 reader.readAsDataURL(file);
 };

 const handleFormRemoveFile = (berkasId: string) => {
 setFormBerkas((prev) =>
 prev.map((b) => {
 if (b.id === berkasId) {
 return {
 ...b,
 statusUpload: 'Belum Diunggah',
 fileName: undefined,
 fileType: undefined,
 fileUrl: undefined,
 fileSize: undefined,
 };
 }
 return b;
 })
 );
 };

 const handleFormGenerateSampleDoc = (berkasId: string, namaBerkas: string) => {
 let dataUrl = '';
 let fileName = '';

 if (namaBerkas.includes('KTP')) {
 dataUrl = generateKtpDataUrl(
 formData.nama || 'BAMBANG HERMANTO',
 formData.nik || '3601121508850002',
 formData.alamat || 'Jl. Raya Labuan Km. 3',
 formData.rt || '001',
 formData.rw || '002',
 formData.kelurahan || 'Kadomas',
 formData.kecamatan || 'Pandeglang'
 );
 fileName = `Sample_E-KTP_${formData.nama ? formData.nama.replace(/\s+/g, '_') : 'Pemohon'}.png`;
 } else if (namaBerkas.includes('KK') || namaBerkas.includes('Keluarga')) {
 dataUrl = generateKkDataUrl(
 formData.nama || 'BAMBANG HERMANTO',
 formData.nik || '3601121508850002',
 formData.nomorKk || '3601120101150001',
 formData.alamat || 'Jl. Raya Labuan Km. 3',
 formData.rt || '001',
 formData.rw || '002',
 formData.kelurahan || 'Kadomas'
 );
 fileName = `Sample_KK_${formData.nomorKk || 'Keluarga'}.png`;
 } else {
 dataUrl = generatePengantarRtDataUrl(
 formData.nama || 'BAMBANG HERMANTO',
 formData.nik || '3601121508850002',
 formData.keperluan || 'Permohonan Surat Keterangan',
 formData.rt || '001',
 formData.rw || '002',
 formData.kelurahan || 'Kadomas'
 );
 fileName = `Sample_Pengantar_RT_${formData.rt || '001'}_RW_${formData.rw || '002'}.png`;
 }

 setFormBerkas((prev) =>
 prev.map((b) => {
 if (b.id === berkasId) {
 return {
 ...b,
 statusUpload: 'Sudah Diunggah',
 fileName,
 fileType: 'image/png',
 fileUrl: dataUrl,
 fileSize: '450 KB',
 statusVerifikasi: 'Menunggu Verifikasi',
 uploadedAt: new Date().toISOString(),
 };
 }
 return b;
 })
 );
 };

 const handleAddExtraFormBerkas = (e: React.ChangeEvent<HTMLInputElement>) => {
 const file = e.target.files?.[0];
 if (!file) return;

 const reader = new FileReader();
 reader.onload = () => {
 const dataUrl = reader.result as string;
 const newBerkas: BerkasPersyaratanItem = {
 id: `form-custom-${Date.now()}`,
 namaBerkas: file.name.replace(/\.[^/.]+$/, ''),
 statusUpload: 'Sudah Diunggah',
 fileName: file.name,
 fileType: file.type || 'image/png',
 fileUrl: dataUrl,
 fileSize: `${(file.size / 1024).toFixed(1)} KB`,
 statusVerifikasi: 'Menunggu Verifikasi',
 uploadedAt: new Date().toISOString(),
 };
 setFormBerkas((prev) => [...prev, newBerkas]);
 };
 reader.readAsDataURL(file);
 };
 
 const handleNikChange = (e: React.ChangeEvent<HTMLInputElement>) => {
 const val = e.target.value;
 setFormData(prev => ({ ...prev, nik: val }));
 if (val.length === 16) {
 const p = pendudukList.find(x => x.nik === val);
 if (p) {
 setFormData(prev => ({
 ...prev,
 nomorKk: p.noKk,
 nama: p.name,
 tempatLahir: p.birthPlace,
 tanggalLahir: p.birthDate,
 jenisKelamin: p.gender,
 agama: p.religion,
 statusPerkawinan: p.maritalStatus,
 pendidikan: p.education,
 pekerjaan: p.occupation,
 alamat: p.address,
 rt: p.rt,
 rw: p.rw,
 }));
 }
 }
 };

 const handleSubmitForm = (e: React.FormEvent) => {
 e.preventDefault();
 if (!formData.jenisSurat) return alert("Pilih Jenis Surat!");
 
 // Auto generate nomor permohonan
 const dateStr = new Date().toISOString().split('T')[0].replace(/-/g, '');
 const rand = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
 const nomorPermohonan = `REQ-${dateStr}-${rand}`;
 
 // Prepare complete requirement documents list
 const finalBerkas = formBerkas.map((b) => {
 if (b.statusUpload === 'Sudah Diunggah' && b.fileUrl) {
 return b;
 }
 // Auto generate standard doc if not manually uploaded by applicant
 let dataUrl = '';
 let fileName = b.fileName || `${b.namaBerkas.replace(/[\s/()]+/g, '_')}.png`;
 if (b.namaBerkas.includes('KTP')) {
 dataUrl = generateKtpDataUrl(
 formData.nama || 'BAMBANG HERMANTO',
 formData.nik || '3601121508850002',
 formData.alamat || 'Jl. Raya Labuan Km. 3',
 formData.rt || '001',
 formData.rw || '002',
 formData.kelurahan || 'Kadomas',
 formData.kecamatan || 'Pandeglang'
 );
 } else if (b.namaBerkas.includes('KK') || b.namaBerkas.includes('Keluarga')) {
 dataUrl = generateKkDataUrl(
 formData.nama || 'BAMBANG HERMANTO',
 formData.nik || '3601121508850002',
 formData.nomorKk || '3601120101150001',
 formData.alamat || 'Jl. Raya Labuan Km. 3',
 formData.rt || '001',
 formData.rw || '002',
 formData.kelurahan || 'Kadomas'
 );
 } else {
 dataUrl = generatePengantarRtDataUrl(
 formData.nama || 'BAMBANG HERMANTO',
 formData.nik || '3601121508850002',
 formData.keperluan || 'Permohonan Surat Keterangan',
 formData.rt || '001',
 formData.rw || '002',
 formData.kelurahan || 'Kadomas'
 );
 }

 return {
 ...b,
 statusUpload: 'Sudah Diunggah' as const,
 fileName,
 fileType: 'image/png',
 fileUrl: dataUrl,
 fileSize: '450 KB',
 statusVerifikasi: 'Menunggu Verifikasi' as const,
 uploadedAt: new Date().toISOString(),
 };
 });

 onAddPelayanan({
 ...formData,
 nomorPermohonan,
 dateRequested: new Date().toISOString(),
 status: 'Menunggu Verifikasi',
 tahapan: 'Operator',
 berkasPersyaratan: finalBerkas,
 createdBy: currentUser?.id || currentUser?.username || 'user-warga',
 });

 setFormData(initialFormState);
 setFormBerkas(initialFormBerkas);
 setActiveTab('daftar');
 alert('Permohonan berhasil disubmit!');
 };

 // DAFTAR PELAYANAN STATE
 const [searchTerm, setSearchTerm] = useState('');
 const [filterStatus, setFilterStatus] = useState('all');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [filterJenisSurat, setFilterJenisSurat] = useState('all');
 const [selectedPelayanan, setSelectedPelayanan] = useState<PelayananItem | null>(null);
 const [deleteConfirmTarget, setDeleteConfirmTarget] = useState<{ type: 'pelayanan' | 'jenisSurat' | 'allJenisSurat', id: string } | null>(null);
 const [selectedPelayananIds, setSelectedPelayananIds] = useState<string[]>([]);

 // Preview Berkas Modal State
 const [previewBerkas, setPreviewBerkas] = useState<BerkasPersyaratanItem | null>(null);
 const [isPreviewModalOpen, setIsPreviewModalOpen] = useState<boolean>(false);

 const handleOpenPreview = (berkas: BerkasPersyaratanItem) => {
 setPreviewBerkas(berkas);
 setIsPreviewModalOpen(true);
 };

 const handleDownloadBerkas = (berkas: BerkasPersyaratanItem) => {
 if (berkas.fileUrl) {
 const link = document.createElement('a');
 link.href = berkas.fileUrl;
 link.download = berkas.fileName || `${berkas.namaBerkas}.png`;
 document.body.appendChild(link);
 link.click();
 document.body.removeChild(link);
 } else {
 alert('Berkas belum diunggah atau URL file tidak tersedia.');
 }
 };

 const handleUpdateBerkasStatus = (
 berkasId: string,
 newStatus: StatusVerifikasiBerkas,
 catatan?: string
 ) => {
 if (!selectedPelayanan) return;
 const currentBerkas = ensureBerkasPersyaratan(selectedPelayanan);
 const updatedBerkas = currentBerkas.map((b) => {
 if (b.id === berkasId) {
 return {
 ...b,
 statusVerifikasi: newStatus,
 catatanVerifikasi: catatan !== undefined ? catatan : b.catatanVerifikasi,
 };
 }
 return b;
 });

 const updatedPelayanan: PelayananItem = {
 ...selectedPelayanan,
 berkasPersyaratan: updatedBerkas,
 };

 setSelectedPelayanan(updatedPelayanan);
 onUpdatePelayanan(updatedPelayanan);
 };

 const handleUploadSingleFile = (
 berkasId: string,
 e: React.ChangeEvent<HTMLInputElement>
 ) => {
 const file = e.target.files?.[0];
 if (!file || !selectedPelayanan) return;

 const reader = new FileReader();
 reader.onload = () => {
 const dataUrl = reader.result as string;
 const currentBerkas = ensureBerkasPersyaratan(selectedPelayanan);
 const updatedBerkas = currentBerkas.map((b) => {
 if (b.id === berkasId) {
 return {
 ...b,
 statusUpload: 'Sudah Diunggah' as const,
 fileName: file.name,
 fileType: file.type || 'image/png',
 fileUrl: dataUrl,
 fileSize: `${(file.size / 1024).toFixed(1)} KB`,
 statusVerifikasi: 'Menunggu Verifikasi' as const,
 uploadedAt: new Date().toISOString(),
 };
 }
 return b;
 });

 const updatedPelayanan: PelayananItem = {
 ...selectedPelayanan,
 berkasPersyaratan: updatedBerkas,
 };

 setSelectedPelayanan(updatedPelayanan);
 onUpdatePelayanan(updatedPelayanan);
 alert(`Berkas "${file.name}" berhasil diunggah!`);
 };
 reader.readAsDataURL(file);
 };

 const filteredPelayanan = safePelayananList.filter(p => {
    const matchSearch = p.nama.toLowerCase().includes(searchTerm.toLowerCase()) || 
      p.nik.includes(searchTerm) || 
      p.nomorPermohonan.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.nomorSurat && p.nomorSurat.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p.kodeKlasifikasi && p.kodeKlasifikasi.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p.tahunSurat && p.tahunSurat.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p.jenisSurat && p.jenisSurat.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchStatus = filterStatus === 'all' || p.status === filterStatus;
    const matchJenisSurat = filterJenisSurat === 'all' || p.jenisSurat === filterJenisSurat;

    let matchDateRange = true;
    if (filterStartDate && filterEndDate) {
      const pDate = new Date(p.tanggal);
      const sDate = new Date(filterStartDate);
      const eDate = new Date(filterEndDate);
      eDate.setHours(23, 59, 59, 999);
      if (!isNaN(pDate.getTime()) && !isNaN(sDate.getTime()) && !isNaN(eDate.getTime())) {
         matchDateRange = pDate >= sDate && pDate <= eDate;
      }
    } else if (filterStartDate) {
      const pDate = new Date(p.tanggal);
      const sDate = new Date(filterStartDate);
      if (!isNaN(pDate.getTime()) && !isNaN(sDate.getTime())) {
         matchDateRange = pDate >= sDate;
      }
    } else if (filterEndDate) {
      const pDate = new Date(p.tanggal);
      const eDate = new Date(filterEndDate);
      eDate.setHours(23, 59, 59, 999);
      if (!isNaN(pDate.getTime()) && !isNaN(eDate.getTime())) {
         matchDateRange = pDate <= eDate;
      }
    }

    return matchSearch && matchStatus && matchJenisSurat && matchDateRange;
  });


 const handleExportExcel = () => {
 const dataToExport = filteredPelayanan.length > 0 ? filteredPelayanan : safePelayananList;
 const formattedData = dataToExport.map((item, idx) => ({
 No: idx + 1,
 'Nomor Permohonan': item.nomorPermohonan,
 'Nomor Surat': item.nomorSurat || '-',
 'Tanggal Pengajuan': new Date(item.dateRequested).toLocaleDateString('id-ID'),
 'NIK Pemohon': item.nik,
 'Nama Pemohon': item.nama,
 'Jenis Surat': item.jenisSurat,
 'Keperluan': item.keperluan,
 'Status': item.status,
 'Tahapan': item.tahapan,
 }));
 exportToExcel(
 formattedData,
 `data_pelayanan_kadomas_${new Date().toISOString().slice(0, 10)}`,
 'Data Pelayanan'
 );
 };

 const handleExportCsv = () => {
 const dataToExport = filteredPelayanan.length > 0 ? filteredPelayanan : safePelayananList;
 const formattedData = dataToExport.map((item, idx) => ({
 No: idx + 1,
 'Nomor Permohonan': item.nomorPermohonan,
 'Nomor Surat': item.nomorSurat || '-',
 'Tanggal Pengajuan': new Date(item.dateRequested).toLocaleDateString('id-ID'),
 'NIK Pemohon': item.nik,
 'Nama Pemohon': item.nama,
 'Jenis Surat': item.jenisSurat,
 'Keperluan': item.keperluan,
 'Status': item.status,
 'Tahapan': item.tahapan,
 }));
 exportData(formattedData, `data_pelayanan_kadomas_${new Date().toISOString().slice(0, 10)}`, 'csv');
 };

 
    const handlePrint = () => {
    const dataToPrint = filteredPelayanan.length > 0 ? filteredPelayanan : safePelayananList;
    const tableHeaders = ['Tanggal', 'No. Permohonan', 'Nama Pemohon', 'Jenis Surat', 'Status'];
    const tableData = dataToPrint.map(item => [
      new Date(item.tanggal).toLocaleDateString('id-ID'),
      item.nomorPermohonan,
      item.nama,
      item.jenisSurat,
      item.status
    ]);
    printLaporan('Pelayanan', tableHeaders, tableData);
  };

 const printSurat = (item: PelayananItem) => {
   const templateObj = jenisSuratList.find(j => j.nama === item.jenisSurat);
   const contentHtml = getContentHtml(item, templateObj, appConfig, templateWordList);
   const printWindow = window.open('', '_blank');
   if (!printWindow) return;

   const htmlContent = `
     <html>
       <head>
         <title>Cetak Surat - ${item.nomorSurat || item.nomorPermohonan}</title>
         <style>
           body { font-family: Arial, sans-serif; font-size: 11pt; line-height: 1.5; padding: 40px; color: #000; }
           .header { text-align: center; border-bottom: 3px double black; padding-bottom: 10px; margin-bottom: 20px; display: flex; align-items: center; justify-content: center; gap: 20px; }
           .logo { width: 70px; height: auto; }
           .header-text { text-align: center; }
           .header-text h1 { margin: 0; font-size: 14pt; font-weight: bold; text-transform: uppercase; line-height: 1.2; }
           .header-text h2 { margin: 0; font-size: 16pt; font-weight: bold; text-transform: uppercase; line-height: 1.2; }
           .header-text p { margin: 5px 0 0 0; font-size: 10pt; font-weight: normal; }
           @media print {
             body { padding: 0; margin: 0; }
           }
         </style>
       </head>
       <body>
         <div class="header">
           <img src="${appConfig.logoUrl}" class="logo" alt="Logo" />
           <div class="header-text">
             <h1>PEMERINTAH KABUPATEN ${item.kabupatenKota.toUpperCase()}</h1>
             <h1>KECAMATAN ${item.kecamatan.toUpperCase()}</h1>
             <h2>KELURAHAN ${item.kelurahan.toUpperCase()}</h2>
             <p>${appConfig.alamatInstansi || 'Jl. Salmin No. 01, email : kelurahankadomas1002@gmail.com -Pandeglang 42218'}</p>
           </div>
         </div>
         <div>
           ${contentHtml}
         </div>
         <script>
           window.onload = function() {
             window.print();
             setTimeout(function() { window.close(); }, 500);
           };
         </script>
       </body>
     </html>
   `;

   printWindow.document.write(htmlContent);
   printWindow.document.close();
 };

 const getTimelineStages = (item: PelayananItem) => {
   const reqDate = new Date(item.dateRequested);
   
   const formatDateTime = (date: Date) => {
     const d = date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
     const t = date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
     return { date: d, time: t };
   };

   const step1 = formatDateTime(reqDate);

   let step2Date = new Date(reqDate.getTime() + 1000 * 60 * 45); // +45 mins
   if (step2Date > new Date()) step2Date = new Date();
   const step2 = formatDateTime(step2Date);

   let step3Date = new Date(step2Date.getTime() + 1000 * 60 * 120); // +2 hours
   if (step3Date > new Date()) step3Date = new Date();
   const step3 = formatDateTime(step3Date);

   let step4Date = new Date(step3Date.getTime() + 1000 * 60 * 180); // +3 hours
   if (step4Date > new Date()) step4Date = new Date();
   const step4 = formatDateTime(step4Date);

   let step5Date = new Date(step4Date.getTime() + 1000 * 60 * 30); // +30 mins
   if (step5Date > new Date()) step5Date = new Date();
   const step5 = formatDateTime(step5Date);

   const stages = [
     {
       name: 'Permohonan dibuat',
       status: 'completed',
       date: step1.date,
       time: step1.time,
       officer: item.nama || 'Pemohon',
       note: 'Permohonan pelayanan surat berhasil dikirim ke sistem.'
     },
     {
       name: 'Verifikasi Berkas',
       status: 'pending',
       date: '-',
       time: '-',
       officer: 'Staf Kelurahan',
       note: ''
     },
     {
       name: 'Diproses Petugas',
       status: 'pending',
       date: '-',
       time: '-',
       officer: 'Kasi Pelayanan',
       note: ''
     },
     {
       name: 'Disetujui Lurah',
       status: 'pending',
       date: '-',
       time: '-',
       officer: 'Lurah Kadomas',
       note: ''
     },
     {
       name: 'Surat Siap Diambil / Diunduh',
       status: 'pending',
       date: '-',
       time: '-',
       officer: 'Sistem TTE',
       note: ''
     }
   ];

   if (item.status === 'Menunggu Verifikasi') {
     stages[1].status = 'active';
     stages[1].note = 'Menunggu berkas diverifikasi oleh Staf Kelurahan.';
   } else if (item.status === 'Sedang Diproses') {
     stages[1].status = 'completed';
     stages[1].date = step2.date;
     stages[1].time = step2.time;
     stages[1].note = 'Berkas persyaratan lengkap dan valid.';
     
     stages[2].status = 'active';
     stages[2].note = 'Sedang penyusunan draf surat resmi.';
   } else if (item.status === 'Menunggu Tanda Tangan') {
     stages[1].status = 'completed';
     stages[1].date = step2.date;
     stages[1].time = step2.time;
     stages[1].note = 'Berkas persyaratan lengkap dan valid.';

     stages[2].status = 'completed';
     stages[2].date = step3.date;
     stages[2].time = step3.time;
     stages[2].note = 'Draf surat disetujui, siap ditandatangani.';

     stages[3].status = 'active';
     stages[3].note = 'Menunggu tanda tangan elektronik Lurah Kadomas.';
   } else if (item.status === 'Selesai') {
     stages[1].status = 'completed';
     stages[1].date = step2.date;
     stages[1].time = step2.time;
     stages[1].note = 'Berkas persyaratan lengkap dan valid.';

     stages[2].status = 'completed';
     stages[2].date = step3.date;
     stages[2].time = step3.time;
     stages[2].note = 'Draf surat disetujui.';

     stages[3].status = 'completed';
     stages[3].date = step4.date;
     stages[3].time = step4.time;
     stages[3].note = 'Disetujui Lurah Kadomas.';

     stages[4].status = 'completed';
     stages[4].date = step5.date;
     stages[4].time = step5.time;
     stages[4].note = item.catatan || 'Surat resmi selesai dicetak dan ditandatangani secara elektronik (TTE).';
   } else if (item.status === 'Ditolak') {
     if (item.tahapan === 'Operator') {
       stages[1].status = 'rejected';
       stages[1].date = step2.date;
       stages[1].time = step2.time;
       stages[1].note = item.catatan || 'Ditolak di tahap verifikasi berkas.';
     } else if (item.tahapan === 'Kasi') {
       stages[1].status = 'completed';
       stages[1].date = step2.date;
       stages[1].time = step2.time;
       
       stages[2].status = 'rejected';
       stages[2].date = step3.date;
       stages[2].time = step3.time;
       stages[2].note = item.catatan || 'Ditolak di tahap pemrosesan petugas.';
     } else {
       stages[1].status = 'completed';
       stages[1].date = step2.date;
       stages[1].time = step2.time;

       stages[2].status = 'completed';
       stages[2].date = step3.date;
       stages[2].time = step3.time;

       stages[3].status = 'rejected';
       stages[3].date = step4.date;
       stages[3].time = step4.time;
       stages[3].note = item.catatan || 'Ditolak oleh Lurah Kadomas.';
     }
   } else if (item.status === 'Dibatalkan') {
     stages[1].status = 'rejected';
     stages[1].note = 'Permohonan dibatalkan oleh pemohon.';
   }

   if (item.petugas) {
     if (item.status === 'Selesai') {
       stages[3].officer = item.petugas;
     } else if (item.status === 'Sedang Diproses' || item.status === 'Menunggu Tanda Tangan') {
       stages[2].officer = item.petugas;
     }
   }

   return stages;
 };

  const handleUpdateStatus = (id: string, newStatus: PelayananStatus, tahapan: string, catatan?: string) => {
 const item = safePelayananList.find(p => p.id === id);
 if (item) {
 const updateObj = { ...item, status: newStatus, tahapan: tahapan as any, catatan };
 if (newStatus === 'Selesai') {
 const js = jenisSuratList.find(j => j.nama === item.jenisSurat);
 if (item.isManualSurat) {
 // Gunakan nomor manual jika dipilih oleh Admin/Petugas
 const kode = item.kodeKlasifikasi || (js?.kodeKlasifikasi || (item.jenisSurat === 'Surat Keterangan Usaha' ? '400.10.5' : '470'));
 const nomor = item.nomorSurat || '02';
 const year = item.tahunSurat || (js?.tahun ? String(js.tahun) : String(new Date().getFullYear()));
 
 if (item.jenisSurat === 'Surat Keterangan Usaha' || js?.kode === 'SKU') {
 updateObj.nomorSurat = `${kode}/${nomor}-1002/${year}`;
 } else {
 updateObj.nomorSurat = `${kode}/${nomor}/${year}`;
 }
 updateObj.kodeKlasifikasi = kode;
 updateObj.tahunSurat = year;
 } else {
 // Generate nomor surat otomatis berdasarkan Master Jenis Surat
 const kodeKlasifikasi = js?.kodeKlasifikasi || item.kodeKlasifikasi || (item.jenisSurat === 'Surat Keterangan Usaha' ? '400.10.5' : '470');
 const currentNum = js?.nomorSurat !== undefined && js?.nomorSurat !== '' ? String(js.nomorSurat) : '02';
 const paddedNum = !isNaN(Number(currentNum)) && Number(currentNum) < 10 ? currentNum.padStart(2, '0') : currentNum;
 const year = js?.tahun ? String(js.tahun) : (item.tahunSurat || String(new Date().getFullYear()));
 const kelurahan = item.kelurahan || appConfig.namaKelurahan || 'Kadomas';
 
 if (item.jenisSurat === 'Surat Keterangan Usaha' || js?.kode === 'SKU') {
 updateObj.nomorSurat = `${kodeKlasifikasi}/${paddedNum}-1002/${year}`;
 } else {
 let format = appConfig.formatNomorSurat || '{KLASIFIKASI}/{NOMOR}/{TAHUN}';
 if (format === '470/{NOMOR}/{KODE}/{TAHUN}' || format === '{NOMOR}/{KLASIFIKASI}/Kel.{KELURAHAN}/{TAHUN}') {
 format = '{KLASIFIKASI}/{NOMOR}/{TAHUN}';
 }

 format = format
 .replace('{KLASIFIKASI}', kodeKlasifikasi)
 .replace('{NOMOR}', paddedNum)
 .replace('{KELURAHAN}', kelurahan)
 .replace('{TAHUN}', year)
 .replace('{KODE}', js?.kode || 'KET');
 updateObj.nomorSurat = format;
 }
 
 updateObj.kodeKlasifikasi = kodeKlasifikasi;
 updateObj.tahunSurat = year;

 // Auto Increment Nomor Surat jika diaktifkan pada Master Jenis Surat
 if (js && js.autoIncrementNomor !== false) {
 const numVal = typeof js.nomorSurat === 'number' ? js.nomorSurat : parseInt(String(js.nomorSurat || '1'), 10);
 if (!isNaN(numVal)) {
 onUpdateJenisSurat({
 ...js,
 nomorSurat: numVal + 1
 });
 }
 }
 }
 }
 onUpdatePelayanan(updateObj);
 }
 setSelectedPelayanan(null);
 };

 // MASTER JENIS SURAT STATE & FILTERING
 const [showJenisSuratForm, setShowJenisSuratForm] = useState(false);
 const [editingJenisSurat, setEditingJenisSurat] = useState<JenisSuratItem | null>(null);
 const [jenisSuratForm, setJenisSuratForm] = useState({
 kode: '',
 nama: '',
 kodeKlasifikasi: '470',
 nomorSurat: '1',
 tahun: new Date().getFullYear().toString(),
 autoIncrementNomor: true,
 aktif: true
 });

 const [searchMaster, setSearchMaster] = useState('');
 const [filterStatusMaster, setFilterStatusMaster] = useState<'all' | 'aktif' | 'nonaktif'>('all');
 const [sortMasterField, setSortMasterField] = useState<'nama' | 'kode' | 'kodeKlasifikasi' | 'nomorSurat' | 'tahun'>('nama');
 const [sortMasterOrder, setSortMasterOrder] = useState<'asc' | 'desc'>('asc');

 const filteredSortedJenisSurat = useMemo(() => {
 return jenisSuratList
 .filter(js => {
 const query = searchMaster.toLowerCase();
 const matchQuery =
 js.nama.toLowerCase().includes(query) ||
 js.kode.toLowerCase().includes(query) ||
 (js.kodeKlasifikasi && js.kodeKlasifikasi.toLowerCase().includes(query)) ||
 (js.nomorSurat !== undefined && String(js.nomorSurat).toLowerCase().includes(query)) ||
 (js.tahun && String(js.tahun).includes(query));

 const matchStatus =
 filterStatusMaster === 'all'
 ? true
 : filterStatusMaster === 'aktif'
 ? js.aktif
 : !js.aktif;

 return matchQuery && matchStatus;
 })
 .sort((a, b) => {
 let aVal: any = a[sortMasterField] ?? '';
 let bVal: any = b[sortMasterField] ?? '';

 if (sortMasterField === 'nomorSurat' || sortMasterField === 'tahun') {
 aVal = Number(aVal) || 0;
 bVal = Number(bVal) || 0;
 } else {
 aVal = String(aVal).toLowerCase();
 bVal = String(bVal).toLowerCase();
 }

 if (aVal < bVal) return sortMasterOrder === 'asc' ? -1 : 1;
 if (aVal > bVal) return sortMasterOrder === 'asc' ? 1 : -1;
 return 0;
 });
 }, [jenisSuratList, searchMaster, filterStatusMaster, sortMasterField, sortMasterOrder]);

 const toggleMasterSort = (field: 'nama' | 'kode' | 'kodeKlasifikasi' | 'nomorSurat' | 'tahun') => {
 if (sortMasterField === field) {
 setSortMasterOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
 } else {
 setSortMasterField(field);
 setSortMasterOrder('asc');
 }
 };

 const handleSaveJenisSurat = (e: React.FormEvent) => {
 e.preventDefault();

 const kode = jenisSuratForm.kode.trim();
 const nama = jenisSuratForm.nama.trim();
 const kodeKlasifikasi = jenisSuratForm.kodeKlasifikasi.trim();
 const nomorSuratStr = jenisSuratForm.nomorSurat.toString().trim();
 const tahunStr = jenisSuratForm.tahun.toString().trim();
 const tahunNum = parseInt(tahunStr, 10);

 // Requirement 5 Validations
 if (!kode) return alert("Kode Surat wajib diisi!");
 if (!nama) return alert("Nama Jenis Surat wajib diisi!");
 if (!kodeKlasifikasi) return alert("Kode Klasifikasi wajib diisi!");
 if (!nomorSuratStr) return alert("Nomor Surat tidak boleh kosong!");
 if (isNaN(tahunNum) || tahunStr.length !== 4) {
 return alert("Tahun harus terdiri dari 4 digit (contoh: 2026)!");
 }

 // Duplication check: combination of (nama / kode, kodeKlasifikasi, tahun)
 const duplicate = jenisSuratList.find(js => {
 if (editingJenisSurat && js.id === editingJenisSurat.id) return false;
 const sameNamaOrKode =
 js.nama.toLowerCase() === nama.toLowerCase() ||
 js.kode.toLowerCase() === kode.toLowerCase();
 const sameKlasifikasi =
 (js.kodeKlasifikasi || '').toLowerCase() === kodeKlasifikasi.toLowerCase();
 const sameTahun = (js.tahun || new Date().getFullYear()) === tahunNum;

 return sameNamaOrKode && sameKlasifikasi && sameTahun;
 });

 if (duplicate) {
 return alert(
 `Kombinasi data sudah ada! Tidak boleh ada data Master Jenis Surat dengan (Jenis Surat / Kode Surat: "${nama}/${kode}", Kode Klasifikasi: "${kodeKlasifikasi}", Tahun: ${tahunNum}) yang sama.`
 );
 }

 const payload = {
 kode,
 nama,
 kodeKlasifikasi,
 nomorSurat: isNaN(Number(nomorSuratStr)) ? nomorSuratStr : Number(nomorSuratStr),
 tahun: tahunNum,
 autoIncrementNomor: jenisSuratForm.autoIncrementNomor,
 aktif: jenisSuratForm.aktif,
 };

 if (editingJenisSurat) {
 onUpdateJenisSurat({ ...editingJenisSurat, ...payload });
 } else {
 onAddJenisSurat(payload);
 }

 setShowJenisSuratForm(false);
 setEditingJenisSurat(null);
 setJenisSuratForm({
 kode: '',
 nama: '',
 kodeKlasifikasi: '470',
 nomorSurat: '1',
 tahun: new Date().getFullYear().toString(),
 autoIncrementNomor: true,
 aktif: true
 });
 };

 const handleEditJenisSurat = (item: JenisSuratItem) => {
 setEditingJenisSurat(item);
 setJenisSuratForm({
 kode: item.kode || '',
 nama: item.nama || '',
 kodeKlasifikasi: item.kodeKlasifikasi || '470',
 nomorSurat: item.nomorSurat !== undefined && item.nomorSurat !== '' ? String(item.nomorSurat) : '1',
 tahun: (item.tahun || new Date().getFullYear()).toString(),
 autoIncrementNomor: item.autoIncrementNomor !== false,
 aktif: item.aktif,
 });
 setShowJenisSuratForm(true);
 };


 
 

const downloadPDF = async (item: PelayananItem) => {
 const templateObj = jenisSuratList.find(j => j.nama === item.jenisSurat);
 const contentHtml = getContentHtml(item, templateObj, appConfig, templateWordList);

 const html = `
 <div id="pdf-container" style="font-family: Arial, Helvetica, 'Liberation Sans', sans-serif; font-size: 11pt; color: #000000; line-height: 1.35; padding: 28px 40px; width: 794px; background-color: white; position: absolute; left: -9999px; top: 0; box-sizing: border-box;">
 <div class="header" style="text-align: center; border-bottom: 3px double black; padding-bottom: 8px; margin-bottom: 14px; display: flex; align-items: center; justify-content: center; gap: 16px;">
 <img src="${appConfig.logoUrl}" class="logo" alt="Logo" style="width: 70px; height: auto;" />
 <div class="header-text">
 <h1 style="margin: 0; font-size: 13pt; font-weight: bold; text-transform: uppercase; line-height: 1.2;">PEMERINTAH KABUPATEN ${item.kabupatenKota.toUpperCase()}</h1>
 <h1 style="margin: 0; font-size: 13pt; font-weight: bold; text-transform: uppercase; line-height: 1.2;">KECAMATAN ${item.kecamatan.toUpperCase()}</h1>
 <h2 style="margin: 0; font-size: 15pt; font-weight: bold; text-transform: uppercase; line-height: 1.2;">KELURAHAN ${item.kelurahan.toUpperCase()}</h2>
 <p style="margin: 0; font-size: 9.5pt; margin-top: 2px; font-weight: normal;">${appConfig.alamatInstansi || 'Jl. Salmin No. 01, email : kelurahankadomas1002@gmail.com -Pandeglang 42218'}</p>
 </div>
 </div>
 
 ${contentHtml}
 </div>
 `;

 const wrapper = document.createElement('div');
 wrapper.innerHTML = html;
 document.body.appendChild(wrapper);

 try {
 const element = document.getElementById('pdf-container');
 if (!element) return;
 const scale = 2;
      const imgData = await domtoimage.toPng(element, {
        width: element.scrollWidth * scale,
        height: element.scrollHeight * scale,
        style: {
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          backgroundColor: '#ffffff'
        }
      });
      
      const widthCanvas = element.scrollWidth * scale;
      const heightCanvas = element.scrollHeight * scale;
 const pdf = new jsPDF('p', 'mm', 'a4');
 const pageWidth = pdf.internal.pageSize.getWidth();
 const pageHeight = pdf.internal.pageSize.getHeight();
 
 let imgWidth = pageWidth;
 let imgHeight = (heightCanvas * pageWidth) / widthCanvas;
 if (imgHeight > pageHeight) {
 imgHeight = pageHeight;
 imgWidth = (widthCanvas * pageHeight) / heightCanvas;
 }
 const xPos = (pageWidth - imgWidth) / 2;
 
 pdf.addImage(imgData, 'PNG', xPos, 0, imgWidth, imgHeight);
 pdf.save(`Surat_${item.nomorSurat || item.nomorPermohonan}.pdf`);
 } catch (e) {
 console.error("Error generating PDF:", e);
 alert("Gagal membuat PDF. Silakan coba lagi.");
 } finally {
 document.body.removeChild(wrapper);
 }
 };

 
 const toggleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
 if (e.target.checked) {
 // Only select those that are visible (filtered)
 setSelectedPelayananIds(filteredPelayanan.map(p => p.id));
 } else {
 setSelectedPelayananIds([]);
 }
 };

 const toggleSelect = (id: string) => {
 if (selectedPelayananIds.includes(id)) {
 setSelectedPelayananIds(prev => prev.filter(i => i !== id));
 } else {
 setSelectedPelayananIds(prev => [...prev, id]);
 }
 };

 

 return (
 <div className="space-y-6 animate-fade-in pb-12">
 {/* Header & Tabs */}
 <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
 <div>
 <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-primary">Pelayanan Surat Kelurahan</h2>
              
            </div>
 <p className="text-sm text-muted-foreground mt-1">Kelola permohonan, proses persetujuan, dan arsip pelayanan surat.</p>
 </div>
 <div className="flex bg-muted/50 p-1.5 rounded-2xl flex-wrap gap-1.5 inline-flex w-full overflow-x-auto">
 {!isMasyarakat && (
  <button onClick={() => setActiveTab('dashboard')} className={`px-4 py-2.5 text-xs md:text-sm font-bold rounded-xl transition-all whitespace-nowrap ${activeTab === "dashboard" ? "bg-card text-primary shadow-sm soft-shadow" : "text-muted-foreground hover:bg-card/40 hover:text-foreground"}`}>Dashboard</button>
  )}
 <button onClick={() => setActiveTab('form')} className={`px-4 py-2.5 text-xs md:text-sm font-bold rounded-xl transition-all whitespace-nowrap ${activeTab === "form" ? "bg-card text-primary shadow-sm soft-shadow" : "text-muted-foreground hover:bg-card/40 hover:text-foreground"}`}>Buat Permohonan</button>
 <button onClick={() => setActiveTab('daftar')} className={`px-4 py-2.5 text-xs md:text-sm font-bold rounded-xl transition-all whitespace-nowrap ${activeTab === "daftar" ? "bg-card text-primary shadow-sm soft-shadow" : "text-muted-foreground hover:bg-card/40 hover:text-foreground"}`}>
  {isMasyarakat ? 'Riwayat Permohonan Saya' : 'Riwayat & Persetujuan'}
  </button>
 {!isMasyarakat && (
 <button onClick={() => setActiveTab('master_template')} className={`px-4 py-2.5 text-xs md:text-sm font-bold rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap ${activeTab === "master_template" ? "bg-card text-primary shadow-sm soft-shadow" : "text-muted-foreground hover:bg-card/40 hover:text-foreground"}`}>
 <span>Template Surat (.docx)</span>
 </button>
 )}
 {(currentUser?.role === 'Admin Kelurahan' || currentUser?.role === 'Administrator') && (
 <button onClick={() => setActiveTab('master')} className={`px-4 py-2.5 text-xs md:text-sm font-bold rounded-xl transition-all whitespace-nowrap ${activeTab === "master" ? "bg-card text-primary shadow-sm soft-shadow" : "text-muted-foreground hover:bg-card/40 hover:text-foreground"}`}>Master Jenis Surat</button>
 )}
 </div>
 </div>

 {/* DASHBOARD TAB */}
 {activeTab === 'dashboard' && (
 <div className="space-y-6">
 <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
  <div className="soft-card p-4 relative overflow-hidden group">
    <div className="absolute top-0 right-0 w-20 h-20 bg-primary/5 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
    <div className="flex justify-between items-start relative z-10">
      <div>
        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Total Surat</p>
        <h3 className="text-2xl font-black text-foreground mt-1">{totalPermohonan}</h3>
      </div>
      <div className="w-10 h-10 rounded-xl bg-accent text-accent-foreground text-primary flex items-center justify-center soft-shadow">
        <span className="material-symbols-outlined text-[20px]">drafts</span>
      </div>
    </div>
  </div>
  
  <div className="soft-card p-4 relative overflow-hidden group">
    <div className="absolute top-0 right-0 w-20 h-20 bg-blue-500/5 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
    <div className="flex justify-between items-start relative z-10">
      <div>
        <p className="text-xs font-bold text-blue-500 uppercase tracking-wider">Diproses</p>
        <h3 className="text-2xl font-black text-blue-600 mt-1">{suratDiproses}</h3>
      </div>
      <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center soft-shadow">
        <span className="material-symbols-outlined text-[20px]">hourglass_top</span>
      </div>
    </div>
  </div>
  
  <div className="soft-card p-4 relative overflow-hidden group">
    <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/5 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
    <div className="flex justify-between items-start relative z-10">
      <div>
        <p className="text-xs font-bold text-emerald-500 uppercase tracking-wider">Disetujui</p>
        <h3 className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{suratSelesai}</h3>
      </div>
      <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center soft-shadow">
        <span className="material-symbols-outlined text-[20px]">check_circle</span>
      </div>
    </div>
  </div>
  
  <div className="soft-card p-4 relative overflow-hidden group">
    <div className="absolute top-0 right-0 w-20 h-20 bg-red-500/5 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
    <div className="flex justify-between items-start relative z-10">
      <div>
        <p className="text-xs font-bold text-red-500 uppercase tracking-wider">Ditolak</p>
        <h3 className="text-2xl font-black text-red-600 dark:text-red-400 mt-1">{suratDitolak}</h3>
      </div>
      <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center soft-shadow">
        <span className="material-symbols-outlined text-[20px]">cancel</span>
      </div>
    </div>
  </div>

  <div className="soft-card p-4 relative overflow-hidden group">
    <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/5 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
    <div className="flex justify-between items-start relative z-10">
      <div>
        <p className="text-xs font-bold text-purple-500 uppercase tracking-wider">Hari Ini</p>
        <h3 className="text-2xl font-black text-purple-600 dark:text-purple-400 mt-1">{permohonanHariIni}</h3>
      </div>
      <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center soft-shadow">
        <span className="material-symbols-outlined text-[20px]">today</span>
      </div>
    </div>
  </div>
</div>
 
 <div className="soft-card p-6 h-80">
 <h3 className="text-lg font-bold text-gray-800 mb-6">Grafik Pelayanan Surat Bulanan</h3>
 <ResponsiveContainer width="100%" height="100%">
 <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 20 }}>
 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
 <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dy={10} />
 <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
 <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
 <Bar dataKey="total" fill="#00236f" radius={[4, 4, 0, 0]} barSize={32} />
 </BarChart>
 </ResponsiveContainer>
 </div>
 </div>
 )}

 {/* FORM TAB */}
 {activeTab === 'form' && (
 <div className="soft-card p-6 lg:p-8">
 <div className="mb-6 border-b border-border/50 pb-4">
 <h3 className="text-xl font-bold text-gray-800 ">Formulir Pengajuan Surat</h3>
 <p className="text-sm text-muted-foreground">Isi data pemohon dengan lengkap. Ketik NIK untuk auto-fill dari data penduduk.</p>
 </div>
 <form onSubmit={handleSubmitForm} className="space-y-6">
 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
 <div>
 <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">NIK</label>
 <input type="text" maxLength={16} required value={formData.nik} onChange={handleNikChange} className="soft-input w-full" placeholder="Masukkan 16 digit NIK" />
 </div>
 <div>
 <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Nomor KK</label>
 <input type="text" maxLength={16} required value={formData.nomorKk} onChange={(e) => setFormData({...formData, nomorKk: e.target.value})} className="soft-input w-full" placeholder="Nomor Kartu Keluarga" />
 </div>
 <div>
 <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Nama Lengkap</label>
 <input type="text" required value={formData.nama} onChange={(e) => setFormData({...formData, nama: e.target.value})} className="soft-input w-full" placeholder="Nama sesuai KTP" />
 </div>
 <div className="grid grid-cols-2 gap-4">
 <div>
 <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Tempat Lahir</label>
 <input type="text" required value={formData.tempatLahir} onChange={(e) => setFormData({...formData, tempatLahir: e.target.value})} className="soft-input w-full" />
 </div>
 <div>
 <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Tgl Lahir</label>
 <input type="date" required value={formData.tanggalLahir} onChange={(e) => setFormData({...formData, tanggalLahir: e.target.value})} className="soft-input w-full" />
 </div>
 </div>
 <div className="grid grid-cols-2 gap-4">
 <div>
 <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Jenis Kelamin</label>
 <select required value={formData.jenisKelamin} onChange={(e) => setFormData({...formData, jenisKelamin: e.target.value})} className="soft-input w-full">
 <option value="">-- Pilih --</option>
 <option value="Laki-laki">Laki-laki</option>
 <option value="Perempuan">Perempuan</option>
 </select>
 </div>
 <div>
 <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Agama</label>
 <select required value={formData.agama} onChange={(e) => setFormData({...formData, agama: e.target.value})} className="soft-input w-full">
 <option value="">-- Pilih --</option>
 <option value="Islam">Islam</option>
 <option value="Kristen">Kristen</option>
 <option value="Katolik">Katolik</option>
 <option value="Hindu">Hindu</option>
 <option value="Buddha">Buddha</option>
 <option value="Konghucu">Konghucu</option>
 </select>
 </div>
 </div>
 
 <div>
 <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Alamat Domisili</label>
 <textarea required rows={2} value={formData.alamat} onChange={(e) => setFormData({...formData, alamat: e.target.value})} className="soft-input w-full" placeholder="Nama Jalan / Gang" />
 </div>
 <div className="grid grid-cols-2 gap-4">
 <div>
 <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">RT</label>
 <input type="text" required value={formData.rt} onChange={(e) => setFormData({...formData, rt: e.target.value})} className="soft-input w-full" placeholder="001" />
 </div>
 <div>
 <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">RW</label>
 <input type="text" required value={formData.rw} onChange={(e) => setFormData({...formData, rw: e.target.value})} className="soft-input w-full" placeholder="001" />
 </div>
 </div>
 
 <div className="grid grid-cols-2 gap-4">
 <div>
 <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">No. HP (WhatsApp)</label>
 <input type="text" required value={formData.nomorHp} onChange={(e) => setFormData({...formData, nomorHp: e.target.value})} className="soft-input w-full" />
 </div>
 <div>
 <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Email</label>
 <input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="soft-input w-full" />
 </div>
 </div>
 </div>
 
 <div className="pt-6 border-t border-border/50 ">
 <h4 className="text-sm font-bold text-gray-800 mb-4">Detail Pengajuan Surat</h4>
 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
 <div>
 <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Jenis Surat</label>
 <select required value={formData.jenisSurat} onChange={(e) => setFormData({...formData, jenisSurat: e.target.value})} className="soft-input w-full">
 <option value="">-- Pilih Jenis Surat --</option>
 {jenisSuratList.filter(j => j.aktif).map(j => (
 <option key={j.id} value={j.nama}>{j.nama}</option>
 ))}
 </select>
 </div>
 <div className="md:col-span-2">
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
 <div>
 <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wide">
 Upload Persyaratan (KTP, KK, Surat Pengantar RT/RW, DLL) *
 </label>
 <p className="text-xs text-muted-foreground mt-0.5">
 Pilih file dari HP/Komputer (JPG, PNG, PDF) atau gunakan contoh dokumen resmi otomatis jika belum ada file local.
 </p>
 </div>
 <div className="flex items-center gap-2">
 <span className="text-xs font-semibold px-2.5 py-1 bg-blue-50 text-blue-700 rounded-full border border-blue-200 ">
 {formBerkas.filter(b => b.statusUpload === 'Sudah Diunggah').length} / {formBerkas.length} Dokumen Siap
 </span>
 </div>
 </div>

 <div className="space-y-3">
 {formBerkas.map((b) => {
 const isUploaded = b.statusUpload === 'Sudah Diunggah';

 return (
 <div key={b.id} className="p-4 bg-muted/30 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-3">
 <div className="flex items-center gap-3 min-w-0">
 <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 font-bold ${
 isUploaded ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-gray-200 text-gray-600 '
 }`}>
 <span className="material-symbols-outlined text-[20px]">
 {isUploaded ? 'check_circle' : 'upload_file'}
 </span>
 </div>
 <div className="min-w-0">
 <div className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
 {b.namaBerkas}
 {isUploaded && (
 <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">
 Terunggah
 </span>
 )}
 </div>
 <div className="text-[11px] text-muted-foreground truncate mt-0.5">
 {isUploaded ? `${b.fileName || 'Document.png'} • ${b.fileSize || '350 KB'}` : 'Format yang didukung: JPG, PNG, PDF (Maks 5MB)'}
 </div>
 </div>
 </div>

 <div className="flex items-center gap-2 shrink-0 flex-wrap">
 {isUploaded ? (
 <>
 <button
 type="button"
 onClick={() => handleOpenPreview(b)}
 className="px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
 >
 <span className="material-symbols-outlined text-[16px]">visibility</span>
 Lihat
 </button>
 <button
 type="button"
 onClick={() => handleFormRemoveFile(b.id)}
 className="px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/40 dark:text-red-300 border border-red-200 dark:border-red-800 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
 >
 <span className="material-symbols-outlined text-[16px]">delete</span>
 Hapus
 </button>
 </>
 ) : (
 <>
 <label className="px-3 py-1.5 soft-button rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors shadow-2xs">
 <span className="material-symbols-outlined text-[16px]">upload</span>
 Unggah File
 <input
 type="file"
 accept=".jpg,.jpeg,.png,.pdf,.webp"
 className="hidden"
 onChange={(e) => handleFormFileUpload(b.id, e)}
 />
 </label>
 <button
 type="button"
 onClick={() => handleFormGenerateSampleDoc(b.id, b.namaBerkas)}
 className="px-2.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-muted-foreground border border-input rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
 title="Gunakan sampel dokumen e-KTP / KK / Surat Pengantar resmi secara otomatis"
 >
 <span className="material-symbols-outlined text-[16px] text-amber-500">auto_awesome</span>
 Contoh Otomatis
 </button>
 </>
 )}
 </div>
 </div>
 );
 })}

 {/* Add extra requirement button */}
 <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
 <label className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:underline cursor-pointer">
 <span className="material-symbols-outlined text-[18px]">add_circle</span>
 Tambah Berkas Persyaratan Lainnya
 <input
 type="file"
 accept=".jpg,.jpeg,.png,.pdf,.webp"
 className="hidden"
 onChange={handleAddExtraFormBerkas}
 />
 </label>
 <p className="text-[11px] text-muted-foreground italic">
 *Berkas yang belum diunggah secara manual akan secara otomatis disiapkan oleh sistem.
 </p>
 </div>
 </div>
 </div>
 <div className="md:col-span-2 mt-4 p-4 border rounded-xl bg-blue-50 ">
 <label className="block text-sm font-bold text-foreground mb-2">Sistem Penomoran Surat</label>
 
 {(currentUser?.role === 'Administrator' || currentUser?.role === 'Admin Kelurahan') ? (
 <>
 <div className="flex gap-4 mb-4">
 <label className="flex items-center gap-2 cursor-pointer">
 <input type="radio" name="isManualSurat" checked={!formData.isManualSurat} onChange={() => setFormData({...formData, isManualSurat: false})} className="w-4 h-4 text-blue-600" />
 <span className="text-sm font-semibold">Nomor Otomatis</span>
 </label>
 <label className="flex items-center gap-2 cursor-pointer">
 <input type="radio" name="isManualSurat" checked={formData.isManualSurat} onChange={() => setFormData({...formData, isManualSurat: true})} className="w-4 h-4 text-blue-600" />
 <span className="text-sm font-semibold">Nomor Manual</span>
 </label>
 </div>
 
 {formData.isManualSurat && (
 <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mt-4">
 <div>
 <label className="block text-xs font-semibold uppercase mb-1 text-gray-600">Kode Klasifikasi *</label>
 <input type="text" required={formData.isManualSurat} placeholder="470" value={formData.kodeKlasifikasi} onChange={e => setFormData({...formData, kodeKlasifikasi: e.target.value})} className="soft-input w-full" />
 </div>
 <div>
 <label className="block text-xs font-semibold uppercase mb-1 text-gray-600">Nomor Surat *</label>
 <input type="text" required={formData.isManualSurat} placeholder="015" value={formData.nomorSurat} onChange={e => setFormData({...formData, nomorSurat: e.target.value})} className="soft-input w-full" />
 </div>
 <div>
 <label className="block text-xs font-semibold uppercase mb-1 text-gray-600">Bulan (Romawi) / Tahun</label>
 <input type="text" required={formData.isManualSurat} placeholder="VII/2026" value={formData.tahunSurat} onChange={e => setFormData({...formData, tahunSurat: e.target.value})} className="soft-input w-full" />
 </div>
 <div>
 <label className="block text-xs font-semibold uppercase mb-1 text-gray-600">Tanggal Surat *</label>
 <input type="date" required={formData.isManualSurat} value={formData.tanggalSurat} onChange={e => setFormData({...formData, tanggalSurat: e.target.value})} className="soft-input w-full" />
 </div>
 </div>
 )}
 </>
 ) : (
 <div className="text-sm text-muted-foreground">
 Penomoran akan dibuat secara otomatis setelah disetujui.
 </div>
 )}
 </div>

 <div className="md:col-span-2">
 <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Keperluan</label>
 <textarea required rows={3} value={formData.keperluan} onChange={(e) => setFormData({...formData, keperluan: e.target.value})} className="soft-input w-full" placeholder="Jelaskan keperluan pengajuan surat..." />
 </div>
 </div>
 </div>
 
 <div className="flex justify-end pt-4">
 <button type="submit" className="px-6 py-2.5 bg-primary text-primary-foreground text-white rounded-xl font-bold text-sm shadow-md hover:bg-blue-800 transition-colors">Submit Permohonan</button>
 </div>
 </form>
 </div>
 )}

 {/* DAFTAR PELAYANAN TAB */}
 {activeTab === 'daftar' && (
 <div className="soft-card flex flex-col h-[calc(100vh-200px)]">
 <div className="p-5 border-b border-border/50 flex flex-col sm:flex-row gap-4 justify-between items-center bg-background text-foreground/50 /50 rounded-t-2xl">
 <div className="relative w-full sm:w-72">
 <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-[20px]">search</span>
 <input
 type="text"
 placeholder="Cari NIK, Nama, atau No Surat..."
 value={searchTerm}
 onChange={(e) => setSearchTerm(e.target.value)}
 className="w-full pl-10 pr-4 py-2 bg-card border border-border rounded-xl text-sm focus:outline-none focus:border-primary transition-colors"
 />
 </div>
 <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <span className="material-symbols-outlined text-gray-400 text-sm">filter_list</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-card border border-border px-3 py-2 rounded-xl text-sm font-medium focus:outline-none"
            >
              <option value="all">Semua Status</option>
              <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
              <option value="Sedang Diproses">Sedang Diproses</option>
              <option value="Menunggu Tanda Tangan">Menunggu Tanda Tangan</option>
              <option value="Selesai">Selesai</option>
              <option value="Ditolak">Ditolak</option>
            </select>
            
            <select
              value={filterJenisSurat}
              onChange={(e) => setFilterJenisSurat(e.target.value)}
              className="bg-card border border-border px-3 py-2 rounded-xl text-sm font-medium focus:outline-none max-w-[150px] truncate"
            >
              <option value="all">Semua Jenis Surat</option>
              {jenisSuratList.filter(j => j.aktif).map(j => (
                <option key={j.id} value={j.nama}>{j.nama}</option>
              ))}
            </select>
            
            <div className="flex items-center gap-1 bg-card border border-border rounded-xl px-2 focus-within:border-primary transition-colors">
              <input
                type="date"
                value={filterStartDate}
                onChange={(e) => setFilterStartDate(e.target.value)}
                className="bg-transparent py-[7px] text-sm focus:outline-none text-foreground"
                title="Tanggal Mulai"
              />
              <span className="text-muted-foreground text-xs">-</span>
              <input
                type="date"
                value={filterEndDate}
                onChange={(e) => setFilterEndDate(e.target.value)}
                className="bg-transparent py-[7px] text-sm focus:outline-none text-foreground"
                title="Tanggal Akhir"
              />
            </div>
 
   {!isMasyarakat && (
  <button
    onClick={handlePrint}
    className="hidden sm:flex items-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
    title="Cetak Laporan"
  >
    <span className="material-symbols-outlined text-[18px]">print</span>
    Cetak
  </button>
  )}
  
  {!isMasyarakat && (
  <button
    onClick={handleExportExcel}
  className="hidden sm:flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
  title="Ekspor ke Excel"
  >
  <span className="material-symbols-outlined text-[18px]">file_download</span>
  Excel
  </button>
  )}
 
   {!isMasyarakat && (
  <button
  onClick={handleExportCsv}
  className="hidden sm:flex items-center gap-1.5 px-3 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
  title="Ekspor ke CSV"
  >
  <span className="material-symbols-outlined text-[18px]">csv</span>
  CSV
  </button>
  )}
 </div>
 </div>
 <div className="flex-1 overflow-auto">
 <table className="w-full text-sm text-left whitespace-nowrap">
 <thead className="bg-muted/50 text-muted-foreground border-b border-border sticky top-0 z-10">
 <tr>
 
   {!isMasyarakat && (
  <th className="p-4 font-bold text-xs uppercase tracking-wider w-10">
  <input 
  type="checkbox" 
  className="w-4 h-4 rounded border-border accent-[#00236f]"
  onChange={toggleSelectAll}
  checked={filteredPelayanan.length > 0 && selectedPelayananIds.length === filteredPelayanan.length}
  />
  </th>
  )}
 <th className="p-4 font-bold text-xs uppercase tracking-wider">Tgl / No Permohonan</th>

 <th className="p-4 font-bold text-xs uppercase tracking-wider">Pemohon</th>
 <th className="p-4 font-bold text-xs uppercase tracking-wider">Jenis Surat</th>
 <th className="p-4 font-bold text-xs uppercase tracking-wider">Status</th>
 <th className="p-4 font-bold text-xs uppercase tracking-wider text-right">Aksi</th>
 </tr>
 </thead>
 <tbody className="divide-y divide-border/50">
 
{isLoading ? (
  [1, 2, 3, 4, 5].map((i) => (
    <tr key={i} className="animate-pulse border-b border-border/50">
      {!isMasyarakat && <td className="p-4"><div className="w-4 h-4 bg-gray-200 dark:bg-gray-700 rounded"></div></td>}
      <td className="p-4"><div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div><div className="h-3 w-32 bg-gray-200 dark:bg-gray-700 rounded"></div></td>
      <td className="p-4"><div className="h-4 w-32 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div><div className="h-3 w-24 bg-gray-200 dark:bg-gray-700 rounded"></div></td>
      <td className="p-4"><div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded"></div></td>
      <td className="p-4"><div className="h-6 w-20 bg-gray-200 dark:bg-gray-700 rounded-full"></div></td>
      <td className="p-4 text-right"><div className="h-8 w-8 bg-gray-200 dark:bg-gray-700 rounded-xl inline-block"></div></td>
    </tr>
  ))
) : filteredPelayanan.length > 0 ? filteredPelayanan.map(item => (
 <tr key={item.id} className="hover:bg-muted/30 transition-colors group">
 
   {!isMasyarakat && (
  <td className="p-4" onClick={(e) => e.stopPropagation()}>
  <input 
  type="checkbox" 
  className="w-4 h-4 rounded border-border accent-[#00236f]"
  checked={selectedPelayananIds.includes(item.id)}
  onChange={() => toggleSelect(item.id)}
  />
  </td>
  )}
 <td className="p-4">
 <p className="font-semibold text-foreground">{new Date(item.dateRequested).toLocaleDateString('id-ID')}</p>

 <p className="text-xs font-mono text-muted-foreground">{item.nomorPermohonan}</p>
 {item.nomorSurat && <p className="text-xs font-mono font-bold text-blue-600 mt-1" title="Nomor Surat Resmi">{item.nomorSurat}</p>}
 </td>
 <td className="p-4">
 <p className="font-bold text-foreground">{item.nama}</p>
 <p className="text-xs font-mono text-muted-foreground">NIK: {item.nik}</p>
 </td>
 <td className="p-4 font-medium text-muted-foreground">
 {item.jenisSurat}
 </td>
 <td className="p-4">
   {(() => {
     let badgeStyle = "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300";
     let dotColor = "⚫";
     
     switch (item.status) {
       case 'Menunggu Verifikasi':
         badgeStyle = "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-200 dark:border-amber-900/50";
         dotColor = "🟡";
         break;
       case 'Sedang Diproses':
       case 'Diproses':
         badgeStyle = "bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-400 border border-blue-200 dark:border-blue-900/50";
         dotColor = "🔵";
         break;
       case 'Menunggu Tanda Tangan':
         badgeStyle = "bg-purple-100 text-purple-800 dark:bg-purple-950/40 dark:text-purple-400 border border-purple-200 dark:border-purple-900/50";
         dotColor = "🟣";
         break;
       case 'Selesai':
         badgeStyle = "bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-400 border border-green-200 dark:border-green-900/50";
         dotColor = "🟢";
         break;
       case 'Ditolak':
         badgeStyle = "bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-400 border border-red-200 dark:border-red-900/50";
         dotColor = "🔴";
         break;
       case 'Dibatalkan':
         badgeStyle = "bg-slate-100 text-slate-800 dark:bg-slate-950/40 dark:text-slate-400 border border-slate-200 dark:border-slate-900/50";
         dotColor = "⚫";
         break;
     }
     
     return (
       <div className="flex flex-col gap-1">
         <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider w-fit ${badgeStyle}`}>
           <span>{dotColor}</span>
           <span>{item.status}</span>
         </span>
         <p className="text-[10px] text-muted-foreground ml-1">Tahap: {item.tahapan}</p>
       </div>
     );
   })()}
 </td>
 <td className="p-4 text-right">
   <div className="flex items-center justify-end gap-2 flex-wrap max-w-xs md:max-w-none">
     <button 
       onClick={() => setSelectedPelayanan(item)} 
       className="px-2.5 py-1.5 rounded-xl bg-card border border-border text-xs font-bold text-primary hover:bg-blue-50 transition-colors soft-shadow flex items-center gap-1"
       title="Lihat Detail Permohonan"
     >
       <span className="material-symbols-outlined text-[14px]">visibility</span> 
       Lihat Detail
     </button>
     
     <button 
       onClick={() => setSelectedPelayanan(item)} 
       className="px-2.5 py-1.5 rounded-xl bg-card border border-border text-xs font-bold text-indigo-600 hover:bg-indigo-50 transition-colors soft-shadow flex items-center gap-1"
       title="Lihat Progres Permohonan"
     >
       <span className="material-symbols-outlined text-[14px]">trending_up</span> 
       Lihat Progres
     </button>
     
     {item.status === 'Selesai' && (
       <>
         <button 
           onClick={() => printSurat(item)} 
           className="px-2.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors soft-shadow flex items-center gap-1"
           title="Cetak Surat Resmi"
         >
           <span className="material-symbols-outlined text-[14px]">print</span> 
           Cetak Surat
         </button>
         
         <button 
           onClick={() => downloadPDF(item)} 
           className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors soft-shadow flex items-center gap-1"
           title="Download PDF"
         >
           <span className="material-symbols-outlined text-[14px]">picture_as_pdf</span> 
           Download PDF
         </button>
       </>
     )}
     
     {isOfficer && (
       <button 
         onClick={() => setDeleteConfirmTarget({ type: `pelayanan`, id: item.id })} 
         className="w-8 h-8 flex items-center justify-center bg-card border border-red-200 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 transition-colors soft-shadow" 
         title="Hapus Data"
       >
         <span className="material-symbols-outlined text-[16px]">delete</span>
       </button>
     )}
   </div>
 </td>
 </tr>
 )) : (
 <tr>
 <td colSpan={6} className="p-12 text-center text-muted-foreground">
   {safePelayananList.length === 0 ? (
     <div className="flex flex-col items-center justify-center space-y-3 py-6">
       <span className="material-symbols-outlined text-6xl text-blue-500/80">history_edu</span>
       <p className="text-base font-bold text-foreground">Anda belum memiliki riwayat permohonan pelayanan.</p>
       <p className="text-sm text-muted-foreground max-w-md leading-relaxed">
         Silakan buat permohonan baru melalui menu <strong className="text-primary cursor-pointer hover:underline" onClick={() => setActiveTab('form')}>Pelayanan Surat</strong>.
       </p>
     </div>
   ) : (
     <div className="flex flex-col items-center justify-center space-y-2">
       <span className="material-symbols-outlined text-5xl text-muted-foreground/55">inbox</span>
       <p className="text-sm font-bold">Data pelayanan tidak ditemukan.</p>
       <p className="text-xs text-muted-foreground">Coba periksa kata kunci pencarian Anda atau status filter.</p>
     </div>
   )}
 </td>
 </tr>
 )}
 </tbody>
 </table>
 </div>
 </div>
 )}

 {/* MODAL DETAIL PELAYANAN */}
 {selectedPelayanan && (
 <div className="fixed inset-0 z-50 flex justify-end bg-black/60 p-0 sm:p-4 animate-fade-in backdrop-blur-sm transition-all duration-300">
 <div className="bg-card w-full max-w-4xl h-full sm:rounded-2xl shadow-2xl flex flex-col animate-slide-in-right duration-300">
 <div className="p-5 border-b border-border flex justify-between items-center bg-background sm:rounded-t-2xl shrink-0">
 <div>
 <h3 className="font-bold text-lg text-foreground">Detail Permohonan Surat</h3>
 <p className="text-xs text-muted-foreground font-mono mt-0.5">{selectedPelayanan.nomorPermohonan}</p>
 </div>
 <button onClick={() => setSelectedPelayanan(null)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-muted text-muted-foreground transition-colors cursor-pointer">
 <span className="material-symbols-outlined text-[20px]">close</span>
 </button>
 </div>
 
 <div className="p-6 overflow-y-auto space-y-6">
 {/* Status Banner */}
 <div className={`p-4 rounded-xl border ${
 selectedPelayanan.status === 'Selesai' ? 'bg-green-50 border-green-200 text-green-800 dark:bg-green-950/40 dark:border-green-800 dark:text-green-300' :
 selectedPelayanan.status === 'Ditolak' ? 'bg-red-50 border-red-200 text-red-800 dark:bg-red-950/40 dark:border-red-800 dark:text-red-300' :
 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-950/40 '
 }`}>
 <div className="flex justify-between items-center">
 <div>
 <h4 className="font-bold text-sm uppercase flex items-center gap-2">
 <span className="material-symbols-outlined text-[18px]">info</span>
 {selectedPelayanan.status}
 </h4>
 <p className="text-xs mt-1">Tahap saat ini: <strong>{selectedPelayanan.tahapan}</strong></p>
 </div>
 {selectedPelayanan.nomorSurat && (
 <div className="text-right">
 <p className="text-xs opacity-80">Nomor Surat:</p>
 <p className="font-mono font-bold text-sm">{selectedPelayanan.nomorSurat}</p>
 </div>
 )}
 </div>
 {selectedPelayanan.catatan && (
 <div className="mt-3 text-xs bg-white/70 dark:bg-black/20 p-2.5 rounded-lg border border-black/5 dark:border-white/10">
 <strong>Catatan Petugas:</strong> {selectedPelayanan.catatan}
 </div>
 )}
 </div>
 
 {/* Alur Pelacakan Permohonan / Tracking Stepper */}
 <div className="bg-background text-foreground/80 p-5 rounded-xl border border-border">
 <h4 className="font-bold text-sm text-foreground mb-4 flex items-center gap-1.5">
 <span className="material-symbols-outlined text-[18px] text-primary font-bold">route</span>
 Alur Proses Pengajuan & TTE
 </h4>
 
 <div className="relative">
 {/* Step progress line */}
 <div className="absolute top-5 left-10 right-10 h-0.5 bg-border -z-10 hidden md:block" />
 
 <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-2">
 {[
 {
 title: 'Diajukan',
 role: 'Operator / Staf',
 desc: 'Verifikasi berkas persyaratan oleh Staf',
 stepNum: 1,
 isDone: selectedPelayanan.status !== 'Menunggu Verifikasi' && selectedPelayanan.status !== 'Ditolak',
 isActive: selectedPelayanan.status === 'Menunggu Verifikasi',
 isError: selectedPelayanan.status === 'Ditolak' && selectedPelayanan.tahapan === 'Operator'
 },
 {
 title: 'Diverifikasi',
 role: 'Kasi / Sekdes',
 desc: 'Pemeriksaan validitas draf surat',
 stepNum: 2,
 isDone: ['Menunggu Tanda Tangan', 'Selesai'].includes(selectedPelayanan.status),
 isActive: selectedPelayanan.status === 'Sedang Diproses',
 isError: selectedPelayanan.status === 'Ditolak' && selectedPelayanan.tahapan === 'Kasi'
 },
 {
 title: 'Persetujuan',
 role: 'Lurah Kadomas',
 desc: 'Penandatanganan secara elektronik',
 stepNum: 3,
 isDone: selectedPelayanan.status === 'Selesai',
 isActive: selectedPelayanan.status === 'Menunggu Tanda Tangan',
 isError: selectedPelayanan.status === 'Ditolak' && selectedPelayanan.tahapan === 'Lurah'
 },
 {
 title: 'Selesai & TTE',
 role: 'Warga / Masyarakat',
 desc: 'Dokumen digital siap diunduh',
 stepNum: 4,
 isDone: selectedPelayanan.status === 'Selesai',
 isActive: selectedPelayanan.status === 'Selesai',
 isError: false
 }
 ].map((step) => {
 let icon = 'radio_button_unchecked';
 let iconColor = 'text-muted-foreground bg-muted';
 let titleColor = 'text-muted-foreground';
 let borderColor = 'border-border';
 
 if (step.isError) {
 icon = 'cancel';
 iconColor = 'text-red-700 bg-red-100 dark:bg-red-950/50';
 titleColor = 'text-red-700 dark:text-red-400 font-bold';
 borderColor = 'border-red-300 dark:border-red-800';
 } else if (step.isDone) {
 icon = 'check_circle';
 iconColor = 'text-green-700 bg-green-100 dark:bg-green-950/50';
 titleColor = 'text-foreground font-bold';
 borderColor = 'border-green-300 dark:border-green-800';
 } else if (step.isActive) {
 icon = 'hourglass_top';
 iconColor = 'text-blue-700 bg-blue-100 dark:bg-blue-950/50';
 titleColor = 'text-primary font-extrabold';
 borderColor = 'border-blue-500';
 }
 
 return (
 <div key={step.stepNum} className="flex md:flex-col items-start md:items-center text-left md:text-center p-3 rounded-xl bg-card border border-border/40 md:border-transparent gap-3 md:gap-1.5">
 <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border-2 ${borderColor} ${iconColor} shadow-2xs z-10`}>
 <span className="material-symbols-outlined text-[20px]">{icon}</span>
 </div>
 <div>
 <p className={`text-xs ${titleColor} uppercase tracking-wider font-extrabold`}>{step.title}</p>
 <p className="text-[10px] text-primary/70 font-bold mt-0.5">{step.role}</p>
 <p className="text-[10px] text-muted-foreground mt-1 max-w-[150px] leading-relaxed hidden md:block">{step.desc}</p>
 <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed md:hidden">{step.desc}</p>
 </div>
 </div>
 );
 })}
 </div>
 </div>
 </div>

 {/* Timeline Proses Pelayanan (Vertikal) */}
 <div className="bg-background text-foreground/80 p-5 rounded-xl border border-border">
   <h4 className="font-bold text-sm text-foreground mb-4 flex items-center gap-1.5">
     <span className="material-symbols-outlined text-[18px] text-indigo-600 font-bold">event_note</span>
     Timeline Proses Pelayanan
   </h4>
   <div className="relative border-l-2 border-indigo-100 dark:border-indigo-950/60 ml-3 pl-6 space-y-6">
     {getTimelineStages(selectedPelayanan).map((stage, idx) => {
       let titleStyle = "text-muted-foreground";
       let dotIcon = "⚫";
       
       if (stage.status === 'completed') {
         titleStyle = "text-foreground font-bold";
         dotIcon = "🟢";
       } else if (stage.status === 'active') {
         titleStyle = "text-blue-600 dark:text-blue-400 font-bold";
         dotIcon = "🔵";
       } else if (stage.status === 'rejected') {
         titleStyle = "text-red-600 dark:text-red-400 font-bold";
         dotIcon = "🔴";
       }
       
       return (
         <div key={idx} className="relative">
           {/* Timeline Dot */}
           <span className="absolute -left-[32px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-background">
             <span className="text-xs">{dotIcon}</span>
           </span>
           
           <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
             <div>
               <p className={`text-sm ${titleStyle}`}>{stage.name}</p>
               {stage.note && <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{stage.note}</p>}
             </div>
             <div className="text-left sm:text-right text-xs text-muted-foreground shrink-0 mt-1 sm:mt-0">
               <p className="font-bold text-foreground">{stage.officer}</p>
               {stage.date !== '-' && <p className="font-mono mt-0.5">{stage.date} • {stage.time}</p>}
             </div>
           </div>
         </div>
       );
     })}
   </div>
 </div>

 {/* Data Pemohon */}
 <div className="bg-background text-foreground/80 p-4 rounded-xl border border-border">
 <h4 className="font-bold text-sm text-foreground mb-3 border-b border-border pb-2 flex items-center gap-1.5">
 <span className="material-symbols-outlined text-[18px] text-blue-600">person</span>
 Data Pemohon
 </h4>
 <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 text-sm">
 <div className="flex justify-between py-1 border-b border-border/50 "><dt className="text-muted-foreground">NIK</dt><dd className="font-mono font-medium text-foreground ">{selectedPelayanan.nik}</dd></div>
 <div className="flex justify-between py-1 border-b border-border/50 "><dt className="text-muted-foreground">Nama Lengkap</dt><dd className="font-bold text-foreground ">{selectedPelayanan.nama}</dd></div>
 <div className="flex justify-between py-1 border-b border-border/50 "><dt className="text-muted-foreground">Jenis Surat</dt><dd className="font-bold text-primary">{selectedPelayanan.jenisSurat}</dd></div>
 <div className="flex justify-between py-1 border-b border-border/50 "><dt className="text-muted-foreground">Tanggal Pengajuan</dt><dd className="text-foreground ">{new Date(selectedPelayanan.dateRequested).toLocaleString('id-ID')}</dd></div>
 <div className="flex justify-between py-1 border-b border-border/50 "><dt className="text-muted-foreground">No. KK</dt><dd className="font-mono text-foreground ">{selectedPelayanan.nomorKk || '-'}</dd></div>
 <div className="flex justify-between py-1 border-b border-border/50 "><dt className="text-muted-foreground">No. HP / WA</dt><dd className="font-medium text-foreground ">{selectedPelayanan.nomorHp || '-'}</dd></div>
 <div className="flex justify-between py-1 border-b border-border/50 md:col-span-2"><dt className="text-muted-foreground">Keperluan</dt><dd className="italic font-medium text-foreground">{selectedPelayanan.keperluan || '-'}</dd></div>
 </dl>
 </div>

 {/* Berkas Persyaratan Table */}
 <div>
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
 <div>
 <h4 className="font-bold text-sm text-foreground flex items-center gap-1.5">
 <span className="material-symbols-outlined text-[18px] text-blue-600">folder_open</span>
 Berkas Persyaratan Pemohon
 </h4>
 <p className="text-xs text-muted-foreground mt-0.5">Staf dan Kasi dapat melihat, mengunduh, dan memverifikasi dokumen persyaratan yang diunggah pemohon.</p>
 </div>
 </div>

 <div className="overflow-x-auto border border-border rounded-xl shadow-xs bg-card">
 <table className="w-full text-xs text-left">
 <thead className="bg-background text-foreground /60 text-gray-600 font-bold uppercase tracking-wider border-b border-border">
 <tr>
 <th className="px-3 py-2.5 text-center w-10">No</th>
 <th className="px-3 py-2.5">Nama Berkas</th>
 <th className="px-3 py-2.5 text-center">Status Upload</th>
 <th className="px-3 py-2.5 text-center min-w-[150px]">Status Verifikasi</th>
 <th className="px-3 py-2.5 min-w-[180px]">Catatan Verifikasi</th>
 <th className="px-3 py-2.5 text-center min-w-[170px]">Aksi</th>
 </tr>
 </thead>
 <tbody className="divide-y divide-border/50">
 {ensureBerkasPersyaratan(selectedPelayanan).map((b, idx) => {
 const isUploaded = b.statusUpload === 'Sudah Diunggah';
 const isOfficer = currentUser?.role !== 'Warga' && currentUser?.role !== 'Masyarakat';

 return (
 <tr key={b.id || idx} className="hover:bg-muted/80 /50 transition-colors">
 <td className="px-3 py-3 text-center font-bold text-muted-foreground">{idx + 1}</td>
 <td className="px-3 py-3">
 <div className="font-bold text-foreground text-xs">{b.namaBerkas}</div>
 <div className="text-[11px] text-muted-foreground font-mono mt-0.5 flex items-center gap-1">
 <span className="material-symbols-outlined text-[13px]">description</span>
 {b.fileName || 'Mock_Document.png'} {b.fileSize ? `(${b.fileSize})` : ''}
 </div>
 </td>
 <td className="px-3 py-3 text-center">
 {isUploaded ? (
 <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200">
 <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
 Sudah Diunggah
 </span>
 ) : (
 <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-gray-100 text-gray-600 border border-border">
 Belum Diunggah
 </span>
 )}
 </td>
 <td className="px-3 py-3 text-center">
 {isOfficer ? (
 <select
 value={b.statusVerifikasi || 'Menunggu Verifikasi'}
 onChange={(e) => handleUpdateBerkasStatus(b.id, e.target.value as StatusVerifikasiBerkas)}
 className={`w-full px-2 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer focus:outline-none ${
 b.statusVerifikasi === 'Lengkap' ? 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-200' :
 b.statusVerifikasi === 'Tidak Lengkap' ? 'bg-red-50 text-red-800 border-red-300 dark:bg-red-950 dark:text-red-200' :
 b.statusVerifikasi === 'Perlu Perbaikan' ? 'bg-orange-50 text-orange-800 border-orange-300 dark:bg-orange-950 dark:text-orange-200' :
 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950 dark:text-amber-200'
 }`}
 >
 <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
 <option value="Lengkap">Lengkap</option>
 <option value="Tidak Lengkap">Tidak Lengkap</option>
 <option value="Perlu Perbaikan">Perlu Perbaikan</option>
 </select>
 ) : (
 <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
 b.statusVerifikasi === 'Lengkap' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
 b.statusVerifikasi === 'Tidak Lengkap' ? 'bg-red-50 text-red-700 border-red-200' :
 b.statusVerifikasi === 'Perlu Perbaikan' ? 'bg-orange-50 text-orange-700 border-orange-200' :
 'bg-amber-50 text-amber-700 border-amber-200'
 }`}>
 {b.statusVerifikasi || 'Menunggu Verifikasi'}
 </span>
 )}
 </td>
 <td className="px-3 py-3">
 {isOfficer ? (
 <input
 type="text"
 placeholder="Tambah catatan verifikasi..."
 defaultValue={b.catatanVerifikasi || ''}
 onBlur={(e) => handleUpdateBerkasStatus(b.id, b.statusVerifikasi || 'Menunggu Verifikasi', e.target.value)}
 className="w-full px-2.5 py-1 bg-background text-foreground border border-border rounded-lg text-xs focus:outline-none focus:border-primary"
 />
 ) : (
 <span className="text-muted-foreground text-xs italic">
 {b.catatanVerifikasi || '-'}
 </span>
 )}
 </td>
 <td className="px-3 py-3 text-center">
 <div className="flex items-center justify-center gap-1.5 flex-wrap">
 <button
 onClick={() => handleOpenPreview(b)}
 title="Lihat Document Preview"
 className="px-2.5 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors shadow-2xs"
 >
 <span className="material-symbols-outlined text-[15px]">visibility</span>
 Lihat
 </button>

 <button
 onClick={() => handleDownloadBerkas(b)}
 title="Unduh File Berkas"
 className="px-2.5 py-1 bg-gray-100 text-gray-700 hover:bg-gray-200 border border-input rounded-lg text-xs font-bold flex items-center gap-1 transition-colors shadow-2xs"
 >
 <span className="material-symbols-outlined text-[15px]">download</span>
 Unduh
 </button>

 <label
 title="Unggah / Perbarui Berkas"
 className="px-2 py-1 bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-900/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
 >
 <span className="material-symbols-outlined text-[15px]">upload_file</span>
 Ganti
 <input
 type="file"
 accept=".pdf,.jpg,.jpeg,.png,.webp"
 className="hidden"
 onChange={(e) => handleUploadSingleFile(b.id, e)}
 />
 </label>
 </div>
 </td>
 </tr>
 );
 })}
 </tbody>
 </table>
 </div>
 </div>
 </div>
 
 <div className="p-5 border-t border-border/50 bg-muted/80 rounded-b-2xl flex flex-wrap justify-between items-center gap-4">
 {selectedPelayanan.status !== 'Selesai' && selectedPelayanan.status !== 'Ditolak' && currentUser?.role !== 'Warga' && currentUser?.role !== 'Masyarakat' && (
 <div className="flex flex-wrap gap-2">
 {/* Approval Flow Simulation */}
 {selectedPelayanan.status === 'Menunggu Verifikasi' && (currentUser?.role === 'Administrator' || currentUser?.role === 'Admin Kelurahan') && (
 <button onClick={() => handleUpdateStatus(selectedPelayanan.id, 'Sedang Diproses', 'Kasi', 'Berkas lengkap, dilanjutkan ke Kasi')} className="px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl shadow-sm hover:bg-blue-700">Verifikasi & Teruskan (Kasi)</button>
 )}
 {selectedPelayanan.status === 'Sedang Diproses' && (currentUser?.role === 'Administrator' || currentUser?.role === 'Admin Kelurahan') && (
 <button onClick={() => handleUpdateStatus(selectedPelayanan.id, 'Menunggu Tanda Tangan', 'Lurah', 'Disetujui Kasi/Sekdes, menunggu TTD Lurah')} className="px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl shadow-sm hover:bg-blue-700">Setujui & Teruskan (Lurah)</button>
 )}
 {selectedPelayanan.status === 'Menunggu Tanda Tangan' && (currentUser?.role === 'Administrator' || currentUser?.role === 'Admin Kelurahan' || currentUser?.role === 'Lurah') && (
 <button onClick={() => handleUpdateStatus(selectedPelayanan.id, 'Selesai', 'Selesai', 'Telah ditandatangani Lurah secara elektronik')} className="px-4 py-2 bg-green-600 text-white text-xs font-bold rounded-xl shadow-sm hover:bg-green-700 flex items-center gap-1"><span className="material-symbols-outlined text-[18px]">draw</span> TTE & Selesaikan</button>
 )}
 {(currentUser?.role === 'Administrator' || currentUser?.role === 'Admin Kelurahan' || (currentUser?.role === 'Lurah' && selectedPelayanan.status === 'Menunggu Tanda Tangan')) && (
 <button onClick={() => handleUpdateStatus(selectedPelayanan.id, 'Ditolak', selectedPelayanan.tahapan, 'Berkas tidak lengkap atau tidak valid')} className="px-4 py-2 bg-red-100 text-red-700 border border-red-200 text-xs font-bold rounded-xl shadow-sm hover:bg-red-200">Tolak</button>
 )}
 </div>
 )}
 <div className="flex gap-2 w-full justify-end">
                  <button
                    onClick={() => setSelectedPelayanan(null)}
                    className="px-4 py-2 bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200 text-xs font-bold rounded-xl shadow-sm transition-colors"
                  >
                    Tutup
                  </button>
 {(currentUser?.role === 'Administrator' || currentUser?.role === 'Admin Kelurahan') && (
 <button onClick={() => setDeleteConfirmTarget({ type: 'pelayanan', id: selectedPelayanan.id })} className="px-4 py-2 bg-red-100 text-red-600 border border-red-200 hover:bg-red-200 text-xs font-bold rounded-xl shadow-sm flex items-center gap-1">
 <span className="material-symbols-outlined text-[18px]">delete</span> Hapus
 </button>
 )}
 {selectedPelayanan.status === 'Selesai' && (
 <>
 
 <button onClick={() => downloadPDF(selectedPelayanan)} className="px-4 py-2 bg-primary text-primary-foreground text-white hover:bg-blue-800 text-xs font-bold rounded-xl shadow-sm flex items-center gap-1">
 <span className="material-symbols-outlined text-[18px]">download</span> Unduh PDF
 </button>
 </>
 )}
 </div>
 </div>
 </div>
 </div>
 )}

 {/* MASTER JENIS SURAT TAB */}
 {activeTab === 'master' && (currentUser?.role === 'Admin Kelurahan' || currentUser?.role === 'Administrator') && (
 <div className="soft-card flex flex-col min-h-[calc(100vh-200px)]">
 <div className="p-5 border-b border-border/50 flex flex-wrap justify-between items-center gap-4 bg-background text-foreground/50 /50 rounded-t-2xl">
 <div>
 <h3 className="font-bold text-lg text-gray-800 ">Master Jenis Surat</h3>
 <p className="text-xs text-muted-foreground">Kelola daftar jenis surat, kode klasifikasi, penomoran, dan tahun surat</p>
 </div>
 <div className="flex items-center gap-2">
 {jenisSuratList.length > 0 && (
 <button
 onClick={() => setDeleteConfirmTarget({ type: 'allJenisSurat', id: 'all' })}
 className="px-3.5 py-2.5 bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-900/60 text-red-600 dark:text-red-300 border border-red-200 dark:border-red-800 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
 title="Hapus semua data Master Jenis Surat"
 >
 <span className="material-symbols-outlined text-[18px]">delete_sweep</span>
 <span>Hapus Semua Data</span>
 </button>
 )}
 <button
 onClick={() => {
 setEditingJenisSurat(null);
 setJenisSuratForm({
 kode: '',
 nama: '',
 kodeKlasifikasi: '470',
 nomorSurat: '1',
 tahun: new Date().getFullYear().toString(),
 autoIncrementNomor: true,
 aktif: true
 });
 setShowJenisSuratForm(true);
 }}
 className="px-4 py-2.5 bg-primary text-primary-foreground hover:bg-blue-800 text-white text-xs font-bold rounded-xl shadow-sm flex items-center gap-1.5 transition-colors"
 >
 <span className="material-symbols-outlined text-[18px]">add</span> Tambah Jenis Surat
 </button>
 </div>
 </div>

 {/* Filter and Search Bar */}
 <div className="p-4 border-b border-border/50 bg-background text-foreground/30 /30 flex flex-wrap gap-3 items-center justify-between">
 <div className="relative flex-1 min-w-[240px]">
 <span className="material-symbols-outlined absolute left-3 top-2.5 text-gray-400 text-[18px]">search</span>
 <input
 type="text"
 placeholder="Cari jenis surat, kode, klasifikasi, nomor, tahun..."
 value={searchMaster}
 onChange={(e) => setSearchMaster(e.target.value)}
 className="w-full pl-9 pr-4 py-2 bg-card border border-border rounded-xl text-xs focus:outline-none focus:border-primary transition-colors"
 />
 </div>
 <div className="flex gap-2 items-center">
 <span className="text-xs text-muted-foreground font-semibold hidden sm:inline">Status:</span>
 <select
 value={filterStatusMaster}
 onChange={(e: any) => setFilterStatusMaster(e.target.value)}
 className="px-3 py-2 bg-card border border-border rounded-xl text-xs focus:outline-none focus:border-primary font-medium"
 >
 <option value="all">Semua Status</option>
 <option value="aktif">Aktif Saja</option>
 <option value="nonaktif">Nonaktif Saja</option>
 </select>
  </div>
  </div>

  {/* Table layout (Requirement 2) */}
 <div className="flex-1 overflow-x-auto">
 <table className="w-full text-left border-collapse">
 <thead>
 <tr className="bg-muted/50 text-[11px] font-bold text-muted-foreground uppercase tracking-wider border-b border-border/50 ">
 <th className="px-5 py-3.5 w-12 text-center">No</th>
 <th className="px-5 py-3.5 cursor-pointer hover:text-blue-600" onClick={() => toggleMasterSort('nama')}>
 <div className="flex items-center gap-1">
 <span>Nama Jenis Surat</span>
 {sortMasterField === 'nama' && (
 <span className="material-symbols-outlined text-[14px]">
 {sortMasterOrder === 'asc' ? 'arrow_upward' : 'arrow_downward'}
 </span>
 )}
 </div>
 </th>
 <th className="px-5 py-3.5 cursor-pointer hover:text-blue-600" onClick={() => toggleMasterSort('kode')}>
 <div className="flex items-center gap-1">
 <span>Kode Surat</span>
 {sortMasterField === 'kode' && (
 <span className="material-symbols-outlined text-[14px]">
 {sortMasterOrder === 'asc' ? 'arrow_upward' : 'arrow_downward'}
 </span>
 )}
 </div>
 </th>
 <th className="px-5 py-3.5 cursor-pointer hover:text-blue-600" onClick={() => toggleMasterSort('kodeKlasifikasi')}>
 <div className="flex items-center gap-1">
 <span>Kode Klasifikasi</span>
 {sortMasterField === 'kodeKlasifikasi' && (
 <span className="material-symbols-outlined text-[14px]">
 {sortMasterOrder === 'asc' ? 'arrow_upward' : 'arrow_downward'}
 </span>
 )}
 </div>
 </th>
 <th className="px-5 py-3.5 cursor-pointer hover:text-blue-600" onClick={() => toggleMasterSort('nomorSurat')}>
 <div className="flex items-center gap-1">
 <span>Nomor Surat</span>
 {sortMasterField === 'nomorSurat' && (
 <span className="material-symbols-outlined text-[14px]">
 {sortMasterOrder === 'asc' ? 'arrow_upward' : 'arrow_downward'}
 </span>
 )}
 </div>
 </th>
 <th className="px-5 py-3.5 cursor-pointer hover:text-blue-600" onClick={() => toggleMasterSort('tahun')}>
 <div className="flex items-center gap-1">
 <span>Tahun</span>
 {sortMasterField === 'tahun' && (
 <span className="material-symbols-outlined text-[14px]">
 {sortMasterOrder === 'asc' ? 'arrow_upward' : 'arrow_downward'}
 </span>
 )}
 </div>
 </th>
 <th className="px-5 py-3.5">Status</th>
 <th className="px-5 py-3.5 text-right">Aksi</th>
 </tr>
 </thead>
 <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50 text-xs text-muted-foreground">
 {filteredSortedJenisSurat.length > 0 ? (
 filteredSortedJenisSurat.map((js, index) => (
 <tr key={js.id} className="hover:bg-muted/80 /30 transition-colors">
 <td className="px-5 py-3.5 text-center font-mono font-medium text-gray-400">{index + 1}</td>
 <td className="px-5 py-3.5 font-bold text-gray-800 ">{js.nama}</td>
 <td className="px-5 py-3.5">
 <span className="font-mono text-[11px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-semibold border border-blue-100 /40">
 {js.kode}
 </span>
 </td>
 <td className="px-5 py-3.5 font-mono font-bold text-indigo-600 dark:text-indigo-400">
 {js.kodeKlasifikasi || '470'}
 </td>
 <td className="px-5 py-3.5 font-mono font-bold">
 {js.nomorSurat !== undefined && js.nomorSurat !== '' ? js.nomorSurat : 1}
 {js.autoIncrementNomor !== false && (
 <span className="ml-1.5 text-[10px] text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/30 px-1.5 py-0.5 rounded border border-emerald-200 dark:border-emerald-800 font-normal inline-flex items-center gap-0.5" title="Nomor bertambah otomatis saat terbit">
 <span className="material-symbols-outlined text-[11px]">autorenew</span> Auto
 </span>
 )}
 </td>
 <td className="px-5 py-3.5 font-mono text-gray-600 ">
 {js.tahun || new Date().getFullYear()}
 </td>
 <td className="px-5 py-3.5">
 <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${js.aktif ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
 {js.aktif ? 'Aktif' : 'Nonaktif'}
 </span>
 </td>
 <td className="px-5 py-3.5 text-right">
 <div className="flex justify-end gap-1.5">
 <button 
 onClick={() => handleExportWordTemplateFromMaster(js)} 
 className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 rounded-lg transition-colors" 
 title="Export Template Word (.docx)"
 >
 <span className="material-symbols-outlined text-[18px]">download_for_offline</span>
 </button>
 <button onClick={() => handleEditJenisSurat(js)} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors" title="Edit">
 <span className="material-symbols-outlined text-[18px]">edit</span>
 </button>
 <button onClick={() => setDeleteConfirmTarget({ type: 'jenisSurat', id: js.id })} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors" title="Hapus">
 <span className="material-symbols-outlined text-[18px]">delete</span>
 </button>
 </div>
 </td>
 </tr>
 ))
 ) : (
 <tr>
 <td colSpan={8} className="px-6 py-10 text-center text-gray-400 text-xs">
 <span className="material-symbols-outlined text-[32px] block mb-1 opacity-50">search_off</span>
 Tidak ada data Jenis Surat yang cocok dengan pencarian / filter.
 </td>
 </tr>
 )}
 </tbody>
 </table>
 </div>
 </div>
 )}

 {/* MASTER TEMPLATE SURAT WORD TAB */}
 {activeTab === 'master_template' && (
 <MasterTemplateSuratView
 templateWordList={templateWordList || []}
 templateHistoryList={templateHistoryList || []}
 jenisSuratList={jenisSuratList}
 currentUser={currentUser || null}
 appConfig={appConfig}
 onAddTemplate={onAddTemplateWord || (() => {})}
 onUpdateTemplate={onUpdateTemplateWord || (() => {})}
 onDeleteTemplate={onDeleteTemplateWord || (() => {})}
 onRestoreHistoryVersion={onRestoreHistoryVersion || (() => {})}
 />
 )}
 
 {/* MODAL FORM JENIS SURAT */}
 {showJenisSuratForm && (
 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-fade-in">
 <div className="bg-card w-full max-w-lg rounded-2xl shadow-2xl p-6">
 <div className="flex justify-between items-center mb-4 pb-3 border-b border-border/50 ">
 <h3 className="font-bold text-lg text-gray-800 ">
 {editingJenisSurat ? 'Edit Master Jenis Surat' : 'Tambah Master Jenis Surat'}
 </h3>
 <button onClick={() => setShowJenisSuratForm(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
 <span className="material-symbols-outlined text-[20px]">close</span>
 </button>
 </div>
 
 <form onSubmit={handleSaveJenisSurat} className="space-y-4">
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <div>
 <label className="block text-xs font-semibold uppercase mb-1 text-muted-foreground">Kode Surat *</label>
 <input
 type="text"
 required
 value={jenisSuratForm.kode}
 onChange={e => setJenisSuratForm({...jenisSuratForm, kode: e.target.value})}
 className="w-full px-4 py-2 border rounded-xl text-sm focus:outline-none focus:border-primary"
 placeholder="Contoh: SKD"
 />
 </div>
 <div>
 <label className="block text-xs font-semibold uppercase mb-1 text-muted-foreground">Nama Jenis Surat *</label>
 <input
 type="text"
 required
 value={jenisSuratForm.nama}
 onChange={e => setJenisSuratForm({...jenisSuratForm, nama: e.target.value})}
 className="w-full px-4 py-2 border rounded-xl text-sm focus:outline-none focus:border-primary"
 placeholder="Contoh: Surat Keterangan Domisili"
 />
 </div>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
 <div>
 <label className="block text-xs font-semibold uppercase mb-1 text-muted-foreground">Kode Klasifikasi *</label>
 <input
 type="text"
 required
 value={jenisSuratForm.kodeKlasifikasi}
 onChange={e => setJenisSuratForm({...jenisSuratForm, kodeKlasifikasi: e.target.value})}
 className="w-full px-4 py-2 border rounded-xl text-sm focus:outline-none focus:border-primary font-mono"
 placeholder="Contoh: 470, 474.3"
 />
 </div>
 <div>
 <label className="block text-xs font-semibold uppercase mb-1 text-muted-foreground">Nomor Surat *</label>
 <input
 type="text"
 required
 value={jenisSuratForm.nomorSurat}
 onChange={e => setJenisSuratForm({...jenisSuratForm, nomorSurat: e.target.value})}
 className="w-full px-4 py-2 border rounded-xl text-sm focus:outline-none focus:border-primary font-mono"
 placeholder="Contoh: 140"
 />
 </div>
 <div>
 <label className="block text-xs font-semibold uppercase mb-1 text-muted-foreground">Tahun (4 Digit) *</label>
 <input
 type="number"
 required
 value={jenisSuratForm.tahun}
 onChange={e => setJenisSuratForm({...jenisSuratForm, tahun: e.target.value})}
 className="w-full px-4 py-2 border rounded-xl text-sm focus:outline-none focus:border-primary font-mono"
 placeholder="2026"
 min={2000}
 max={2100}
 />
 </div>
 </div>

 <div className="p-3 bg-background text-foreground /50 rounded-xl border border-border/50 space-y-2 mt-2">
 <label className="flex items-center gap-2 cursor-pointer">
 <input
 type="checkbox"
 checked={jenisSuratForm.autoIncrementNomor}
 onChange={e => setJenisSuratForm({...jenisSuratForm, autoIncrementNomor: e.target.checked})}
 className="w-4 h-4 text-blue-600 rounded border-border"
 />
 <span className="text-xs font-semibold text-foreground">
 ☑ Nomor surat otomatis bertambah (+1) setiap surat selesai dibuat
 </span>
 </label>
 <p className="text-[11px] text-muted-foreground pl-6">
 Jika dicentang, nomor urut surat akan bertambah +1 otomatis saat surat terbit/selesai. Jika tidak, nomor surat diinput manual.
 </p>
 </div>

 <div className="flex items-center gap-2 pt-2">
 <input
 type="checkbox"
 id="aktif"
 checked={jenisSuratForm.aktif}
 onChange={e => setJenisSuratForm({...jenisSuratForm, aktif: e.target.checked})}
 className="w-4 h-4 rounded border-border text-blue-600"
 />
 <label htmlFor="aktif" className="text-xs font-bold text-muted-foreground">
 Aktifkan Jenis Surat Ini
 </label>
 </div>

 <div className="flex justify-end gap-2 pt-4 border-t border-border/50 ">
 <button type="button" onClick={() => setShowJenisSuratForm(false)} className="px-4 py-2 text-xs font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
 Batal
 </button>
 <button type="submit" className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition-colors">
 Simpan Master Jenis Surat
 </button>
 </div>
 </form>
 </div>
 </div>
 )}

 {/* MODAL KONFIRMASI HAPUS */}
 {deleteConfirmTarget && (
 <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 animate-fade-in">
 <div className="bg-card w-full max-w-sm rounded-2xl shadow-2xl p-6 text-center">
 <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
 <span className="material-symbols-outlined text-[32px]">warning</span>
 </div>
 <h3 className="text-lg font-bold text-foreground mb-2">Konfirmasi Hapus</h3>
 <p className="text-sm text-muted-foreground mb-6">
 {deleteConfirmTarget.type === 'allJenisSurat'
 ? 'Apakah Anda yakin ingin menghapus SEMUA data Master Jenis Surat? Seluruh daftar jenis surat akan dikosongkan. Tindakan ini tidak dapat dibatalkan.'
 : 'Apakah Anda yakin ingin menghapus data ini? Tindakan ini tidak dapat dibatalkan.'}
 </p>
 <div className="flex gap-3 justify-center">
 <button 
 onClick={() => setDeleteConfirmTarget(null)}
 className="px-4 py-2 font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl transition-colors"
 >
 Batal
 </button>
 <button 
 onClick={() => {
 if (deleteConfirmTarget.type === 'pelayanan') {
 onDeletePelayanan(deleteConfirmTarget.id);
 if (selectedPelayanan?.id === deleteConfirmTarget.id) {
 setSelectedPelayanan(null);
 }
 } else if (deleteConfirmTarget.type === 'jenisSurat') {
 onDeleteJenisSurat(deleteConfirmTarget.id);
 } else if (deleteConfirmTarget.type === 'allJenisSurat') {
 if (onDeleteAllJenisSurat) {
 onDeleteAllJenisSurat();
 }
 }
 setDeleteConfirmTarget(null);
 }}
 className="px-4 py-2 font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-sm transition-colors"
 >
 Hapus
 </button>
 </div>
 </div>
 </div>
 )}

 {/* DOCUMENT PREVIEW MODAL */}
 <DocumentPreviewModal
 isOpen={isPreviewModalOpen}
 onClose={() => setIsPreviewModalOpen(false)}
 berkas={previewBerkas}
 applicantName={selectedPelayanan?.nama}
 onDownload={handleDownloadBerkas}
 />
 </div>
 );
};
