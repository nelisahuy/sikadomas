-- ============================================================================
-- SIKADOMAS KELURAHAN APP - SUPABASE DATABASE SCHEMAS & RLS POLICIES
-- ============================================================================
-- Run this script inside your Supabase SQL Editor to completely configure
-- your relational tables, indexes, automatic updated_at triggers, and
-- Row Level Security (RLS) multi-role access policies.

-- ----------------------------------------------------------------------------
-- 1. CLEANUP PREVIOUS TRIGGERS AND FUNCTIONS (IF ANY)
-- ----------------------------------------------------------------------------
DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;

-- ----------------------------------------------------------------------------
-- 2. AUTOMATIC UPDATED_AT TRIGGER FUNCTION
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ----------------------------------------------------------------------------
-- 3. TABLE DEFINITIONS WITH AUDIT FIELDS & FOREIGN KEYS
-- ----------------------------------------------------------------------------

-- A. USERS TABLE (AUTHENTICATED SESS_USER & STAFF DIRECTORY)
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    uid TEXT UNIQUE,
    email TEXT,
    username TEXT UNIQUE,
    name TEXT,
    role TEXT DEFAULT 'Masyarakat', -- 'Administrator', 'Lurah', 'Kasi', 'Staf', 'RT', 'RW', 'Masyarakat'
    nip TEXT,
    avatar_url TEXT,
    phone TEXT,
    address TEXT,
    jabatan TEXT,
    unit_kerja TEXT,
    status TEXT DEFAULT 'Aktif',
    token TEXT,
    data JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE,
    created_by TEXT,
    updated_by TEXT
);

-- B. PENDUDUK TABLE (CITIZEN MASTER RECORDS)
CREATE TABLE IF NOT EXISTS penduduk (
    id TEXT PRIMARY KEY,
    nik TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    gender TEXT,
    rt TEXT,
    rw TEXT,
    address TEXT,
    kk_number TEXT,
    status TEXT DEFAULT 'Aktif',
    data JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE,
    created_by TEXT,
    updated_by TEXT
);

-- C. PELAYANAN TABLE (SURAT PERMOHONAN) WITH REFERENTIAL INTEGRITY (FOREIGN KEY)
CREATE TABLE IF NOT EXISTS pelayanan (
    id TEXT PRIMARY KEY,
    nomor_permohonan TEXT UNIQUE,
    nomor_surat TEXT,
    penduduk_id TEXT REFERENCES penduduk(id) ON DELETE SET NULL,
    nik TEXT,
    nama TEXT,
    status TEXT DEFAULT 'Menunggu', -- 'Menunggu', 'Diproses', 'Selesai', 'Ditolak'
    tahapan TEXT DEFAULT 'Verifikasi Berkas',
    jenis_surat TEXT,
    date_requested TEXT,
    data JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE,
    created_by TEXT,
    updated_by TEXT
);

-- D. ARSIP TABLE (DIGITAL DOCUMENT ARCHIVES)
CREATE TABLE IF NOT EXISTS arsip (
    id TEXT PRIMARY KEY,
    nama_lengkap TEXT,
    nik TEXT,
    category TEXT,
    status TEXT,
    date_created TEXT,
    data JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE,
    created_by TEXT,
    updated_by TEXT
);

-- E. AGENDA TABLE (TOWN HALL / OFFICE SCHEDULE EVENTS)
CREATE TABLE IF NOT EXISTS agenda (
    id TEXT PRIMARY KEY,
    title TEXT,
    category TEXT,
    date TEXT,
    time TEXT,
    data JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE,
    created_by TEXT,
    updated_by TEXT
);

-- F. KELEMBAGAAN TABLE (ORGANIZATION AND NEIGHBORHOOD ROSTERS)
CREATE TABLE IF NOT EXISTS kelembagaan (
    id TEXT PRIMARY KEY,
    name TEXT,
    category TEXT,
    position TEXT,
    rw TEXT,
    rt TEXT,
    status TEXT DEFAULT 'Aktif',
    data JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE,
    created_by TEXT,
    updated_by TEXT
);

-- G. KEPEGAWAIAN TABLE (KELURAHAN WORKFORCE DIRECTORY)
CREATE TABLE IF NOT EXISTS kepegawaian (
    id TEXT PRIMARY KEY,
    name TEXT,
    nip TEXT UNIQUE,
    jabatan TEXT,
    status TEXT DEFAULT 'Aktif',
    data JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE,
    created_by TEXT,
    updated_by TEXT
);

-- H. AUDIT LOGS TABLE
CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    user_name TEXT,
    action TEXT,
    status TEXT,
    timestamp TEXT,
    data JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- I. ACTIVITY LOGS TABLE (DETAILED MUTATION TRACING FOR COMPLIANCE)
CREATE TABLE IF NOT EXISTS activity_logs (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    username TEXT,
    action TEXT, -- 'CREATE', 'UPDATE', 'DELETE'
    table_name TEXT,
    record_id TEXT,
    old_data JSONB,
    new_data JSONB,
    ip_address TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- J. APP CONFIG TABLE (SYSTEM METADATA & PARAMS)
CREATE TABLE IF NOT EXISTS app_config (
    id TEXT PRIMARY KEY,
    data JSONB DEFAULT '{}'::jsonb,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 4. HIGH-PERFORMANCE DATABASE INDEXES
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_penduduk_nik ON penduduk(nik);
CREATE INDEX IF NOT EXISTS idx_pelayanan_status ON pelayanan(status);
CREATE INDEX IF NOT EXISTS idx_pelayanan_nomor ON pelayanan(nomor_surat);
CREATE INDEX IF NOT EXISTS idx_pelayanan_permohonan ON pelayanan(nomor_permohonan);
CREATE INDEX IF NOT EXISTS idx_arsip_kategori ON arsip(category);
CREATE INDEX IF NOT EXISTS idx_kelembagaan_kategori ON kelembagaan(category);
CREATE INDEX IF NOT EXISTS idx_activity_table ON activity_logs(table_name);
CREATE INDEX IF NOT EXISTS idx_activity_record ON activity_logs(record_id);

-- ----------------------------------------------------------------------------
-- 5. APPLY AUTOMATIC TIMESTAMP UPDATE TRIGGERS
-- ----------------------------------------------------------------------------
CREATE TRIGGER trg_update_users BEFORE UPDATE ON users FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER trg_update_penduduk BEFORE UPDATE ON penduduk FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER trg_update_pelayanan BEFORE UPDATE ON pelayanan FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER trg_update_arsip BEFORE UPDATE ON arsip FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER trg_update_agenda BEFORE UPDATE ON agenda FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER trg_update_kelembagaan BEFORE UPDATE ON kelembagaan FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER trg_update_kepegawaian BEFORE UPDATE ON kepegawaian FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER trg_update_app_config BEFORE UPDATE ON app_config FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- ----------------------------------------------------------------------------
-- 6. ROW LEVEL SECURITY (RLS) POLICIES FOR SIKADOMAS ROLE-BASED SEGREGATION
-- ----------------------------------------------------------------------------

-- Enable Row Level Security (RLS) on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE penduduk ENABLE ROW LEVEL SECURITY;
ALTER TABLE pelayanan ENABLE ROW LEVEL SECURITY;
ALTER TABLE arsip ENABLE ROW LEVEL SECURITY;
ALTER TABLE agenda ENABLE ROW LEVEL SECURITY;
ALTER TABLE kelembagaan ENABLE ROW LEVEL SECURITY;
ALTER TABLE kepegawaian ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_config ENABLE ROW LEVEL SECURITY;

-- POLICY RULES PREMISE:
-- A. Administrators, Lurah, Kasi, and Staf (Kelurahan Staff) can select & write all citizen datasets.
-- B. RT & RW can view all citizen and service records in their specific neighborhood scopes (RT/RW matching).
-- C. Masyarakat (Public) can only query their own personal citizen details (using NIK match) or view their submitted letter requests.

-- A. USERS POLICY
CREATE POLICY "Kelurahan staff can access all users" ON users
    FOR ALL USING (
        auth.role() = 'authenticated' AND 
        (SELECT role FROM users WHERE uid = auth.uid()::text) IN ('Administrator', 'Lurah', 'Kasi', 'Staf')
    );

CREATE POLICY "Users can read their own profiles" ON users
    FOR SELECT USING (
        auth.role() = 'authenticated' AND uid = auth.uid()::text
    );

-- B. PENDUDUK POLICY
CREATE POLICY "Kelurahan staff can access all citizen records" ON penduduk
    FOR ALL USING (
        (SELECT role FROM users WHERE uid = auth.uid()::text) IN ('Administrator', 'Lurah', 'Kasi', 'Staf')
    );

CREATE POLICY "RT/RW can view citizens in their scope" ON penduduk
    FOR SELECT USING (
        (SELECT role FROM users WHERE uid = auth.uid()::text) = 'RT' AND rt = (SELECT rt FROM users WHERE uid = auth.uid()::text)
        OR
        (SELECT role FROM users WHERE uid = auth.uid()::text) = 'RW' AND rw = (SELECT rw FROM users WHERE uid = auth.uid()::text)
    );

CREATE POLICY "Citizen can view their own profile" ON penduduk
    FOR SELECT USING (
        nik = (SELECT nip FROM users WHERE uid = auth.uid()::text)
    );

-- C. PELAYANAN POLICY
CREATE POLICY "Kelurahan staff can manage all request letters" ON pelayanan
    FOR ALL USING (
        (SELECT role FROM users WHERE uid = auth.uid()::text) IN ('Administrator', 'Lurah', 'Kasi', 'Staf')
    );

CREATE POLICY "RT/RW can view letter requests in their scope" ON pelayanan
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM penduduk p 
            WHERE p.id = pelayanan.penduduk_id AND (
                ((SELECT role FROM users WHERE uid = auth.uid()::text) = 'RT' AND p.rt = (SELECT rt FROM users WHERE uid = auth.uid()::text))
                OR
                ((SELECT role FROM users WHERE uid = auth.uid()::text) = 'RW' AND p.rw = (SELECT rw FROM users WHERE uid = auth.uid()::text))
            )
        )
    );

CREATE POLICY "Citizen can view and submit their own letters" ON pelayanan
    FOR ALL USING (
        nik = (SELECT nip FROM users WHERE uid = auth.uid()::text)
    );

-- D. ARSIP POLICY
CREATE POLICY "Kelurahan staff can manage all archives" ON arsip
    FOR ALL USING (
        (SELECT role FROM users WHERE uid = auth.uid()::text) IN ('Administrator', 'Lurah', 'Kasi', 'Staf')
    );

CREATE POLICY "RT/RW can view archives in their scope" ON arsip
    FOR SELECT USING (
        (SELECT role FROM users WHERE uid = auth.uid()::text) = 'RT' AND exists(select 1 from penduduk p where p.nik = arsip.nik and p.rt = (select rt from users where uid = auth.uid()::text))
        OR
        (SELECT role FROM users WHERE uid = auth.uid()::text) = 'RW' AND exists(select 1 from penduduk p where p.nik = arsip.nik and p.rw = (select rw from users where uid = auth.uid()::text))
    );

CREATE POLICY "Citizen can view their own archives" ON arsip
    FOR SELECT USING (
        nik = (SELECT nip FROM users WHERE uid = auth.uid()::text)
    );

-- E. AGENDA POLICY (ALL AUTHENTICATED USERS CAN VIEW, STAFF CAN MANAGE)
CREATE POLICY "All users can view agenda events" ON agenda
    FOR SELECT USING (true);

CREATE POLICY "Kelurahan staff can manage agenda events" ON agenda
    FOR ALL USING (
        (SELECT role FROM users WHERE uid = auth.uid()::text) IN ('Administrator', 'Lurah', 'Kasi', 'Staf')
    );

-- F. KELEMBAGAAN POLICY (ALL AUTHENTICATED USERS CAN VIEW, STAFF CAN MANAGE)
CREATE POLICY "All users can view neighborhood rosters" ON kelembagaan
    FOR SELECT USING (true);

CREATE POLICY "Kelurahan staff can manage rosters" ON kelembagaan
    FOR ALL USING (
        (SELECT role FROM users WHERE uid = auth.uid()::text) IN ('Administrator', 'Lurah', 'Kasi', 'Staf')
    );

-- G. KEPEGAWAIAN POLICY (ALL AUTHENTICATED USERS CAN VIEW, STAFF CAN MANAGE)
CREATE POLICY "All users can view office staff" ON kepegawaian
    FOR SELECT USING (true);

CREATE POLICY "Kelurahan staff can manage workforce" ON kepegawaian
    FOR ALL USING (
        (SELECT role FROM users WHERE uid = auth.uid()::text) IN ('Administrator', 'Lurah', 'Kasi', 'Staf')
    );

-- H. AUDIT LOGS POLICY (STAFF ONLY)
CREATE POLICY "Kelurahan staff can view audit logs" ON audit_logs
    FOR SELECT USING (
        (SELECT role FROM users WHERE uid = auth.uid()::text) IN ('Administrator', 'Lurah', 'Kasi', 'Staf')
    );

CREATE POLICY "System can append audit logs" ON audit_logs
    FOR INSERT WITH CHECK (true);

-- I. ACTIVITY LOGS POLICY (ADMIN & AUDITOR ONLY)
CREATE POLICY "Only Admin can view activity trails" ON activity_logs
    FOR SELECT USING (
        (SELECT role FROM users WHERE uid = auth.uid()::text) = 'Administrator'
    );

CREATE POLICY "System can append activity logs" ON activity_logs
    FOR INSERT WITH CHECK (true);

-- J. APP CONFIG POLICY
CREATE POLICY "Everyone can read application config" ON app_config
    FOR SELECT USING (true);

CREATE POLICY "Kelurahan staff can modify application config" ON app_config
    FOR ALL USING (
        (SELECT role FROM users WHERE uid = auth.uid()::text) IN ('Administrator', 'Lurah', 'Kasi', 'Staf')
    );
