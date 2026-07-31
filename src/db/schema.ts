import { pgTable, text, timestamp, boolean, jsonb, integer, index } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: text('id').primaryKey(),
  uid: text('uid').unique(),
  email: text('email'),
  username: text('username'),
  name: text('name'),
  role: text('role'),
  nip: text('nip'),
  avatarUrl: text('avatar_url'),
  phone: text('phone'),
  address: text('address'),
  jabatan: text('jabatan'),
  unitKerja: text('unit_kerja'),
  status: text('status'),
  token: text('token'),
  data: jsonb('data'), // Fallback for other fields
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
  deletedAt: timestamp('deleted_at'),
  createdBy: text('created_by'),
  updatedBy: text('updated_by'),
});

export const penduduk = pgTable('penduduk', {
  id: text('id').primaryKey(),
  nik: text('nik').notNull(),
  name: text('name').notNull(),
  gender: text('gender'),
  rt: text('rt'),
  rw: text('rw'),
  address: text('address'),
  kkNumber: text('kk_number'),
  status: text('status'),
  data: jsonb('data'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
  deletedAt: timestamp('deleted_at'),
  createdBy: text('created_by'),
  updatedBy: text('updated_by'),
}, (table) => ({
  nikIdx: index('idx_penduduk_nik').on(table.nik),
}));

export const pelayanan = pgTable('pelayanan', {
  id: text('id').primaryKey(),
  nomorPermohonan: text('nomor_permohonan'),
  nomorSurat: text('nomor_surat'),
  pendudukId: text('penduduk_id').references(() => penduduk.id),
  nik: text('nik'),
  nama: text('nama'),
  status: text('status'),
  tahapan: text('tahapan'),
  jenisSurat: text('jenis_surat'),
  dateRequested: text('date_requested'),
  data: jsonb('data'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
  deletedAt: timestamp('deleted_at'),
  createdBy: text('created_by'),
  updatedBy: text('updated_by'),
}, (table) => ({
  statusIdx: index('idx_pelayanan_status').on(table.status),
  nomorIdx: index('idx_pelayanan_nomor').on(table.nomorSurat),
  nomorPermohonanIdx: index('idx_pelayanan_permohonan').on(table.nomorPermohonan),
}));

export const arsip = pgTable('arsip', {
  id: text('id').primaryKey(),
  namaLengkap: text('nama_lengkap'),
  nik: text('nik'),
  category: text('category'),
  status: text('status'),
  dateCreated: text('date_created'),
  data: jsonb('data'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
  deletedAt: timestamp('deleted_at'),
  createdBy: text('created_by'),
  updatedBy: text('updated_by'),
}, (table) => ({
  categoryIdx: index('idx_arsip_kategori').on(table.category),
}));

export const agenda = pgTable('agenda', {
  id: text('id').primaryKey(),
  title: text('title'),
  category: text('category'),
  date: text('date'),
  time: text('time'),
  data: jsonb('data'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
  deletedAt: timestamp('deleted_at'),
  createdBy: text('created_by'),
  updatedBy: text('updated_by'),
});

export const kelembagaan = pgTable('kelembagaan', {
  id: text('id').primaryKey(),
  name: text('name'),
  category: text('category'),
  position: text('position'),
  rw: text('rw'),
  rt: text('rt'),
  status: text('status'),
  data: jsonb('data'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
  deletedAt: timestamp('deleted_at'),
  createdBy: text('created_by'),
  updatedBy: text('updated_by'),
}, (table) => ({
  categoryIdx: index('idx_kelembagaan_kategori').on(table.category),
}));

export const kepegawaian = pgTable('kepegawaian', {
  id: text('id').primaryKey(),
  name: text('name'),
  nip: text('nip'),
  jabatan: text('jabatan'),
  status: text('status'),
  data: jsonb('data'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
  deletedAt: timestamp('deleted_at'),
  createdBy: text('created_by'),
  updatedBy: text('updated_by'),
});

export const auditLogs = pgTable('audit_logs', {
  id: text('id').primaryKey(),
  userName: text('user_name'),
  action: text('action'),
  status: text('status'),
  timestamp: text('timestamp'),
  data: jsonb('data'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const activityLogs = pgTable('activity_logs', {
  id: text('id').primaryKey(),
  userId: text('user_id'),
  username: text('username'),
  action: text('action'), // 'CREATE', 'UPDATE', 'DELETE'
  tableName: text('table_name'),
  recordId: text('record_id'),
  oldData: jsonb('old_data'),
  newData: jsonb('new_data'),
  ipAddress: text('ip_address'),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  tableIdx: index('idx_activity_table').on(table.tableName),
  recordIdx: index('idx_activity_record').on(table.recordId),
}));

export const appConfig = pgTable('app_config', {
  id: text('id').primaryKey(),
  data: jsonb('data'),
  updatedAt: timestamp('updated_at').defaultNow(),
});
