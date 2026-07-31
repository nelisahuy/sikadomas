import { supabase } from '../lib/supabaseClient';
import { 
  ApiResponse,
  ArsipItem, 
  PendudukItem, 
  KelembagaanItem, 
  KepegawaianItem, 
  PelayananItem, 
  AgendaItem,
  UserSession,
  AppConfig,
  ActivityItem,
  NotificationItem
} from '../types';

/**
 * Helper to wrap standard Supabase response into our unified SIKADOMAS ApiResponse format
 */
const wrapResponse = <T>(success: boolean, data: T, message?: string, status = 200): ApiResponse<T> => {
  return {
    success,
    data,
    message,
    status
  };
};

export const supabaseClientService = {
  /**
   * Fetch all application datasets in a single bundle (direct replacements of /api/data/all)
   */
  async getAllLiveBundle(): Promise<ApiResponse<any>> {
    try {
      const [
        { data: configData },
        { data: agendaData },
        { data: kelembagaanData },
        { data: kepegawaianData },
        { data: pendudukData },
        { data: usersData },
        { data: arsipData },
        { data: pelayananData }
      ] = await Promise.all([
        supabase.from('app_config').select('*'),
        supabase.from('agenda').select('*'),
        supabase.from('kelembagaan').select('*'),
        supabase.from('kepegawaian').select('*'),
        supabase.from('penduduk').select('*'),
        supabase.from('users').select('*'),
        supabase.from('arsip').select('*'),
        supabase.from('pelayanan').select('*')
      ]);

      // Extract config
      let appConfigObj = {};
      if (configData && configData.length > 0) {
        appConfigObj = configData[0].data || {};
      }

      // Map helper: Extract native fields or parse JSON fallback
      const mapItem = (item: any) => ({
        ...item,
        ...(item.data || {})
      });

      return wrapResponse(true, {
        penduduk: (pendudukData || []).map(mapItem),
        pelayanan: (pelayananData || []).map(mapItem),
        arsip: (arsipData || []).map(mapItem),
        agenda: (agendaData || []).map(mapItem),
        kelembagaan: (kelembagaanData || []).map(mapItem),
        kepegawaian: (kepegawaianData || []).map(mapItem),
        appConfig: appConfigObj,
        users: (usersData || []).map(mapItem)
      });
    } catch (error: any) {
      console.error('[SUPABASE SERVICE] getAllLiveBundle failed:', error);
      return wrapResponse(false, null, error.message || 'Gagal mengambil data dari Supabase.');
    }
  },

  // ============================================================================
  // PENDUDUK CRUD
  // ============================================================================
  async getPenduduk(): Promise<ApiResponse<PendudukItem[]>> {
    const { data, error } = await supabase.from('penduduk').select('*');
    if (error) throw error;
    return wrapResponse(true, (data || []).map(item => ({ ...item, ...(item.data || {}) })));
  },

  async savePenduduk(item: PendudukItem): Promise<ApiResponse<any>> {
    const { data, error } = await supabase.from('penduduk').insert({
      id: item.id,
      nik: item.nik,
      name: item.name,
      gender: item.gender,
      rt: item.rt,
      rw: item.rw,
      address: item.address,
      kk_number: item.kkNumber,
      status: item.status,
      data: item,
      updated_at: new Date().toISOString()
    }).select();
    if (error) throw error;
    return wrapResponse(true, data);
  },

  async updatePenduduk(id: string, item: PendudukItem): Promise<ApiResponse<any>> {
    const { data, error } = await supabase.from('penduduk').update({
      nik: item.nik,
      name: item.name,
      gender: item.gender,
      rt: item.rt,
      rw: item.rw,
      address: item.address,
      kk_number: item.kkNumber,
      status: item.status,
      data: item,
      updated_at: new Date().toISOString()
    }).eq('id', id).select();
    if (error) throw error;
    return wrapResponse(true, data);
  },

  async deletePenduduk(id: string): Promise<ApiResponse<any>> {
    const { data, error } = await supabase.from('penduduk').delete().eq('id', id).select();
    if (error) throw error;
    return wrapResponse(true, data);
  },

  // ============================================================================
  // PELAYANAN CRUD
  // ============================================================================
  async getPelayanan(): Promise<ApiResponse<PelayananItem[]>> {
    const { data, error } = await supabase.from('pelayanan').select('*');
    if (error) throw error;
    return wrapResponse(true, (data || []).map(item => ({ ...item, ...(item.data || {}) })));
  },

  async savePelayanan(item: PelayananItem): Promise<ApiResponse<any>> {
    const { data, error } = await supabase.from('pelayanan').insert({
      id: item.id,
      nomor_permohonan: item.nomorPermohonan,
      nomor_surat: item.nomorSurat,
      penduduk_id: item.pendudukId,
      nik: item.nik,
      nama: item.nama,
      status: item.status,
      tahapan: item.tahapan,
      jenis_surat: item.jenisSurat,
      date_requested: item.dateRequested,
      data: item,
      updated_at: new Date().toISOString()
    }).select();
    if (error) throw error;
    return wrapResponse(true, data);
  },

  async updatePelayanan(id: string, item: PelayananItem): Promise<ApiResponse<any>> {
    const { data, error } = await supabase.from('pelayanan').update({
      nomor_permohonan: item.nomorPermohonan,
      nomor_surat: item.nomorSurat,
      penduduk_id: item.pendudukId,
      nik: item.nik,
      nama: item.nama,
      status: item.status,
      tahapan: item.tahapan,
      jenis_surat: item.jenisSurat,
      date_requested: item.dateRequested,
      data: item,
      updated_at: new Date().toISOString()
    }).eq('id', id).select();
    if (error) throw error;
    return wrapResponse(true, data);
  },

  async deletePelayanan(id: string): Promise<ApiResponse<any>> {
    const { data, error } = await supabase.from('pelayanan').delete().eq('id', id).select();
    if (error) throw error;
    return wrapResponse(true, data);
  },

  // ============================================================================
  // ARSIP CRUD
  // ============================================================================
  async getArsip(): Promise<ApiResponse<ArsipItem[]>> {
    const { data, error } = await supabase.from('arsip').select('*');
    if (error) throw error;
    return wrapResponse(true, (data || []).map(item => ({ ...item, ...(item.data || {}) })));
  },

  async saveArsip(item: ArsipItem): Promise<ApiResponse<any>> {
    const { data, error } = await supabase.from('arsip').insert({
      id: item.id,
      nama_lengkap: item.namaLengkap,
      nik: item.nik,
      category: item.category,
      status: item.status,
      date_created: item.dateCreated,
      data: item,
      updated_at: new Date().toISOString()
    }).select();
    if (error) throw error;
    return wrapResponse(true, data);
  },

  async updateArsip(id: string, item: ArsipItem): Promise<ApiResponse<any>> {
    const { data, error } = await supabase.from('arsip').update({
      nama_lengkap: item.namaLengkap,
      nik: item.nik,
      category: item.category,
      status: item.status,
      date_created: item.dateCreated,
      data: item,
      updated_at: new Date().toISOString()
    }).eq('id', id).select();
    if (error) throw error;
    return wrapResponse(true, data);
  },

  async deleteArsip(id: string): Promise<ApiResponse<any>> {
    const { data, error } = await supabase.from('arsip').delete().eq('id', id).select();
    if (error) throw error;
    return wrapResponse(true, data);
  },

  // ============================================================================
  // AGENDA CRUD
  // ============================================================================
  async getAgenda(): Promise<ApiResponse<AgendaItem[]>> {
    const { data, error } = await supabase.from('agenda').select('*');
    if (error) throw error;
    return wrapResponse(true, (data || []).map(item => ({ ...item, ...(item.data || {}) })));
  },

  async saveAgenda(item: AgendaItem): Promise<ApiResponse<any>> {
    const { data, error } = await supabase.from('agenda').insert({
      id: item.id,
      title: item.title,
      category: item.category,
      date: item.date,
      time: item.time,
      data: item,
      updated_at: new Date().toISOString()
    }).select();
    if (error) throw error;
    return wrapResponse(true, data);
  },

  async updateAgenda(id: string, item: AgendaItem): Promise<ApiResponse<any>> {
    const { data, error } = await supabase.from('agenda').update({
      title: item.title,
      category: item.category,
      date: item.date,
      time: item.time,
      data: item,
      updated_at: new Date().toISOString()
    }).eq('id', id).select();
    if (error) throw error;
    return wrapResponse(true, data);
  },

  async deleteAgenda(id: string): Promise<ApiResponse<any>> {
    const { data, error } = await supabase.from('agenda').delete().eq('id', id).select();
    if (error) throw error;
    return wrapResponse(true, data);
  },

  // ============================================================================
  // KELEMBAGAAN CRUD
  // ============================================================================
  async getKelembagaan(): Promise<ApiResponse<KelembagaanItem[]>> {
    const { data, error } = await supabase.from('kelembagaan').select('*');
    if (error) throw error;
    return wrapResponse(true, (data || []).map(item => ({ ...item, ...(item.data || {}) })));
  },

  async saveKelembagaan(item: KelembagaanItem): Promise<ApiResponse<any>> {
    const { data, error } = await supabase.from('kelembagaan').insert({
      id: item.id,
      name: item.name,
      category: item.category,
      position: item.position,
      rw: item.rw,
      rt: item.rt,
      status: item.status,
      data: item,
      updated_at: new Date().toISOString()
    }).select();
    if (error) throw error;
    return wrapResponse(true, data);
  },

  async updateKelembagaan(id: string, item: KelembagaanItem): Promise<ApiResponse<any>> {
    const { data, error } = await supabase.from('kelembagaan').update({
      name: item.name,
      category: item.category,
      position: item.position,
      rw: item.rw,
      rt: item.rt,
      status: item.status,
      data: item,
      updated_at: new Date().toISOString()
    }).eq('id', id).select();
    if (error) throw error;
    return wrapResponse(true, data);
  },

  async deleteKelembagaan(id: string): Promise<ApiResponse<any>> {
    const { data, error } = await supabase.from('kelembagaan').delete().eq('id', id).select();
    if (error) throw error;
    return wrapResponse(true, data);
  },

  // ============================================================================
  // KEPEGAWAIAN CRUD
  // ============================================================================
  async getKepegawaian(): Promise<ApiResponse<KepegawaianItem[]>> {
    const { data, error } = await supabase.from('kepegawaian').select('*');
    if (error) throw error;
    return wrapResponse(true, (data || []).map(item => ({ ...item, ...(item.data || {}) })));
  },

  async saveKepegawaian(item: KepegawaianItem): Promise<ApiResponse<any>> {
    const { data, error } = await supabase.from('kepegawaian').insert({
      id: item.id,
      name: item.name,
      nip: item.nip,
      jabatan: item.jabatan,
      status: item.status,
      data: item,
      updated_at: new Date().toISOString()
    }).select();
    if (error) throw error;
    return wrapResponse(true, data);
  },

  async updateKepegawaian(id: string, item: KepegawaianItem): Promise<ApiResponse<any>> {
    const { data, error } = await supabase.from('kepegawaian').update({
      name: item.name,
      nip: item.nip,
      jabatan: item.jabatan,
      status: item.status,
      data: item,
      updated_at: new Date().toISOString()
    }).eq('id', id).select();
    if (error) throw error;
    return wrapResponse(true, data);
  },

  async deleteKepegawaian(id: string): Promise<ApiResponse<any>> {
    const { data, error } = await supabase.from('kepegawaian').delete().eq('id', id).select();
    if (error) throw error;
    return wrapResponse(true, data);
  },

  // ============================================================================
  // APP CONFIG
  // ============================================================================
  async getConfig(): Promise<ApiResponse<AppConfig | null>> {
    const { data, error } = await supabase.from('app_config').select('*');
    if (error) throw error;
    if (data && data.length > 0) {
      return wrapResponse(true, data[0].data || null);
    }
    return wrapResponse(true, null);
  },

  async saveConfig(config: AppConfig): Promise<ApiResponse<any>> {
    const { data, error } = await supabase.from('app_config').upsert({
      id: 'default',
      data: config,
      updated_at: new Date().toISOString()
    }).select();
    if (error) throw error;
    return wrapResponse(true, data);
  },

  // ============================================================================
  // USERS CRUD
  // ============================================================================
  async getUsers(): Promise<ApiResponse<UserSession[]>> {
    const { data, error } = await supabase.from('users').select('*');
    if (error) throw error;
    return wrapResponse(true, (data || []).map(item => ({ ...item, ...(item.data || {}) })));
  },

  async saveUser(user: UserSession): Promise<ApiResponse<any>> {
    const { data, error } = await supabase.from('users').insert({
      id: user.id,
      email: user.email,
      username: user.username,
      name: user.name,
      role: user.role,
      nip: user.nip,
      avatar_url: user.avatarUrl,
      status: user.status,
      data: user
    }).select();
    if (error) throw error;
    return wrapResponse(true, data);
  },

  async updateUser(id: string, user: UserSession): Promise<ApiResponse<any>> {
    const { data, error } = await supabase.from('users').update({
      email: user.email,
      username: user.username,
      name: user.name,
      role: user.role,
      nip: user.nip,
      avatar_url: user.avatarUrl,
      status: user.status,
      data: user
    }).eq('id', id).select();
    if (error) throw error;
    return wrapResponse(true, data);
  },

  async deleteUser(id: string): Promise<ApiResponse<any>> {
    const { data, error } = await supabase.from('users').delete().eq('id', id).select();
    if (error) throw error;
    return wrapResponse(true, data);
  },

  // ============================================================================
  // REAL-TIME POSTGRES LISTENERS (Supabase Realtime instead of EventSource)
  // ============================================================================
  subscribeLiveEvents(onEvent: () => void): () => void {
    if (typeof window === 'undefined') {
      return () => {};
    }

    const channel = supabase
      .channel('sikadomas-realtime-sync')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public'
        },
        () => {
          console.log('[SUPABASE REALTIME] Detected data change, triggering refresh...');
          onEvent();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }
};

export default supabaseClientService;
