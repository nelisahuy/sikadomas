export interface RtItemData {
 rt: string;
 laki: number;
 perempuan: number;
 jumlah: number;
 kk: number;
}

export interface RwItemData {
 rw: string;
 rtList: RtItemData[];
}

export const KADOMAS_RW_RT_DATA: RwItemData[] = [
 {
 rw: 'RW 01',
 rtList: [
 { rt: 'RT 01', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 { rt: 'RT 02', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 { rt: 'RT 03', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 ],
 },
 {
 rw: 'RW 02',
 rtList: [
 { rt: 'RT 01', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 { rt: 'RT 02', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 { rt: 'RT 03', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 ],
 },
 {
 rw: 'RW 03',
 rtList: [
 { rt: 'RT 01', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 { rt: 'RT 02', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 { rt: 'RT 03', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 { rt: 'RT 04', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 { rt: 'RT 05', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 ],
 },
 {
 rw: 'RW 04',
 rtList: [
 { rt: 'RT 03', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 { rt: 'RT 04', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 { rt: 'RT 06', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 { rt: 'RT 07', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 ],
 },
 {
 rw: 'RW 05',
 rtList: [
 { rt: 'RT 01', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 { rt: 'RT 02', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 { rt: 'RT 03', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 ],
 },
 {
 rw: 'RW 06',
 rtList: [
 { rt: 'RT 01', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 { rt: 'RT 02', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 { rt: 'RT 03', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 { rt: 'RT 04', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 { rt: 'RT 05', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 ],
 },
 {
 rw: 'RW 07',
 rtList: [
 { rt: 'RT 01', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 { rt: 'RT 02', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 { rt: 'RT 03', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 ],
 },
 {
 rw: 'RW 08',
 rtList: [
 { rt: 'RT 01', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 { rt: 'RT 02', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 { rt: 'RT 05', laki: 0, perempuan: 0, jumlah: 0, kk: 0 },
 ],
 },
];

export function getRwSummary(rwData: RwItemData) {
 const laki = rwData.rtList.reduce((acc, item) => acc + item.laki, 0);
 const perempuan = rwData.rtList.reduce((acc, item) => acc + item.perempuan, 0);
 const kk = rwData.rtList.reduce((acc, item) => acc + (item.kk !== undefined ? item.kk : Math.round(item.jumlah / 3.5)), 0);
 const jumlah = laki + perempuan;
 return { laki, perempuan, kk, jumlah };
}

export function getKadomasTotal() {
 let totalLaki = 0;
 let totalPerempuan = 0;
 let totalKk = 0;
 let totalRtCount = 0;

 KADOMAS_RW_RT_DATA.forEach((rw) => {
 rw.rtList.forEach((rt) => {
 totalLaki += rt.laki;
 totalPerempuan += rt.perempuan;
 totalKk += rt.kk || Math.round(rt.jumlah / 3.5);
 totalRtCount += 1;
 });
 });

 return {
 totalLaki,
 totalPerempuan,
 totalKk,
 grandTotal: totalLaki + totalPerempuan,
 totalRwCount: KADOMAS_RW_RT_DATA.length,
 totalRtCount,
 };
}
