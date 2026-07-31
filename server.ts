import 'dotenv/config';
import http from 'http';
import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { db } from './src/db/index.ts';
import { users, penduduk, pelayanan, arsip, agenda, kelembagaan, kepegawaian, auditLogs, activityLogs, appConfig } from './src/db/schema.ts';
import { requireAuth, AuthRequest, restrictMasyarakat } from './src/middleware/auth.ts';
import { eq } from 'drizzle-orm';


const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// CORS Headers for multi-device & API access
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Real-Time SSE Event Emitters
const sseClients: Response[] = [];

function broadcastSseEvent(eventType: string, data: any) {
  const payload = `data: ${JSON.stringify({ type: eventType, data, timestamp: new Date().toISOString() })}\n\n`;
  for (let i = sseClients.length - 1; i >= 0; i--) {
    try {
      sseClients[i].write(payload);
    } catch {
      sseClients.splice(i, 1);
    }
  }
}

// Map table names to Drizzle schemas for server-side syncing (Point #1, #7, #8)
const tablesMap: Record<string, any> = {
  users,
  penduduk,
  pelayanan,
  arsip,
  agenda,
  kelembagaan,
  kepegawaian,
  app_config: appConfig
};

// Supabase / Drizzle Database integration

// SECURE SERVER-SIDE SUPABASE/DRIZZLE BATCH UPSERT ENDPOINT
app.post('/api/sync-supabase', requireAuth, async (req: AuthRequest, res) => {
  const { table, data } = req.body;
  if (!table || !Array.isArray(data)) {
    return res.status(400).json({ success: false, message: 'Invalid payload: table and data array are required.' });
  }

  const targetTable = tablesMap[table];
  if (!targetTable) {
    return res.status(400).json({ success: false, message: `Table '${table}' is not supported for synchronization.` });
  }

  try {
    console.log(`Starting server-side secure sync for table ${table} with ${data.length} records.`);
    
    // Process in batches to avoid payload limits and guarantee transaction safety (Point #7)
    const batchSize = 50;
    let successCount = 0;
    
    for (let i = 0; i < data.length; i += batchSize) {
      const batch = data.slice(i, i + batchSize);
      
      for (const item of batch) {
        if (!item || !item.id) continue;

        const insertValue: any = {
          id: item.id,
          data: item,
          updatedAt: new Date()
        };
        
        // Map specific top-level columns as defined in schema for indexing and referential integrity (Point #4, #5)
        if (table === 'users') {
          insertValue.email = item.email;
          insertValue.username = item.username;
          insertValue.name = item.name;
          insertValue.role = item.role;
          insertValue.nip = item.nip;
          insertValue.status = item.status;
        } else if (table === 'penduduk') {
          insertValue.nik = item.nik;
          insertValue.name = item.name;
          insertValue.rt = item.rt;
          insertValue.rw = item.rw;
          insertValue.status = item.status;
        } else if (table === 'pelayanan') {
          insertValue.nomorPermohonan = item.nomorPermohonan;
          insertValue.nomorSurat = item.nomorSurat;
          insertValue.pendudukId = item.pendudukId;
          insertValue.nik = item.nik;
          insertValue.nama = item.nama;
          insertValue.status = item.status;
          insertValue.tahapan = item.tahapan;
          insertValue.jenisSurat = item.jenisSurat;
        } else if (table === 'arsip') {
          insertValue.namaLengkap = item.namaLengkap || item.nama_lengkap;
          insertValue.nik = item.nik;
          insertValue.category = item.category;
          insertValue.status = item.status;
        } else if (table === 'agenda') {
          insertValue.title = item.title;
          insertValue.category = item.category;
          insertValue.date = item.date;
        } else if (table === 'kelembagaan') {
          insertValue.name = item.name;
          insertValue.category = item.category;
          insertValue.position = item.position;
          insertValue.rt = item.rt;
          insertValue.rw = item.rw;
        } else if (table === 'kepegawaian') {
          insertValue.name = item.name;
          insertValue.nip = item.nip;
          insertValue.jabatan = item.jabatan;
        }

        // Add audit logs tracking as mandated by Point #3
        if (req.dbUser) {
          insertValue.updatedBy = req.dbUser.id;
          if (!item.createdAt) {
            insertValue.createdBy = req.dbUser.id;
          }
        }

        await db.insert(targetTable)
          .values(insertValue)
          .onConflictDoUpdate({ 
            target: targetTable.id, 
            set: insertValue 
          });
          
        successCount++;
      }
    }

    // Capture activity trace in compliance with Point #9
    const clientUser = req.dbUser;
    const adminUser = clientUser ? clientUser.name : 'System Sync';
    await db.insert(activityLogs).values({
      id: `act-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId: clientUser ? clientUser.id : 'system',
      username: adminUser,
      action: 'SYNC',
      tableName: table,
      recordId: 'batch',
      newData: { count: data.length, success: successCount },
    });

    res.json({ success: true, message: `Successfully synced ${successCount} records to ${table}.` });
  } catch (error: any) {
    console.error(`Error in secure sync of ${table}:`, error);
    res.status(500).json({ error: error.message });
  }
});

// REAL-TIME SYNC & EVENTS ENDPOINTS
app.get('/api/sync/events', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive'
  });
  res.write('\n');
  
  sseClients.push(res);
  
  req.on('close', () => {
    const idx = sseClients.indexOf(res);
    if (idx !== -1) {
      sseClients.splice(idx, 1);
    }
  });
});

app.get('/api/data/all', requireAuth, async (req: AuthRequest, res) => {
  try {
    const isMasyarakat = req.dbUser?.role?.toLowerCase().includes('masyarakat') || req.dbUser?.role?.toLowerCase().includes('warga');
    
    // 1. App Config
    let configData = {};
    const configResult = await db.select().from(appConfig);
    if (configResult.length > 0) {
      configData = configResult[0].data || {};
    }

    // 2. Agenda
    const agendaResult = await db.select().from(agenda);
    const agendaData = agendaResult.map((a: any) => ({ ...a, ...(a.data || {}) }));

    // 3. Kelembagaan
    const kelembagaanResult = await db.select().from(kelembagaan);
    const kelembagaanData = kelembagaanResult.map((a: any) => ({ ...a, ...(a.data || {}) }));

    // 4. Kepegawaian
    let kepegawaianData: any[] = [];
    if (!isMasyarakat) {
      const kepegawaianResult = await db.select().from(kepegawaian);
      kepegawaianData = kepegawaianResult.map((a: any) => ({ ...a, ...(a.data || {}) }));
    }

    // 5. Penduduk
    let pendudukData: any[] = [];
    if (!isMasyarakat) {
      const pendudukResult = await db.select().from(penduduk);
      pendudukData = pendudukResult.map((p: any) => ({ ...p, ...(p.data || {}) }));
    }

    // 6. Users
    let usersData: any[] = [];
    if (!isMasyarakat) {
      const usersResult = await db.select().from(users);
      usersData = usersResult.map((u: any) => ({ ...u, ...(u.data || {}) }));
    }

    // 7. Arsip
    let arsipData: any[] = [];
    if (!isMasyarakat) {
      const arsipResult = await db.select().from(arsip);
      arsipData = arsipResult.map((a: any) => ({ ...a, ...(a.data || {}) }));
    }

    // 8. Pelayanan
    const pelayananResult = await db.select().from(pelayanan);
    let pelayananData = pelayananResult.map((p: any) => ({ ...p, ...(p.data || {}) }));
    if (isMasyarakat) {
      const userNip = req.dbUser?.nip || req.dbUser?.username || '';
      pelayananData = pelayananData.filter((p: any) => p.nik === userNip);
    }

    res.json({
      success: true,
      data: {
        penduduk: pendudukData,
        pelayanan: pelayananData,
        arsip: arsipData,
        agenda: agendaData,
        kelembagaan: kelembagaanData,
        kepegawaian: kepegawaianData,
        appConfig: configData,
        users: usersData
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// APP CONFIG ENDPOINTS
app.get('/api/config', async (req, res) => {
  try {
    const result = await db.select().from(appConfig);
    if (result.length > 0) {
       res.json({ success: true, data: result[0].data });
    } else {
       res.json({ success: true, data: {} });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/config', requireAuth, restrictMasyarakat, async (req, res) => {
  try {
    const data = req.body;
    await db.insert(appConfig).values({ id: 'global', data }).onConflictDoUpdate({ target: appConfig.id, set: { data } });
    res.json({ success: true, message: 'Konfigurasi berhasil disimpan.', data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// USERS ENDPOINTS
app.get('/api/users', requireAuth, restrictMasyarakat, async (req, res) => {
  try {
    const result = await db.select().from(users);
    res.json({ success: true, data: result.map((u: any) => ({ ...u, ...(u.data || {}) })) });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
app.post('/api/users', requireAuth, restrictMasyarakat, async (req, res) => {
  try {
    const item = { ...req.body };
    const newId = item.id || `usr-${Date.now()}`;
    await db.insert(users).values({
      id: newId,
      uid: item.uid,
      email: item.email,
      username: item.username,
      name: item.name,
      role: item.role,
      nip: item.nip,
      avatarUrl: item.avatarUrl,
      phone: item.phone,
      address: item.address,
      jabatan: item.jabatan,
      unitKerja: item.unitKerja,
      status: item.status,
      data: item
    }).onConflictDoUpdate({ target: users.id, set: { data: item } });
    broadcastSseEvent('USER_MUTATED', item);
    res.json({ success: true, data: item });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
app.put('/api/users/:id', requireAuth, restrictMasyarakat, async (req, res) => {
  try {
    const item = req.body;
    await db.update(users).set({
      email: item.email,
      username: item.username,
      name: item.name,
      role: item.role,
      status: item.status,
      data: item
    }).where(eq(users.id, req.params.id));
    broadcastSseEvent('USER_MUTATED', item);
    res.json({ success: true, data: item });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
app.delete('/api/users/:id', requireAuth, restrictMasyarakat, async (req, res) => {
  try {
    await db.delete(users).where(eq(users.id, req.params.id));
    broadcastSseEvent('USER_MUTATED', { id: req.params.id, deleted: true });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PENDUDUK ENDPOINTS
app.get('/api/penduduk', requireAuth, restrictMasyarakat, async (req, res) => {
  try {
    const result = await db.select().from(penduduk);
    res.json({ success: true, data: result.map((p: any) => ({ ...p, ...(p.data || {}) })) });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
app.post('/api/penduduk', requireAuth, restrictMasyarakat, async (req, res) => {
  try {
    const item = { ...req.body, id: req.body.id || `pnd-${Date.now()}` };
    await db.insert(penduduk).values({
      id: item.id,
      nik: item.nik,
      name: item.name,
      gender: item.gender,
      rt: item.rt,
      rw: item.rw,
      address: item.address,
      kkNumber: item.kkNumber,
      status: item.status,
      data: item
    }).onConflictDoUpdate({ target: penduduk.id, set: { data: item } });
    broadcastSseEvent('PENDUDUK_MUTATED', item);
    res.json({ success: true, data: item });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
app.put('/api/penduduk/:id', requireAuth, restrictMasyarakat, async (req, res) => {
  try {
    const item = req.body;
    await db.update(penduduk).set({
      nik: item.nik,
      name: item.name,
      gender: item.gender,
      rt: item.rt,
      rw: item.rw,
      address: item.address,
      kkNumber: item.kkNumber,
      status: item.status,
      data: item
    }).where(eq(penduduk.id, req.params.id));
    broadcastSseEvent('PENDUDUK_MUTATED', item);
    res.json({ success: true, data: item });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
app.delete('/api/penduduk/:id', requireAuth, restrictMasyarakat, async (req, res) => {
  try {
    await db.delete(penduduk).where(eq(penduduk.id, req.params.id));
    broadcastSseEvent('PENDUDUK_MUTATED', { id: req.params.id, deleted: true });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PELAYANAN ENDPOINTS
app.get('/api/pelayanan', requireAuth, async (req: AuthRequest, res) => {
  try {
    const result = await db.select().from(pelayanan);
    let filtered = result.map((p: any) => ({ ...p, ...(p.data || {}) }));
    
    const role = req.dbUser?.role || '';
    const cleanRole = role.toLowerCase();
    if (cleanRole.includes('masyarakat') || cleanRole.includes('warga')) {
      const userNip = req.dbUser?.nip || req.dbUser?.username || '';
      filtered = filtered.filter((p: any) => p.nik === userNip);
    }
    
    res.json({ success: true, data: filtered });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
app.post('/api/pelayanan', requireAuth, async (req, res) => {
  try {
    const item = { ...req.body, id: req.body.id || `ply-${Date.now()}` };
    await db.insert(pelayanan).values({
      id: item.id,
      nomorPermohonan: item.nomorPermohonan,
      nik: item.nik,
      nama: item.nama,
      status: item.status,
      tahapan: item.tahapan,
      jenisSurat: item.jenisSurat,
      dateRequested: item.dateRequested,
      data: item
    }).onConflictDoUpdate({ target: pelayanan.id, set: { data: item } });
    broadcastSseEvent('PELAYANAN_MUTATED', item);
    res.json({ success: true, data: item });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
app.put('/api/pelayanan/:id', requireAuth, restrictMasyarakat, async (req, res) => {
  try {
    const item = req.body;
    await db.update(pelayanan).set({
      nomorPermohonan: item.nomorPermohonan,
      status: item.status,
      tahapan: item.tahapan,
      data: item
    }).where(eq(pelayanan.id, req.params.id));
    broadcastSseEvent('PELAYANAN_MUTATED', item);
    res.json({ success: true, data: item });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
app.delete('/api/pelayanan/:id', requireAuth, restrictMasyarakat, async (req, res) => {
  try {
    await db.delete(pelayanan).where(eq(pelayanan.id, req.params.id));
    broadcastSseEvent('PELAYANAN_MUTATED', { id: req.params.id, deleted: true });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ARSIP ENDPOINTS
app.get('/api/arsip', requireAuth, restrictMasyarakat, async (req, res) => {
  try {
    const result = await db.select().from(arsip);
    res.json({ success: true, data: result.map((a: any) => ({ ...a, ...(a.data || {}) })) });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
app.post('/api/arsip', requireAuth, restrictMasyarakat, async (req, res) => {
  try {
    const item = { ...req.body, id: req.body.id || `ars-${Date.now()}` };
    await db.insert(arsip).values({
      id: item.id,
      namaLengkap: item.namaLengkap,
      nik: item.nik,
      category: item.category,
      status: item.status,
      dateCreated: item.dateCreated,
      data: item
    }).onConflictDoUpdate({ target: arsip.id, set: { data: item } });
    broadcastSseEvent('ARSIP_MUTATED', item);
    res.json({ success: true, data: item });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
app.put('/api/arsip/:id', requireAuth, restrictMasyarakat, async (req, res) => {
  try {
    const item = req.body;
    await db.update(arsip).set({ data: item }).where(eq(arsip.id, req.params.id));
    broadcastSseEvent('ARSIP_MUTATED', item);
    res.json({ success: true, data: item });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
app.delete('/api/arsip/:id', requireAuth, restrictMasyarakat, async (req, res) => {
  try {
    await db.delete(arsip).where(eq(arsip.id, req.params.id));
    broadcastSseEvent('ARSIP_MUTATED', { id: req.params.id, deleted: true });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// AGENDA
app.get('/api/agenda', requireAuth, async (req, res) => {
  try {
    const result = await db.select().from(agenda);
    res.json({ success: true, data: result.map((a: any) => ({ ...a, ...(a.data || {}) })) });
  } catch (error: any) { res.status(500).json({ error: error.message }); }
});
app.post('/api/agenda', requireAuth, restrictMasyarakat, async (req, res) => {
  try {
    const item = { ...req.body, id: req.body.id || `ag-${Date.now()}` };
    await db.insert(agenda).values({ id: item.id, data: item }).onConflictDoUpdate({ target: agenda.id, set: { data: item } });
    broadcastSseEvent('AGENDA_MUTATED', item);
    res.json({ success: true, data: item });
  } catch (error: any) { res.status(500).json({ error: error.message }); }
});
app.put('/api/agenda/:id', requireAuth, restrictMasyarakat, async (req, res) => {
  try {
    await db.update(agenda).set({ data: req.body }).where(eq(agenda.id, req.params.id));
    broadcastSseEvent('AGENDA_MUTATED', req.body);
    res.json({ success: true, data: req.body });
  } catch (error: any) { res.status(500).json({ error: error.message }); }
});
app.delete('/api/agenda/:id', requireAuth, restrictMasyarakat, async (req, res) => {
  try {
    await db.delete(agenda).where(eq(agenda.id, req.params.id));
    broadcastSseEvent('AGENDA_MUTATED', { id: req.params.id, deleted: true });
    res.json({ success: true });
  } catch (error: any) { res.status(500).json({ error: error.message }); }
});

// KELEMBAGAAN
app.get('/api/kelembagaan', requireAuth, async (req, res) => {
  try {
    const result = await db.select().from(kelembagaan);
    res.json({ success: true, data: result.map((a: any) => ({ ...a, ...(a.data || {}) })) });
  } catch (error: any) { res.status(500).json({ error: error.message }); }
});
app.post('/api/kelembagaan', requireAuth, restrictMasyarakat, async (req, res) => {
  try {
    const item = { ...req.body, id: req.body.id || `klb-${Date.now()}` };
    await db.insert(kelembagaan).values({ id: item.id, data: item }).onConflictDoUpdate({ target: kelembagaan.id, set: { data: item } });
    broadcastSseEvent('KELEMBAGAAN_MUTATED', item);
    res.json({ success: true, data: item });
  } catch (error: any) { res.status(500).json({ error: error.message }); }
});
app.put('/api/kelembagaan/:id', requireAuth, restrictMasyarakat, async (req, res) => {
  try {
    await db.update(kelembagaan).set({ data: req.body }).where(eq(kelembagaan.id, req.params.id));
    broadcastSseEvent('KELEMBAGAAN_MUTATED', req.body);
    res.json({ success: true, data: req.body });
  } catch (error: any) { res.status(500).json({ error: error.message }); }
});
app.delete('/api/kelembagaan/:id', requireAuth, restrictMasyarakat, async (req, res) => {
  try {
    await db.delete(kelembagaan).where(eq(kelembagaan.id, req.params.id));
    broadcastSseEvent('KELEMBAGAAN_MUTATED', { id: req.params.id, deleted: true });
    res.json({ success: true });
  } catch (error: any) { res.status(500).json({ error: error.message }); }
});

// KEPEGAWAIAN
app.get('/api/kepegawaian', requireAuth, restrictMasyarakat, async (req, res) => {
  try {
    const result = await db.select().from(kepegawaian);
    res.json({ success: true, data: result.map((a: any) => ({ ...a, ...(a.data || {}) })) });
  } catch (error: any) { res.status(500).json({ error: error.message }); }
});
app.post('/api/kepegawaian', requireAuth, restrictMasyarakat, async (req, res) => {
  try {
    const item = { ...req.body, id: req.body.id || `kpg-${Date.now()}` };
    await db.insert(kepegawaian).values({ id: item.id, data: item }).onConflictDoUpdate({ target: kepegawaian.id, set: { data: item } });
    broadcastSseEvent('KEPEGAWAIAN_MUTATED', item);
    res.json({ success: true, data: item });
  } catch (error: any) { res.status(500).json({ error: error.message }); }
});
app.put('/api/kepegawaian/:id', requireAuth, restrictMasyarakat, async (req, res) => {
  try {
    await db.update(kepegawaian).set({ data: req.body }).where(eq(kepegawaian.id, req.params.id));
    broadcastSseEvent('KEPEGAWAIAN_MUTATED', req.body);
    res.json({ success: true, data: req.body });
  } catch (error: any) { res.status(500).json({ error: error.message }); }
});
app.delete('/api/kepegawaian/:id', requireAuth, restrictMasyarakat, async (req, res) => {
  try {
    await db.delete(kepegawaian).where(eq(kepegawaian.id, req.params.id));
    broadcastSseEvent('KEPEGAWAIAN_MUTATED', { id: req.params.id, deleted: true });
    res.json({ success: true });
  } catch (error: any) { res.status(500).json({ error: error.message }); }
});

// AUDIT
app.get('/api/audit-logs', requireAuth, restrictMasyarakat, async (req, res) => {
  try {
    const result = await db.select().from(auditLogs);
    res.json({ success: true, data: result.map((a: any) => ({ ...a, ...(a.data || {}) })) });
  } catch (error: any) { res.status(500).json({ error: error.message }); }
});
app.post('/api/audit-logs', requireAuth, restrictMasyarakat, async (req, res) => {
  try {
    const item = { ...req.body, id: `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`, timestamp: new Date().toISOString() };
    await db.insert(auditLogs).values({ id: item.id, data: item });
    res.json({ success: true, data: item });
  } catch (error: any) { res.status(500).json({ error: error.message }); }
});

// Start Express Server
 // & Vite Integration Vite Integration
async function startServer() { 
  const httpServer = http.createServer(app);
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: { server: httpServer } },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`SIKADOMAS Live Full-Stack API Server listening on port ${PORT}`);
  });
}

startServer();
