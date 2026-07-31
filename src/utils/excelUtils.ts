import * as XLSX from 'xlsx';

/**
 * Export array of objects to an Excel (.xlsx) file
 */
export function exportToExcel<T extends Record<string, any>>(
 data: T[],
 fileName: string,
 sheetName: string = 'Data'
) {
 const worksheet = XLSX.utils.json_to_sheet(data);
 const workbook = XLSX.utils.book_new();
 XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
 
 // Auto-fit column widths
 const maxWidths = data.reduce((acc, row) => {
 Object.keys(row).forEach((key, idx) => {
 const valStr = String(row[key] ?? '');
 const currentMax = acc[idx] || key.length;
 acc[idx] = Math.max(currentMax, valStr.length);
 });
 return acc;
 }, [] as number[]);

 worksheet['!cols'] = maxWidths.map((w) => ({ wch: Math.min(Math.max(w + 3, 10), 40) }));

 XLSX.writeFile(workbook, `${fileName}.xlsx`);
}

/**
 * Read Excel (.xlsx, .xls) or CSV file and return array of json objects
 */
export async function parseExcelFile<T = any>(file: File): Promise<T[]> {
 return new Promise((resolve, reject) => {
 const reader = new FileReader();

 reader.onload = (e) => {
 try {
 const data = new Uint8Array(e.target?.result as ArrayBuffer);
 const workbook = XLSX.read(data, { type: 'array' });
 const firstSheetName = workbook.SheetNames[0];
 const worksheet = workbook.Sheets[firstSheetName];
 
 // Convert sheet to JSON array
 const jsonResult = XLSX.utils.sheet_to_json<T>(worksheet, { defval: '' });
 resolve(jsonResult);
 } catch (err) {
 reject(err);
 }
 };

 reader.onerror = (error) => reject(error);
 reader.readAsArrayBuffer(file);
 });
}
