import { PelayananItem, BerkasPersyaratanItem } from '../types';

/**
 * Helper to generate realistic SVG data URL for KTP (e-KTP)
 */
export function generateKtpDataUrl(nama: string, nik: string, alamat: string, rt: string, rw: string, kelurahan: string, kecamatan: string): string {
  const safeNama = (nama || '').toUpperCase();
  const safeAlamat = (alamat || '').toUpperCase();
  const safeKelurahan = (kelurahan || '').toUpperCase();
  const safeKecamatan = (kecamatan || '').toUpperCase();

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 856 540" width="856" height="540">
  <rect width="856" height="540" rx="24" fill="#0284c7"/>
  <!-- Background pattern -->
  <rect x="20" y="20" width="816" height="500" rx="16" fill="#38bdf8" fill-opacity="0.25" stroke="#ffffff" stroke-width="3"/>
  
  <!-- Header -->
  <text x="428" y="52" font-family="Arial, sans-serif" font-weight="bold" font-size="22" fill="#ffffff" text-anchor="middle">PROVINSI BANTEN</text>
  <text x="428" y="80" font-family="Arial, sans-serif" font-weight="bold" font-size="22" fill="#ffffff" text-anchor="middle">KABUPATEN PANDEGLANG</text>
  
  <!-- NIK -->
  <text x="60" y="125" font-family="Courier, monospace" font-weight="bold" font-size="28" fill="#ffffff">NIK</text>
  <text x="170" y="125" font-family="Courier, monospace" font-weight="bold" font-size="28" fill="#ffffff">: ${nik || '3601121508850002'}</text>
  
  <!-- Field Table -->
  <g font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#ffffff">
  <!-- Nama -->
  <text x="60" y="165">Nama</text>
  <text x="220" y="165">: ${safeNama || 'BAMBANG HERMANTO'}</text>
  
  <!-- Tempat/Tgl Lahir -->
  <text x="60" y="195">Tempat/Tgl Lahir</text>
  <text x="220" y="195">: PANDEGLANG, 15 08 1985</text>
  
  <!-- Jenis Kelamin -->
  <text x="60" y="225">Jenis Kelamin</text>
  <text x="220" y="225">: LAKI-LAKI</text>
  <text x="450" y="225">Gol. Darah : O</text>
  
  <!-- Alamat -->
  <text x="60" y="255">Alamat</text>
  <text x="220" y="255">: ${safeAlamat || 'JL. RAYA LABUAN KM. 3'}</text>
  
  <!-- RT/RW -->
  <text x="80" y="285">RT/RW</text>
  <text x="220" y="285">: ${rt || '001'}/${rw || '002'}</text>
  
  <!-- Kel/Desa -->
  <text x="80" y="315">Kel/Desa</text>
  <text x="220" y="315">: ${safeKelurahan || 'KADOMAS'}</text>
  
  <!-- Kecamatan -->
  <text x="80" y="345">Kecamatan</text>
  <text x="220" y="345">: ${safeKecamatan || 'PANDEGLANG'}</text>
  
  <!-- Agama -->
  <text x="60" y="375">Agama</text>
  <text x="220" y="375">: ISLAM</text>
  
  <!-- Status Perkawinan -->
  <text x="60" y="405">Status Perkawinan</text>
  <text x="220" y="405">: KAWIN</text>
  
  <!-- Pekerjaan -->
  <text x="60" y="435">Pekerjaan</text>
  <text x="220" y="435">: WIRASWASTA</text>
  
  <!-- Kewarganegaraan -->
  <text x="60" y="465">Kewarganegaraan</text>
  <text x="220" y="465">: WNI</text>
  
  <!-- Berlaku Hingga -->
  <text x="60" y="495">Berlaku Hingga</text>
  <text x="220" y="495">: SEUMUR HIDUP</text>
  </g>
  
  <!-- Photo Box -->
  <rect x="630" y="150" width="180" height="230" fill="#dc2626" rx="8" stroke="#ffffff" stroke-width="2"/>
  <!-- Photo Avatar silhouette -->
  <circle cx="720" cy="220" r="45" fill="#fecdd3"/>
  <path d="M 650 350 C 650 280, 790 280, 790 350 Z" fill="#fecdd3"/>
  
  <!-- TTD Box -->
  <text x="720" y="415" font-family="Arial, sans-serif" font-size="12" fill="#ffffff" text-anchor="middle">PANDEGLANG</text>
  <text x="720" y="430" font-family="Arial, sans-serif" font-size="12" fill="#ffffff" text-anchor="middle">16-08-2021</text>
  <path d="M 660 460 Q 700 440 720 470 T 780 450" stroke="#000000" stroke-width="3" fill="none"/>
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

/**
 * Helper to generate realistic SVG data URL for Kartu Keluarga (KK)
 */
export function generateKkDataUrl(nama: string, nik: string, nomorKk: string, alamat: string, rt: string, rw: string, kelurahan: string): string {
  const safeNama = (nama || '').toUpperCase();
  const safeAlamat = (alamat || '').toUpperCase();
  const safeKelurahan = (kelurahan || '').toUpperCase();

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 700" width="1000" height="700">
  <rect width="1000" height="700" fill="#ffffff" stroke="#00236f" stroke-width="12"/>
  <rect x="15" y="15" width="970" height="670" fill="none" stroke="#00236f" stroke-width="2"/>
  
  <!-- Header -->
  <text x="500" y="60" font-family="Arial, sans-serif" font-weight="bold" font-size="26" fill="#00236f" text-anchor="middle">KARTU KELUARGA</text>
  <text x="500" y="95" font-family="Courier, monospace" font-weight="bold" font-size="24" fill="#000000" text-anchor="middle">No. ${nomorKk || '3601120101150001'}</text>
  
  <!-- Details Header Grid -->
  <g font-family="Arial, sans-serif" font-size="14" fill="#000000">
  <text x="50" y="140" font-weight="bold">Nama Kepala Keluarga : ${safeNama || 'BAMBANG HERMANTO'}</text>
  <text x="50" y="165">Alamat : ${safeAlamat || 'JL. RAYA LABUAN KM. 3'}</text>
  <text x="50" y="190">RT/RW : ${rt || '001'} / ${rw || '002'}</text>
  <text x="50" y="215">Desa/Kelurahan : ${safeKelurahan || 'KADOMAS'}</text>
  
  <text x="550" y="140">Kecamatan : PANDEGLANG</text>
  <text x="550" y="165">Kabupaten/Kota : PANDEGLANG</text>
  <text x="550" y="190">Kode Pos : 42218</text>
  <text x="550" y="215">Provinsi : BANTEN</text>
  </g>
  
  <!-- Table 1 -->
  <rect x="40" y="240" width="920" height="220" fill="none" stroke="#000000" stroke-width="2"/>
  <line x1="40" y1="275" x2="960" y2="275" stroke="#000000" stroke-width="2"/>
  
  <g font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="#000000">
  <text x="60" y="260">No</text>
  <text x="120" y="260">Nama Lengkap</text>
  <text x="360" y="260">NIK</text>
  <text x="540" y="260">Jenis Kelamin</text>
  <text x="680" y="260">Tempat Lahir</text>
  <text x="820" y="260">Tanggal Lahir</text>
  </g>
  
  <!-- Table Rows -->
  <g font-family="Arial, sans-serif" font-size="12" fill="#000000">
  <!-- Row 1 -->
  <text x="60" y="305">1</text>
  <text x="120" y="305" font-weight="bold">${safeNama || 'BAMBANG HERMANTO'}</text>
  <text x="360" y="305" font-family="Courier, monospace">${nik || '3601121508850002'}</text>
  <text x="540" y="305">LAKI-LAKI</text>
  <text x="680" y="305">PANDEGLANG</text>
  <text x="820" y="305">15-08-1985</text>
  
  <!-- Row 2 -->
  <text x="60" y="340">2</text>
  <text x="120" y="340">SITI RAHMAWATI</text>
  <text x="360" y="340" font-family="Courier, monospace">3601124509870003</text>
  <text x="540" y="340">PEREMPUAN</text>
  <text x="680" y="340">PANDEGLANG</text>
  <text x="820" y="340">05-09-1987</text>
  
  <!-- Row 3 -->
  <text x="60" y="375">3</text>
  <text x="120" y="375">RIPA ADITYA</text>
  <text x="360" y="375" font-family="Courier, monospace">3601121203120005</text>
  <text x="540" y="375">LAKI-LAKI</text>
  <text x="680" y="375">PANDEGLANG</text>
  <text x="820" y="375">12-03-2012</text>
  </g>
  
  <!-- Signatures -->
  <g font-family="Arial, sans-serif" font-size="13" fill="#000000" text-anchor="middle">
  <text x="200" y="520">Kepala Keluarga</text>
  <path d="M 150 580 Q 180 550 200 590 T 250 570" stroke="#000000" stroke-width="2" fill="none"/>
  <text x="200" y="620" font-weight="bold" text-decoration="underline">${safeNama || 'BAMBANG HERMANTO'}</text>
  
  <text x="800" y="500">Pandeglang, 12 Januari 2021</text>
  <text x="800" y="520">Kepala Dinas Kependudukan dan Catatan Sipil</text>
  <!-- Cap / Stamp -->
  <circle cx="800" cy="570" r="35" fill="none" stroke="#00236f" stroke-width="2" stroke-dasharray="4,2"/>
  <text x="800" y="575" font-size="10" fill="#00236f" font-weight="bold">DUKCAPIL</text>
  <text x="800" y="620" font-weight="bold" text-decoration="underline">Drs. H. AHMAD SYARIF, M.Si</text>
  <text x="800" y="640">NIP. 19680512 199403 1 004</text>
  </g>
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

/**
 * Helper to generate realistic SVG data URL for Surat Pengantar RT/RW
 */
export function generatePengantarRtDataUrl(nama: string, nik: string, keperluan: string, rt: string, rw: string, kelurahan: string): string {
  const safeNama = (nama || '').toUpperCase();
  const safeKelurahan = (kelurahan || '').toUpperCase();

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000">
  <rect width="800" height="1000" fill="#ffffff" stroke="#e5e7eb" stroke-width="2"/>
  
  <!-- Kop Surat RT -->
  <text x="400" y="60" font-family="Arial, sans-serif" font-weight="bold" font-size="20" fill="#000000" text-anchor="middle">RUKUN TETANGGA ${rt || '001'} / RUKUN WARGA ${rw || '002'}</text>
  <text x="400" y="85" font-family="Arial, sans-serif" font-weight="bold" font-size="18" fill="#000000" text-anchor="middle">KELURAHAN ${safeKelurahan || 'KADOMAS'} KECAMATAN PANDEGLANG</text>
  <text x="400" y="110" font-family="Arial, sans-serif" font-size="14" fill="#4b5563" text-anchor="middle">KABUPATEN PANDEGLANG - PROVINSI BANTEN</text>
  <line x1="50" y1="125" x2="750" y2="125" stroke="#000000" stroke-width="3"/>
  
  <!-- Title -->
  <text x="400" y="175" font-family="Arial, sans-serif" font-weight="bold" font-size="20" fill="#000000" text-anchor="middle" text-decoration="underline">SURAT PENGANTAR RT/RW</text>
  <text x="400" y="200" font-family="Arial, sans-serif" font-size="14" fill="#000000" text-anchor="middle">Nomor: 045/RT.${rt || '001'}-RW.${rw || '002'}/VII/2026</text>
  
  <!-- Body -->
  <g font-family="Arial, sans-serif" font-size="14" fill="#000000">
  <text x="80" y="250">Yang bertanda tangan di bawah ini Ketua RT ${rt || '001'} / RW ${rw || '002'} Kelurahan ${kelurahan || 'Kadomas'}</text>
  <text x="80" y="275">dengan ini menerangkan bahwa:</text>
  
  <text x="120" y="320">Nama Lengkap</text> <text x="280" y="320">: <tspan font-weight="bold">${safeNama || 'BAMBANG HERMANTO'}</tspan></text>
  <text x="120" y="350">NIK</text> <text x="280" y="350">: ${nik || '3601121508850002'}</text>
  <text x="120" y="380">Tempat/Tgl Lahir</text> <text x="280" y="380">: Pandeglang, 15 08 1985</text>
  <text x="120" y="410">Jenis Kelamin</text> <text x="280" y="410">: Laki-laki</text>
  <text x="120" y="440">Agama</text> <text x="280" y="440">: Islam</text>
  <text x="120" y="470">Pekerjaan</text> <text x="280" y="470">: Wiraswasta</text>
  <text x="120" y="500">Alamat</text> <text x="280" y="500">: RT ${rt || '001'} / RW ${rw || '002'} Kel. ${kelurahan || 'Kadomas'}</text>
  
  <text x="80" y="560">Orang tersebut di atas adalah benar-benar warga yang berdomisili di lingkungan kami.</text>
  <text x="80" y="590">Surat pengantar ini dibuat untuk keperluan: <tspan font-weight="bold">${keperluan || 'Persyaratan Permohonan Surat Kelurahan'}</tspan>.</text>
  
  <text x="80" y="640">Demikian surat pengantar ini diberikan untuk dipergunakan sebagaimana mestinya.</text>
  </g>
  
  <!-- TTD Section -->
  <g font-family="Arial, sans-serif" font-size="14" fill="#000000" text-anchor="middle">
  <text x="550" y="720">Kadomas, 20 Juli 2026</text>
  
  <text x="250" y="750">Mengetahui,</text>
  <text x="250" y="770">Ketua RW ${rw || '002'}</text>
  <path d="M 210 820 Q 230 790 250 830 T 290 810" stroke="#000000" stroke-width="2" fill="none"/>
  <text x="250" y="860" font-weight="bold" text-decoration="underline">H. SUARDI</text>
  
  <text x="550" y="750">Ketua RT ${rt || '001'}</text>
  <path d="M 510 820 Q 530 790 550 830 T 590 810" stroke="#000000" stroke-width="2" fill="none"/>
  <text x="550" y="860" font-weight="bold" text-decoration="underline">M. BUSTANUL</text>
  </g>
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

/**
 * Ensures that a PelayananItem has full berkasPersyaratan items populated.
 */
export function ensureBerkasPersyaratan(item: PelayananItem): BerkasPersyaratanItem[] {
 if (item.berkasPersyaratan && item.berkasPersyaratan.length > 0) {
 return item.berkasPersyaratan;
 }

 // Build realistic default requirements
 const defaultList: BerkasPersyaratanItem[] = [
 {
 id: `berkas-ktp-${item.id}`,
 namaBerkas: 'KTP (Kartu Tanda Penduduk)',
 statusUpload: 'Sudah Diunggah',
 fileName: `KTP_${item.nama ? item.nama.replace(/\s+/g, '_') : 'Pemohon'}.png`,
 fileType: 'image/png',
 fileUrl: generateKtpDataUrl(item.nama, item.nik, item.alamat, item.rt, item.rw, item.kelurahan, item.kecamatan),
 fileSize: '345 KB',
 statusVerifikasi: item.status === 'Selesai' ? 'Lengkap' : 'Lengkap',
 catatanVerifikasi: 'Dokumen KTP jelas dan NIK terverifikasi dengan data kependudukan.',
 uploadedAt: item.dateRequested || new Date().toISOString()
 },
 {
 id: `berkas-kk-${item.id}`,
 namaBerkas: 'Kartu Keluarga (KK)',
 statusUpload: 'Sudah Diunggah',
 fileName: `KK_${item.nomorKk || 'Familial'}.png`,
 fileType: 'image/png',
 fileUrl: generateKkDataUrl(item.nama, item.nik, item.nomorKk, item.alamat, item.rt, item.rw, item.kelurahan),
 fileSize: '512 KB',
 statusVerifikasi: item.status === 'Selesai' ? 'Lengkap' : 'Lengkap',
 catatanVerifikasi: 'Kartu Keluarga aktif dan nama pemohon terdaftar sebagai anggota keluarga.',
 uploadedAt: item.dateRequested || new Date().toISOString()
 },
 {
 id: `berkas-rt-${item.id}`,
 namaBerkas: 'Surat Pengantar RT/RW',
 statusUpload: 'Sudah Diunggah',
 fileName: `Pengantar_RT_${item.rt || '001'}_RW_${item.rw || '002'}.png`,
 fileType: 'image/png',
 fileUrl: generatePengantarRtDataUrl(item.nama, item.nik, item.keperluan, item.rt, item.rw, item.kelurahan),
 fileSize: '420 KB',
 statusVerifikasi: item.status === 'Ditolak' ? 'Perlu Perbaikan' : (item.status === 'Selesai' ? 'Lengkap' : 'Lengkap'),
 catatanVerifikasi: item.status === 'Ditolak' ? 'Surat Pengantar RT perlu stempel resmi dari Ketua RW.' : 'Surat Pengantar RT/RW telah ditandatangani Ketua RT & RW.',
 uploadedAt: item.dateRequested || new Date().toISOString()
 }
 ];

 // Optional extra requirement for business license or specific service
 if (item.jenisSurat && (item.jenisSurat.includes('Usaha') || item.jenisSurat.includes('SKU'))) {
 defaultList.push({
 id: `berkas-usaha-${item.id}`,
 namaBerkas: 'Foto Tempat Usaha / Denai Lokasi',
 statusUpload: 'Sudah Diunggah',
 fileName: 'Foto_Lokasi_Usaha.png',
 fileType: 'image/png',
 fileUrl: generatePengantarRtDataUrl(item.nama, item.nik, `Foto Lokasi Usaha: ${item.keperluan}`, item.rt, item.rw, item.kelurahan),
 fileSize: '680 KB',
 statusVerifikasi: 'Lengkap',
 catatanVerifikasi: 'Foto tempat usaha sesuai dengan lokasi domisili pemohon.',
 uploadedAt: item.dateRequested || new Date().toISOString()
 });
 }

 return defaultList;
}

/**
 * Default sample dataset for Pelayanan Surat if list is empty in storage
 */
export function getInitialSamplePelayananList(): PelayananItem[] {
 return [];
}
