import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { ArsipItem } from '../types';

const LOCAL_STORAGE_KEY = 'sikadomas_arsip';

const getLocalData = (): ArsipItem[] => {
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

const saveLocalData = (items: ArsipItem[]) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
  }
};

export const arsipService = {
  async getAll(): Promise<ArsipItem[]> {
    if (!isSupabaseConfigured()) {
      return getLocalData();
    }
    try {
      const { data, error } = await supabase
        .from('arsip')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []).map(item => ({
        ...item,
        ...(item.data || {}),
        id: item.id
      }));
    } catch (err) {
      console.warn('[arsipService] Supabase getAll failed, falling back to local:', err);
      return getLocalData();
    }
  },

  async create(item: ArsipItem): Promise<ArsipItem> {
    const local = getLocalData();
    const updatedLocal = [item, ...local];
    saveLocalData(updatedLocal);

    if (!isSupabaseConfigured()) {
      return item;
    }
    try {
      const { data, error } = await supabase
        .from('arsip')
        .insert({
          id: item.id,
          nama_lengkap: item.namaLengkap,
          nik: item.nik,
          category: item.category,
          status: item.status,
          date_created: item.dateCreated,
          data: item,
          updated_at: new Date().toISOString()
        })
        .select();
      if (error) throw error;
      return { ...data[0], ...(data[0].data || {}), id: data[0].id };
    } catch (err) {
      console.warn('[arsipService] Supabase create failed:', err);
      return item;
    }
  },

  async update(id: string, item: ArsipItem): Promise<ArsipItem> {
    const local = getLocalData();
    const updatedLocal = local.map(x => x.id === id ? item : x);
    saveLocalData(updatedLocal);

    if (!isSupabaseConfigured()) {
      return item;
    }
    try {
      const { data, error } = await supabase
        .from('arsip')
        .update({
          nama_lengkap: item.namaLengkap,
          nik: item.nik,
          category: item.category,
          status: item.status,
          date_created: item.dateCreated,
          data: item,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select();
      if (error) throw error;
      return { ...data[0], ...(data[0].data || {}), id: data[0].id };
    } catch (err) {
      console.warn('[arsipService] Supabase update failed:', err);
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
      const { error } = await supabase.from('arsip').delete().eq('id', id);
      if (error) throw error;
    } catch (err) {
      console.warn('[arsipService] Supabase delete failed:', err);
    }
  }
};

export default arsipService;
