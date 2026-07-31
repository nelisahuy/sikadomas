import { JenisSuratItem } from '../types';

const STORAGE_KEY = 'sikadomas_jenis_surat';

export const jenisSuratService = {
  getAll(defaultList: JenisSuratItem[]): JenisSuratItem[] {
    if (typeof window === 'undefined') return defaultList;
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const currentYear = new Date().getFullYear();
          return parsed.map((item: any, index: number) => {
            const isSKU = item.kode === 'SKU' || item.nama === 'Surat Keterangan Usaha';
            return {
              ...item,
              kodeKlasifikasi: isSKU 
                ? (item.kodeKlasifikasi && item.kodeKlasifikasi !== '500' ? item.kodeKlasifikasi : '400.10.5') 
                : (item.kodeKlasifikasi || '470'),
              nomorSurat: item.nomorSurat !== undefined && item.nomorSurat !== '' ? item.nomorSurat : (index + 1),
              tahun: item.tahun || currentYear,
              autoIncrementNomor: item.autoIncrementNomor !== undefined ? item.autoIncrementNomor : true,
            };
          });
        }
      } catch {
        // Fallback below
      }
    }
    return defaultList;
  },

  saveAll(list: JenisSuratItem[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }
};

export default jenisSuratService;
