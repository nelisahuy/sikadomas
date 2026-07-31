import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { AgendaItem } from '../types';

const LOCAL_STORAGE_KEY = 'sikadomas_agenda';

const getLocalData = (): AgendaItem[] => {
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

const saveLocalData = (items: AgendaItem[]) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
  }
};

export const agendaService = {
  async getAll(): Promise<AgendaItem[]> {
    if (!isSupabaseConfigured()) {
      return getLocalData();
    }
    try {
      const { data, error } = await supabase
        .from('agenda')
        .select('*')
        .order('date', { ascending: false });
      if (error) throw error;
      return (data || []).map(item => ({
        ...item,
        ...(item.data || {}),
        id: item.id
      }));
    } catch (err) {
      console.warn('[agendaService] Supabase getAll failed, falling back to local:', err);
      return getLocalData();
    }
  },

  async create(item: AgendaItem): Promise<AgendaItem> {
    const local = getLocalData();
    const updatedLocal = [item, ...local];
    saveLocalData(updatedLocal);

    if (!isSupabaseConfigured()) {
      return item;
    }
    try {
      const { data, error } = await supabase
        .from('agenda')
        .insert({
          id: item.id,
          title: item.title,
          category: item.category,
          date: item.date,
          time: item.time,
          data: item,
          updated_at: new Date().toISOString()
        })
        .select();
      if (error) throw error;
      return { ...data[0], ...(data[0].data || {}), id: data[0].id };
    } catch (err) {
      console.warn('[agendaService] Supabase create failed:', err);
      return item;
    }
  },

  async update(id: string, item: AgendaItem): Promise<AgendaItem> {
    const local = getLocalData();
    const updatedLocal = local.map(x => x.id === id ? item : x);
    saveLocalData(updatedLocal);

    if (!isSupabaseConfigured()) {
      return item;
    }
    try {
      const { data, error } = await supabase
        .from('agenda')
        .update({
          title: item.title,
          category: item.category,
          date: item.date,
          time: item.time,
          data: item,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select();
      if (error) throw error;
      return { ...data[0], ...(data[0].data || {}), id: data[0].id };
    } catch (err) {
      console.warn('[agendaService] Supabase update failed:', err);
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
      const { error } = await supabase.from('agenda').delete().eq('id', id);
      if (error) throw error;
    } catch (err) {
      console.warn('[agendaService] Supabase delete failed:', err);
    }
  }
};

export default agendaService;
