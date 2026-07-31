import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { KelembagaanItem } from '../types';

const LOCAL_STORAGE_KEY = 'sikadomas_kelembagaan';

const getLocalData = (): KelembagaanItem[] => {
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

const saveLocalData = (items: KelembagaanItem[]) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
  }
};

export const kelembagaanService = {
  async getAll(): Promise<KelembagaanItem[]> {
    if (!isSupabaseConfigured()) {
      return getLocalData();
    }
    try {
      const { data, error } = await supabase
        .from('kelembagaan')
        .select('*')
        .order('name', { ascending: true });
      if (error) throw error;
      return (data || []).map(item => ({
        ...item,
        ...(item.data || {}),
        id: item.id
      }));
    } catch (err) {
      console.warn('[kelembagaanService] Supabase getAll failed, falling back to local:', err);
      return getLocalData();
    }
  },

  async create(item: KelembagaanItem): Promise<KelembagaanItem> {
    const local = getLocalData();
    const updatedLocal = [item, ...local];
    saveLocalData(updatedLocal);

    if (!isSupabaseConfigured()) {
      return item;
    }
    try {
      const { data, error } = await supabase
        .from('kelembagaan')
        .insert({
          id: item.id,
          name: item.name,
          category: item.category,
          position: item.position,
          rw: item.rw,
          rt: item.rt,
          status: item.status,
          data: item,
          updated_at: new Date().toISOString()
        })
        .select();
      if (error) throw error;
      return { ...data[0], ...(data[0].data || {}), id: data[0].id };
    } catch (err) {
      console.warn('[kelembagaanService] Supabase create failed:', err);
      return item;
    }
  },

  async update(id: string, item: KelembagaanItem): Promise<KelembagaanItem> {
    const local = getLocalData();
    const updatedLocal = local.map(x => x.id === id ? item : x);
    saveLocalData(updatedLocal);

    if (!isSupabaseConfigured()) {
      return item;
    }
    try {
      const { data, error } = await supabase
        .from('kelembagaan')
        .update({
          name: item.name,
          category: item.category,
          position: item.position,
          rw: item.rw,
          rt: item.rt,
          status: item.status,
          data: item,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select();
      if (error) throw error;
      return { ...data[0], ...(data[0].data || {}), id: data[0].id };
    } catch (err) {
      console.warn('[kelembagaanService] Supabase update failed:', err);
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
      const { error } = await supabase.from('kelembagaan').delete().eq('id', id);
      if (error) throw error;
    } catch (err) {
      console.warn('[kelembagaanService] Supabase delete failed:', err);
    }
  }
};

export default kelembagaanService;
