import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { PelayananItem } from '../types';

const LOCAL_STORAGE_KEY = 'sikadomas_pelayanan';

const getLocalData = (): PelayananItem[] => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
  }
  return [];
};

const saveLocalData = (items: PelayananItem[]) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
  }
};

export const pelayananService = {
  async getAll(): Promise<PelayananItem[]> {
    if (!isSupabaseConfigured()) {
      return getLocalData();
    }
    try {
      const { data, error } = await supabase
        .from('pelayanan')
        .select('*')
        .order('date_requested', { ascending: false });
      if (error) throw error;
      return (data || []).map(item => ({
        ...item,
        ...(item.data || {}),
        id: item.id
      }));
    } catch (err) {
      console.warn('[pelayananService] Supabase getAll failed, falling back to local:', err);
      return getLocalData();
    }
  },

  async create(item: PelayananItem): Promise<PelayananItem> {
    const local = getLocalData();
    const updatedLocal = [item, ...local];
    saveLocalData(updatedLocal);

    if (!isSupabaseConfigured()) {
      return item;
    }
    try {
      const { data, error } = await supabase
        .from('pelayanan')
        .insert({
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
        })
        .select();
      if (error) throw error;
      return { ...data[0], ...(data[0].data || {}), id: data[0].id };
    } catch (err) {
      console.warn('[pelayananService] Supabase create failed:', err);
      return item;
    }
  },

  async update(id: string, item: PelayananItem): Promise<PelayananItem> {
    const local = getLocalData();
    const updatedLocal = local.map(x => x.id === id ? item : x);
    saveLocalData(updatedLocal);

    if (!isSupabaseConfigured()) {
      return item;
    }
    try {
      const { data, error } = await supabase
        .from('pelayanan')
        .update({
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
        })
        .eq('id', id)
        .select();
      if (error) throw error;
      return { ...data[0], ...(data[0].data || {}), id: data[0].id };
    } catch (err) {
      console.warn('[pelayananService] Supabase update failed:', err);
      return item;
    }
  },

  async delete(id: string): Promise<void> {
    const local = getLocalData();
    const updatedLocal = local.filter(x => x.id !== id);
    saveLocalData(updatedLocal);

    if (!isSupabaseConfigured()) {
      return;
    }
    try {
      const { error } = await supabase.from('pelayanan').delete().eq('id', id);
      if (error) throw error;
    } catch (err) {
      console.warn('[pelayananService] Supabase delete failed:', err);
    }
  }
};

export default pelayananService;
