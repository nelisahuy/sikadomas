const MONTH_NAMES_ID = [
 'Januari',
 'Februari',
 'Maret',
 'April',
 'Mei',
 'Juni',
 'Juli',
 'Agustus',
 'September',
 'Oktober',
 'November',
 'Desember'
];

/**
 * Format date to DD MM YYYY format
 * Example: 28 12 2026, 01 01 1998, 15 08 2000
 */
export function formatDateID(tanggal?: string | Date | null): string {
 return formatTanggalLahir(tanggal);
}

/**
 * Format tanggal lahir to DD MM YYYY
 * Contoh: 28 12 2026, 01 01 1998, 15 08 2000
 */
export function formatTanggalLahir(tanggal?: string | Date | null): string {
 if (!tanggal) return '';

 if (tanggal instanceof Date) {
 if (isNaN(tanggal.getTime())) return '';
 const day = String(tanggal.getDate()).padStart(2, '0');
 const month = String(tanggal.getMonth() + 1).padStart(2, '0');
 const year = tanggal.getFullYear();
 return `${day} ${month} ${year}`;
 }

 const str = String(tanggal).trim();
 if (!str) return '';

 // If already in DD MM YYYY format (e.g., 28 12 2026 or 01 01 1998)
 if (/^\d{2}\s\d{2}\s\d{4}$/.test(str)) {
 return str;
 }

 // If in DD-MM-YYYY format (e.g., 28-12-2026)
 if (/^\d{2}-\d{2}-\d{4}$/.test(str)) {
 return str.replace(/-/g, ' ');
 }

 // If in YYYY-MM-DD or YYYY-MM-DDTHH:mm:ss format
 const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
 if (isoMatch) {
 const [, y, m, d] = isoMatch;
 return `${d} ${m} ${y}`;
 }

 // If in DD/MM/YYYY or D/M/YYYY format
 const slashMatch = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
 if (slashMatch) {
 const [, d, m, y] = slashMatch;
 return `${String(d).padStart(2, '0')} ${String(m).padStart(2, '0')} ${y}`;
 }

 // Try parsing month names or JS Date string
 for (let i = 0; i < MONTH_NAMES_ID.length; i++) {
 const mName = MONTH_NAMES_ID[i];
 if (str.toLowerCase().includes(mName.toLowerCase())) {
 const parts = str.split(/\s+/);
 const mStr = String(i + 1).padStart(2, '0');
 if (parts.length >= 3) {
 const dStr = String(parseInt(parts[0], 10) || 1).padStart(2, '0');
 const yStr = parts[parts.length - 1];
 return `${dStr} ${mStr} ${yStr}`;
 }
 }
 }

 // Fallback to JS Date
 const parsed = new Date(str);
 if (!isNaN(parsed.getTime())) {
 const day = String(parsed.getDate()).padStart(2, '0');
 const month = String(parsed.getMonth() + 1).padStart(2, '0');
 const year = parsed.getFullYear();
 return `${day} ${month} ${year}`;
 }

 return str;
}

/**
 * Format tanggal surat / resmi to DD Nama Bulan YYYY
 * Contoh: 25 Juli 2026, 01 Januari 2026, 17 Agustus 2026, 31 Desember 2026
 */
export function formatTanggalSurat(tanggal?: string | Date | null): string {
 if (!tanggal) {
 const now = new Date();
 const day = String(now.getDate()).padStart(2, '0');
 const month = MONTH_NAMES_ID[now.getMonth()];
 const year = now.getFullYear();
 return `${day} ${month} ${year}`;
 }

 if (tanggal instanceof Date) {
 if (isNaN(tanggal.getTime())) return '';
 const day = String(tanggal.getDate()).padStart(2, '0');
 const month = MONTH_NAMES_ID[tanggal.getMonth()];
 const year = tanggal.getFullYear();
 return `${day} ${month} ${year}`;
 }

 const str = String(tanggal).trim();
 if (!str) return '';

 // Check if string is in YYYY-MM-DD or YYYY-MM-DDTHH:mm:ss
 const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
 if (isoMatch) {
 const [, y, m, d] = isoMatch;
 const monthIdx = parseInt(m, 10) - 1;
 if (monthIdx >= 0 && monthIdx < 12) {
 const dayStr = String(parseInt(d, 10)).padStart(2, '0');
 return `${dayStr} ${MONTH_NAMES_ID[monthIdx]} ${y}`;
 }
 }

 // Check if string is in DD-MM-YYYY format (e.g., 28-12-2026)
 const dmyMatch = str.match(/^(\d{2})-(\d{2})-(\d{4})$/);
 if (dmyMatch) {
 const [, d, m, y] = dmyMatch;
 const monthIdx = parseInt(m, 10) - 1;
 if (monthIdx >= 0 && monthIdx < 12) {
 return `${d} ${MONTH_NAMES_ID[monthIdx]} ${y}`;
 }
 }

 // Check if string is in DD/MM/YYYY or D/M/YYYY format (e.g., 25/07/2026 or 25/7/2026)
 const dmySlashMatch = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
 if (dmySlashMatch) {
 const [, d, m, y] = dmySlashMatch;
 const monthIdx = parseInt(m, 10) - 1;
 if (monthIdx >= 0 && monthIdx < 12) {
 const dayStr = String(parseInt(d, 10)).padStart(2, '0');
 return `${dayStr} ${MONTH_NAMES_ID[monthIdx]} ${y}`;
 }
 }

 // Check if string is already formatted like "25 Juli 2026" or "1 Januari 2026"
 for (let i = 0; i < MONTH_NAMES_ID.length; i++) {
 const mName = MONTH_NAMES_ID[i];
 if (str.toLowerCase().includes(mName.toLowerCase())) {
 const parts = str.split(/\s+/);
 if (parts.length >= 3) {
 const dStr = String(parseInt(parts[0], 10) || 1).padStart(2, '0');
 const yStr = parts[parts.length - 1];
 return `${dStr} ${mName} ${yStr}`;
 }
 }
 }

 // Fallback to JS Date
 const parsed = new Date(str);
 if (!isNaN(parsed.getTime())) {
 const day = String(parsed.getDate()).padStart(2, '0');
 const month = MONTH_NAMES_ID[parsed.getMonth()];
 const year = parsed.getFullYear();
 return `${day} ${month} ${year}`;
 }

 return str;
}

/**
 * Parse date string to YYYY-MM-DD for input type="date"
 */
export function parseToYYYYMMDD(tanggal?: string | Date | null): string {
    if (!tanggal) return '';
    if (tanggal instanceof Date) {
        if (isNaN(tanggal.getTime())) return '';
        const day = String(tanggal.getDate()).padStart(2, '0');
        const month = String(tanggal.getMonth() + 1).padStart(2, '0');
        const year = tanggal.getFullYear();
        return `${year}-${month}-${day}`;
    }
    
    // Convert to standard format first to handle Indonesian month names
    const standardStr = formatTanggalLahir(tanggal).trim();
    if (!standardStr) return '';
    
    if (/^\d{4}-\d{2}-\d{2}$/.test(standardStr)) {
        return standardStr;
    }
    
    let match = standardStr.match(/^(\d{2})\s(\d{2})\s(\d{4})$/);
    if (match) return `${match[3]}-${match[2]}-${match[1]}`;
    
    match = standardStr.match(/^(\d{2})-(\d{2})-(\d{4})$/);
    if (match) return `${match[3]}-${match[2]}-${match[1]}`;
    
    match = standardStr.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (match) {
        return `${match[3]}-${String(match[2]).padStart(2, '0')}-${String(match[1]).padStart(2, '0')}`;
    }
    
    const parsed = new Date(standardStr);
    if (!isNaN(parsed.getTime())) {
        const d = String(parsed.getDate()).padStart(2, '0');
        const m = String(parsed.getMonth() + 1).padStart(2, '0');
        const y = parsed.getFullYear();
        return `${y}-${m}-${d}`;
    }
    return '';
}
