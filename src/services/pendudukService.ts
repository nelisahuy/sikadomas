import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { PendudukItem } from '../types';

const LOCAL_STORAGE_KEY = 'sikadomas_penduduk';

const getLocalData = (): PendudukItem[] => {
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

const saveLocalData = (items: PendudukItem[]) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
  }
};

export const pendudukService = {
  async getAll(): Promise<PendudukItem[]> {
    if (!isSupabaseConfigured()) {
      return getLocalData();
    }
    try {
      const { data, error } = await supabase
        .from('penduduk')
        .select('*')
        .order('name', { ascending: true });
      if (error) throw error;
      return (data || []).map(item => ({
        ...item,
        ...(item.data || {}),
        id: item.id
      }));
    } catch (err) {
      console.warn('[pendudukService] Supabase getAll failed, falling back to local:', err);
      return getLocalData();
    }
  },

  async create(item: PendudukItem): Promise<PendudukItem> {
    const local = getLocalData();
    const updatedLocal = [item, ...local];
    saveLocalData(updatedLocal);

    if (!isSupabaseConfigured()) {
      return item;
    }
    try {
      const { data, error } = await supabase
        .from('penduduk')
        .insert({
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
        })
        .select();
      if (error) throw error;
      return { ...data[0], ...(data[0].data || {}), id: data[0].id };
    } catch (err) {
      console.warn('[pendudukService] Supabase create failed:', err);
      return item;
    }
  },

  async update(id: string, item: PendudukItem): Promise<PendudukItem> {
    const local = getLocalData();
    const updatedLocal = local.map(x => x.id === id ? item : x);
    saveLocalData(updatedLocal);

    if (!isSupabaseConfigured()) {
      return item;
    }
    try {
      const { data, error } = await supabase
        .from('penduduk')
        .update({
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
        })
        .eq('id', id)
        .select();
      if (error) throw error;
      return { ...data[0], ...(data[0].data || {}), id: data[0].id };
    } catch (err) {
      console.warn('[pendudukService] Supabase update failed:', err);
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
      const { error } = await supabase.from('penduduk').delete().eq('id', id);
      if (error) throw error;
    } catch (err) {
      console.warn('[pendudukService] Supabase delete failed:', err);
    }
  }
};

export default pendudukService;
