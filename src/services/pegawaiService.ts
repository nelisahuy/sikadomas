import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { KepegawaianItem } from '../types';

const LOCAL_STORAGE_KEY = 'sikadomas_kepegawaian';

const getLocalData = (): KepegawaianItem[] => {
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

const saveLocalData = (items: KepegawaianItem[]) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
  }
};

export const pegawaiService = {
  async getAll(): Promise<KepegawaianItem[]> {
    if (!isSupabaseConfigured()) {
      return getLocalData();
    }
    try {
      const { data, error } = await supabase
        .from('kepegawaian')
        .select('*')
        .order('name', { ascending: true });
      if (error) throw error;
      return (data || []).map(item => ({
        ...item,
        ...(item.data || {}),
        id: item.id
      }));
    } catch (err) {
      console.warn('[pegawaiService] Supabase getAll failed, falling back to local:', err);
      return getLocalData();
    }
  },

  async create(item: KepegawaianItem): Promise<KepegawaianItem> {
    const local = getLocalData();
    const updatedLocal = [item, ...local];
    saveLocalData(updatedLocal);

    if (!isSupabaseConfigured()) {
      return item;
    }
    try {
      const { data, error } = await supabase
        .from('kepegawaian')
        .insert({
          id: item.id,
          name: item.name,
          nip: item.nip,
          jabatan: item.jabatan,
          status: item.status,
          data: item,
          updated_at: new Date().toISOString()
        })
        .select();
      if (error) throw error;
      return { ...data[0], ...(data[0].data || {}), id: data[0].id };
    } catch (err) {
      console.warn('[pegawaiService] Supabase create failed:', err);
      return item;
    }
  },

  async update(id: string, item: KepegawaianItem): Promise<KepegawaianItem> {
    const local = getLocalData();
    const updatedLocal = local.map(x => x.id === id ? item : x);
    saveLocalData(updatedLocal);

    if (!isSupabaseConfigured()) {
      return item;
    }
    try {
      const { data, error } = await supabase
        .from('kepegawaian')
        .update({
          name: item.name,
          nip: item.nip,
          jabatan: item.jabatan,
          status: item.status,
          data: item,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select();
      if (error) throw error;
      return { ...data[0], ...(data[0].data || {}), id: data[0].id };
    } catch (err) {
      console.warn('[pegawaiService] Supabase update failed:', err);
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
      const { error } = await supabase.from('kepegawaian').delete().eq('id', id);
      if (error) throw error;
    } catch (err) {
      console.warn('[pegawaiService] Supabase delete failed:', err);
    }
  }
};

export default pegawaiService;
