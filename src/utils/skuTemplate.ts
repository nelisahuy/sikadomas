export const DEFAULT_SKU_TEMPLATE = `<div style="font-family: Arial, sans-serif; font-size: 11pt; line-height: 1.35; color: #000000;">
 <p style="text-align: center; font-weight: bold; font-size: 12pt; text-transform: uppercase; margin: 0 0 2px 0;">
 SURAT KETERANGAN USAHA
 </p>
 <p style="text-align: center; font-size: 11pt; margin: 0 0 14px 0;">
 Nomor : {{nomor_surat}}
 </p>

 <p style="text-align: justify; margin-bottom: 10px;">
 Pemerintah Kelurahan Kadomas Kecamatan Pandeglang Kabupaten Pandeglang, menerangkan bahwa :
 </p>

 <table style="width: 100%; font-size: 11pt; border-collapse: collapse; margin-bottom: 10px; margin-left: 10px;">
 <tbody>
 <tr>
 <td style="width: 180px; vertical-align: top; padding: 1.5px 0;">Nama</td>
 <td style="width: 15px; vertical-align: top; padding: 1.5px 0;">:</td>
 <td style="vertical-align: top; padding: 1.5px 0;"><strong>{{nama}}</strong></td>
 </tr>
 <tr>
 <td style="vertical-align: top; padding: 1.5px 0;">NIK</td>
 <td style="vertical-align: top; padding: 1.5px 0;">:</td>
 <td style="vertical-align: top; padding: 1.5px 0;">{{nik}}</td>
 </tr>
 <tr>
 <td style="vertical-align: top; padding: 1.5px 0;">Tempat, Tanggal Lahir</td>
 <td style="vertical-align: top; padding: 1.5px 0;">:</td>
 <td style="vertical-align: top; padding: 1.5px 0;">{{tempat_lahir}}, {{tanggal_lahir}}</td>
 </tr>
 <tr>
 <td style="vertical-align: top; padding: 1.5px 0;">Jenis Kelamin</td>
 <td style="vertical-align: top; padding: 1.5px 0;">:</td>
 <td style="vertical-align: top; padding: 1.5px 0;">{{jenis_kelamin}}</td>
 </tr>
 <tr>
 <td style="vertical-align: top; padding: 1.5px 0;">Status</td>
 <td style="vertical-align: top; padding: 1.5px 0;">:</td>
 <td style="vertical-align: top; padding: 1.5px 0;">{{status_perkawinan}}</td>
 </tr>
 <tr>
 <td style="vertical-align: top; padding: 1.5px 0;">Agama</td>
 <td style="vertical-align: top; padding: 1.5px 0;">:</td>
 <td style="vertical-align: top; padding: 1.5px 0;">{{agama}}</td>
 </tr>
 <tr>
 <td style="vertical-align: top; padding: 1.5px 0;">Pekerjaan</td>
 <td style="vertical-align: top; padding: 1.5px 0;">:</td>
 <td style="vertical-align: top; padding: 1.5px 0;">{{pekerjaan}}</td>
 </tr>
 <tr>
 <td style="vertical-align: top; padding: 1.5px 0;">Alamat</td>
 <td style="vertical-align: top; padding: 1.5px 0;">:</td>
 <td style="vertical-align: top; padding: 1.5px 0;">
 {{alamat}}<br/>
 Kel. Kadomas Kec. Pandeglang Kab. Pandeglang
 </td>
 </tr>
 </tbody>
 </table>

 <p style="text-align: justify; margin-bottom: 10px;">
 Sepanjang pengetahuan kami, dan berdasarkan data dari RT/RW, betul nama tersebut di atas memiliki usaha:
 </p>

 <table style="width: 100%; font-size: 11pt; border-collapse: collapse; margin-bottom: 12px; margin-left: 10px;">
 <tbody>
 <tr>
 <td style="width: 180px; vertical-align: top; padding: 1.5px 0;">Jenis Usaha</td>
 <td style="width: 15px; vertical-align: top; padding: 1.5px 0;">:</td>
 <td style="vertical-align: top; padding: 1.5px 0;"><strong>{{jenis_usaha}}</strong></td>
 </tr>
 <tr>
 <td style="vertical-align: top; padding: 1.5px 0;">Alamat Usaha</td>
 <td style="vertical-align: top; padding: 1.5px 0;">:</td>
 <td style="vertical-align: top; padding: 1.5px 0;">
 {{alamat_usaha}}<br/>
 Kel. Kadomas Kec. Pandeglang Kab. Pandeglang
 </td>
 </tr>
 </tbody>
 </table>

 <p style="text-align: justify; margin-bottom: 20px;">
 Demikian surat keterangan ini dibuat dengan sebenarnya agar dapat dipergunakan sebagaimana mestinya.
 </p>

 <div style="float: right; width: 250px; text-align: center; font-size: 11pt;">
 <p style="margin: 0;">Pandeglang, {{tanggal_surat}}</p>
 <p style="margin: 0 0 45px 0; font-weight: bold;">LURAH KADOMAS</p>
 <p style="margin: 0; font-weight: bold; text-decoration: underline;">{{nama_lurah}}</p>
 <p style="margin: 0;">NIP. {{nip_lurah}}</p>
 </div>
 <div style="clear: both;"></div>
</div>`;
