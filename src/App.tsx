import supabaseClientService from './services/supabaseClientService';
import { isSupabaseConfigured } from './lib/supabaseClient';
import React, { useState, useEffect, useRef } from 'react';
import { arsipService } from './services/arsipService';
import { pendudukService } from './services/pendudukService';
import { pelayananService } from './services/pelayananService';
import { agendaService } from './services/agendaService';
import { pegawaiService } from './services/pegawaiService';
import { kelembagaanService } from './services/kelembagaanService';
import { jenisSuratService } from './services/jenisSuratService';

import { NavTab, ArsipItem, PendudukItem, AgendaItem, ActivityItem, NotificationItem, KelembagaanItem, KepegawaianItem, UserSession, AppConfig, PelayananItem, JenisSuratItem, TemplateSuratWordItem, TemplateSuratHistoryItem } from './types';
import {
 initialArsipList,
 initialPendudukList,
 initialAgendaList,
 initialActivities,
 initialNotifications,
 initialKelembagaanList,
 initialKepegawaianList,
} from './data/mockData';
import { initialTemplateWordList, initialTemplateHistoryList } from './data/mockTemplateData';
import { ensureBerkasPersyaratan } from './utils/berkasUtils';

import { TopAppBar } from './components/TopAppBar';
import { DesktopSidebar } from './components/DesktopSidebar';
import { BottomNavBar } from './components/BottomNavBar';

import { DashboardView } from './components/views/DashboardView';
import { ArsipView } from './components/views/ArsipView';
import { PelayananView } from './components/views/PelayananView';
import { PendudukView } from './components/views/PendudukView';
import { KelembagaanView } from './components/views/KelembagaanView';
import { KepegawaianView } from './components/views/KepegawaianView';
import { AgendaView } from './components/views/AgendaView';
import { LainnyaView } from './components/views/LainnyaView';
import { LoginView } from './components/views/LoginView';
import { StatistikView } from './components/views/StatistikView';
import { DEFAULT_SKU_TEMPLATE } from './utils/skuTemplate';

import { AuthService } from './services/authService';

import { AddArsipModal } from './components/modals/AddArsipModal';
import { AddPendudukModal } from './components/modals/AddPendudukModal';
import { AddAgendaModal } from './components/modals/AddAgendaModal';
import { ViewDocumentModal } from './components/modals/ViewDocumentModal';
import { NotificationDrawer } from './components/modals/NotificationDrawer';

export default function App() {
 const [currentTab, setCurrentTab] = useState<NavTab>('dashboard');

 
 const [appConfig, setAppConfig] = useState<AppConfig>(() => {
 if (typeof window !== 'undefined') {
 const saved = localStorage.getItem('sikadomas_appConfig');
 if (saved) {
 try {
 const parsed = JSON.parse(saved);
 if (parsed.namaInstansi === 'PEMERINTAH KABUPATEN PANDEGLANG') {
 parsed.namaInstansi = 'PEMERINTAH KABUPATEN PANDEGLANG KECAMATAN PANDEGLANG KELURAHAN KADOMAS';
 }
 return parsed;
 } catch {}
 }
 }
 return {
 namaInstansi: 'PEMERINTAH KABUPATEN PANDEGLANG KECAMATAN PANDEGLANG KELURAHAN KADOMAS',
 alamatInstansi: 'Jl. Salmin No. 01, email : kelurahankadomas1002@gmail.com -Pandeglang 42218',
 namaPimpinan: 'TIEN KARTINI, S.IP',
 nipPimpinan: '19841116 201001 2 013',
 jabatanPimpinan: 'LURAH KADOMAS',
 logoUrl: '',
 namaPemda: 'Pemerintah Kabupaten Pandeglang',
 namaKecamatan: 'Kecamatan Pandeglang',
 namaKabupaten: 'Kabupaten Pandeglang',
 teleponInstansi: '',
 emailInstansi: 'kelurahankadomas1002@gmail.com',
 websiteInstansi: '',
 kodePos: '42218',
 judulWebsite: 'SIKADOMAS - Sistem Pelayanan',
 namaAplikasi: 'SIKADOMAS',
 footerWebsite: '© 2026 Pemerintah Kelurahan Kadomas',
 formatNomorSurat: '{KLASIFIKASI}/{NOMOR}/{TAHUN}',
 };
 });

 useEffect(() => {
 localStorage.setItem('sikadomas_appConfig', JSON.stringify(appConfig));
 
 // Update document title
 if (appConfig.judulWebsite) {
 document.title = appConfig.judulWebsite;
 }
 
 // Update favicon
 if (appConfig.faviconUrl) {
 let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
 if (!link) {
 link = document.createElement('link');
 link.rel = 'icon';
 document.head.appendChild(link);
 }
 link.href = appConfig.faviconUrl;
 }
 }, [appConfig]);
  // Auth User Session State

 const [currentUser, setCurrentUser] = useState<UserSession | null>(() => {
 if (typeof window !== 'undefined') {
 const saved = localStorage.getItem('sikadomas_user');
 if (saved) {
 try {
 return JSON.parse(saved);
 } catch {
 return null;
 }
 }
 }
 return null;
 });

 const handleLogin = (user: UserSession) => {
 setCurrentUser(user);
 localStorage.setItem('sikadomas_user', JSON.stringify(user));
 };

 const handleLogout = () => {
 setCurrentUser(null);
 localStorage.removeItem('sikadomas_user');
 };

 const handleUpdateUser = (updated: UserSession) => {
 setCurrentUser(updated);
 localStorage.setItem('sikadomas_user', JSON.stringify(updated));
 };

 // Theme Mode State ('system' | 'light' | 'dark')
 type ThemeMode = 'system' | 'light' | 'dark';

 const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
 if (typeof window !== 'undefined') {
 const saved = localStorage.getItem('theme_mode') as ThemeMode;
 if (saved && ['system', 'light', 'dark'].includes(saved)) {
 return saved;
 }
 const legacyTheme = localStorage.getItem('theme');
 if (legacyTheme === 'dark') return 'dark';
 if (legacyTheme === 'light') return 'light';
 }
 return 'light'; // Default to light mode for official government portal aesthetic
 });

 const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
 if (typeof window !== 'undefined') {
 const savedMode = localStorage.getItem('theme_mode');
 if (savedMode === 'dark') return true;
 if (savedMode === 'light') return false;
 const legacyTheme = localStorage.getItem('theme');
 if (legacyTheme === 'dark') return true;
 if (legacyTheme === 'light') return false;
 return false; // Default to light when no preference is saved
 }
 return false;
 });

 useEffect(() => {
 const updateTheme = () => {
 let dark = false;
 if (themeMode === 'dark') {
 dark = true;
 } else if (themeMode === 'light') {
 dark = false;
 } else {
 dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
 }

 setIsDarkMode(dark);
 if (dark) {
 document.documentElement.classList.add('dark');
 document.documentElement.style.colorScheme = 'dark';
 } else {
 document.documentElement.classList.remove('dark');
 document.documentElement.style.colorScheme = 'light';
 }
 };

 updateTheme();
 localStorage.setItem('theme_mode', themeMode);

 const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
 const handleSystemChange = (e: MediaQueryListEvent) => {
 if (themeMode === 'system') {
 const dark = e.matches;
 setIsDarkMode(dark);
 if (dark) {
 document.documentElement.classList.add('dark');
 document.documentElement.style.colorScheme = 'dark';
 } else {
 document.documentElement.classList.remove('dark');
 document.documentElement.style.colorScheme = 'light';
 }
 }
 };

 mediaQuery.addEventListener?.('change', handleSystemChange);
 return () => mediaQuery.removeEventListener?.('change', handleSystemChange);
 }, [themeMode]);

 const handleToggleDarkMode = () => {
 setThemeMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
 };

 const handleSetThemeMode = (mode: ThemeMode) => {
 setThemeMode(mode);
 };

 // Main Datasets with LocalStorage Persistence
 const [arsipList, setArsipList] = useState<ArsipItem[]>(() => {
 if (typeof window !== 'undefined') {
 const saved = localStorage.getItem('sikadomas_arsip');
 if (saved) {
 try {
 const parsed = JSON.parse(saved);
 const seenIds = new Set<string>();
 const deduplicated: ArsipItem[] = [];
 for (const item of parsed) {
 let itemId = item.id;
 if (!itemId || seenIds.has(itemId)) {
 itemId = `${itemId || 'arsip'}-${Math.random().toString(36).substr(2, 9)}`;
 }
 seenIds.add(itemId);
 deduplicated.push({ ...item, id: itemId });
 }
 return deduplicated;
 } catch {}
 }
 }
 return initialArsipList;
 });

 const [pendudukList, setPendudukList] = useState<PendudukItem[]>(() => {
 if (typeof window !== 'undefined') {
 const saved = localStorage.getItem('sikadomas_penduduk');
 if (saved) {
 try {
 const parsed = JSON.parse(saved);
 const seenIds = new Set();
 return parsed.map((item: any) => {
 if (seenIds.has(item.id)) {
 item.id = item.id + '-' + Math.random().toString(36).substr(2, 9);
 }
 seenIds.add(item.id);
 return item;
 });
 } catch {}
 }
 }
 return initialPendudukList;
 });


 const [kelembagaanList, setKelembagaanList] = useState<KelembagaanItem[]>(() => {
 if (typeof window !== 'undefined') {
 const saved = localStorage.getItem('sikadomas_kelembagaan');
 if (saved) {
 try {
 
 const parsed = JSON.parse(saved);
 const seenIds = new Set();
 return parsed.map((item: any) => {
 if (item.category === 'KETUA FORUM') item.category = 'PKK';
 if (item.category === 'GURU NGAJI') item.category = 'KARANG TARUNA';
 if (item.category === 'POSYANDU') item.category = 'KADER POSYANDU';
 if (seenIds.has(item.id)) {
 item.id = item.id + '-' + Math.random().toString(36).substr(2, 9);
 }
 seenIds.add(item.id);
 return item;
 });
 } catch {}
 }
 }
 return initialKelembagaanList;
 });

 const [jenisSuratList, setJenisSuratList] = useState<JenisSuratItem[]>(() => {
 const currentYear = new Date().getFullYear();
 const defaultList: JenisSuratItem[] = [
 { id: '1', kode: 'SKD', nama: 'Surat Keterangan Domisili', aktif: true, kodeKlasifikasi: '470', nomorSurat: 1, tahun: currentYear, autoIncrementNomor: true },
 { id: '2', kode: 'SKU', nama: 'Surat Keterangan Usaha', aktif: true, kodeKlasifikasi: '400.10.5', nomorSurat: 2, tahun: currentYear, autoIncrementNomor: true, templateHtml: DEFAULT_SKU_TEMPLATE },
 { id: '3', kode: 'SKTM', nama: 'Surat Keterangan Tidak Mampu', aktif: true, kodeKlasifikasi: '471', nomorSurat: 1, tahun: currentYear, autoIncrementNomor: true },
 { id: '4', kode: 'SKBM', nama: 'Surat Keterangan Belum Menikah', aktif: true, kodeKlasifikasi: '474.3', nomorSurat: 1, tahun: currentYear, autoIncrementNomor: true },
 { id: '5', kode: 'SKL', nama: 'Surat Keterangan Kelahiran', aktif: true, kodeKlasifikasi: '474.1', nomorSurat: 1, tahun: currentYear, autoIncrementNomor: true },
 { id: '6', kode: 'SKM', nama: 'Surat Keterangan Kematian', aktif: true, kodeKlasifikasi: '474.2', nomorSurat: 1, tahun: currentYear, autoIncrementNomor: true },
 { id: '7', kode: 'SPS', nama: 'Surat Pengantar SKCK', aktif: true, kodeKlasifikasi: '300', nomorSurat: 1, tahun: currentYear, autoIncrementNomor: true },
 { id: '8', kode: 'SPK', nama: 'Surat Pengantar KTP', aktif: true, kodeKlasifikasi: '470', nomorSurat: 1, tahun: currentYear, autoIncrementNomor: true },
 { id: '9', kode: 'SPKK', nama: 'Surat Pengantar KK', aktif: true, kodeKlasifikasi: '470', nomorSurat: 1, tahun: currentYear, autoIncrementNomor: true },
 { id: '10', kode: 'SPP', nama: 'Surat Pengantar Pindah', aktif: true, kodeKlasifikasi: '475', nomorSurat: 1, tahun: currentYear, autoIncrementNomor: true },
 { id: '11', kode: 'SKP', nama: 'Surat Keterangan Penghasilan', aktif: true, kodeKlasifikasi: '470', nomorSurat: 1, tahun: currentYear, autoIncrementNomor: true },
 { id: '12', kode: 'SKH', nama: 'Surat Keterangan Kehilangan', aktif: true, kodeKlasifikasi: '300', nomorSurat: 1, tahun: currentYear, autoIncrementNomor: true },
 { id: '13', kode: 'SLAW', nama: 'Surat Keterangan Ahli Waris', aktif: true, kodeKlasifikasi: '470', nomorSurat: 1, tahun: currentYear, autoIncrementNomor: true },
 { id: '14', kode: 'SKJD', nama: 'Surat Keterangan Janda/Duda', aktif: true, kodeKlasifikasi: '474.3', nomorSurat: 1, tahun: currentYear, autoIncrementNomor: true },
 { id: '15', kode: 'SKBMR', nama: 'Surat Keterangan Belum Memiliki Rumah', aktif: true, kodeKlasifikasi: '470', nomorSurat: 1, tahun: currentYear, autoIncrementNomor: true },
 { id: '16', kode: 'SKLain', nama: 'Surat Keterangan Lainnya', aktif: true, kodeKlasifikasi: '470', nomorSurat: 1, tahun: currentYear, autoIncrementNomor: true },
 ];
 return jenisSuratService.getAll(defaultList);
 });

 useEffect(() => {
 jenisSuratService.saveAll(jenisSuratList);
 }, [jenisSuratList]);

 const handleAddJenisSurat = (newItem: Omit<JenisSuratItem, 'id'>) => {
 const created: JenisSuratItem = {
 ...newItem,
 id: `js-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 };
 setJenisSuratList((prev) => [created, ...prev]);
 };

 const handleUpdateJenisSurat = (updated: JenisSuratItem) => {
 setJenisSuratList((prev) => prev.map(item => item.id === updated.id ? updated : item));
 };

 const handleDeleteJenisSurat = (id: string) => {
 setJenisSuratList((prev) => prev.filter(item => item.id !== id));
 };

 const handleDeleteAllJenisSurat = () => {
 setJenisSuratList([]);
 };

 // Master Template Word States
 const [templateWordList, setTemplateWordList] = useState<TemplateSuratWordItem[]>(() => {
 if (typeof window !== 'undefined') {
 const saved = localStorage.getItem('sikadomas_template_word');
 if (saved) {
 try {
 const parsed = JSON.parse(saved);
 if (Array.isArray(parsed) && parsed.length > 0) {
 return parsed;
 }
 } catch {}
 }
 }
 return initialTemplateWordList;
 });

 useEffect(() => {
 localStorage.setItem('sikadomas_template_word', JSON.stringify(templateWordList));
 }, [templateWordList]);

 const [templateHistoryList, setTemplateHistoryList] = useState<TemplateSuratHistoryItem[]>(() => {
 if (typeof window !== 'undefined') {
 const saved = localStorage.getItem('sikadomas_template_history');
 if (saved) {
 try {
 const parsed = JSON.parse(saved);
 if (Array.isArray(parsed) && parsed.length > 0) {
 return parsed;
 }
 } catch {}
 }
 }
 return initialTemplateHistoryList;
 });
 useEffect(() => {
 localStorage.setItem('sikadomas_template_history', JSON.stringify(templateHistoryList));
 }, [templateHistoryList]);

 const handleAddTemplateWord = (newItem: Omit<TemplateSuratWordItem, 'id' | 'createdAt' | 'updatedAt'>) => {
 const id = `tpl-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
 const now = new Date().toISOString();
 
 const created: TemplateSuratWordItem = {
 ...newItem,
 id,
 createdAt: now,
 updatedAt: now
 };

 setTemplateWordList((prev) => {
 const updatedList = prev.map(item => {
 if (newItem.status === 'Aktif' && item.jenisSuratId === newItem.jenisSuratId) {
 return { ...item, status: 'Nonaktif' as const, updatedAt: now };
 }
 return item;
 });
 return [created, ...updatedList];
 });

 const historyItem: TemplateSuratHistoryItem = {
 id: `hist-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 templateId: id,
 versi: newItem.versi || 1,
 namaFile: newItem.namaFile,
 fileBase64: newItem.fileBase64,
 templateHtml: newItem.templateHtml,
 uploadedBy: newItem.uploadedBy || 'Administrator',
 createdAt: now
 };
 setTemplateHistoryList((prev) => [historyItem, ...prev]);
 };

 const handleUpdateTemplateWord = (updatedItem: TemplateSuratWordItem) => {
 const now = new Date().toISOString();
 
 setTemplateWordList((prev) => {
 return prev.map(item => {
 if (item.id === updatedItem.id) {
 return { ...updatedItem, updatedAt: now };
 }
 if (updatedItem.status === 'Aktif' && item.jenisSuratId === updatedItem.jenisSuratId) {
 return { ...item, status: 'Nonaktif' as const, updatedAt: now };
 }
 return item;
 });
 });

 const historyItem: TemplateSuratHistoryItem = {
 id: `hist-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 templateId: updatedItem.id,
 versi: updatedItem.versi,
 namaFile: updatedItem.namaFile,
 fileBase64: updatedItem.fileBase64,
 templateHtml: updatedItem.templateHtml,
 uploadedBy: updatedItem.uploadedBy || 'Administrator',
 createdAt: now
 };
 setTemplateHistoryList((prev) => [historyItem, ...prev]);
 };

 const handleDeleteTemplateWord = (id: string) => {
 setTemplateWordList((prev) => {
 const target = prev.find(t => t.id === id);
 const filtered = prev.filter(t => t.id !== id);
 if (target && target.status === 'Aktif') {
 const remainingForJenis = filtered.filter(t => t.jenisSuratId === target.jenisSuratId);
 if (remainingForJenis.length > 0) {
 remainingForJenis[0].status = 'Aktif';
 }
 }
 return [...filtered];
 });
 };

 const handleRestoreHistoryVersion = (templateId: string, historyItem: TemplateSuratHistoryItem) => {
 const now = new Date().toISOString();

 setTemplateWordList((prev) => {
 const targetObj = prev.find(t => t.id === templateId);
 if (!targetObj) return prev;

 const newVersi = targetObj.versi + 1;
 const restored: TemplateSuratWordItem = {
 ...targetObj,
 namaFile: historyItem.namaFile,
 templateHtml: historyItem.templateHtml,
 fileBase64: historyItem.fileBase64 || targetObj.fileBase64,
 versi: newVersi,
 status: 'Aktif',
 updatedAt: now,
 uploadedBy: currentUser?.name || 'Administrator'
 };

 const newHistoryItem: TemplateSuratHistoryItem = {
 id: `hist-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 templateId: templateId,
 versi: newVersi,
 namaFile: historyItem.namaFile,
 fileBase64: historyItem.fileBase64,
 templateHtml: historyItem.templateHtml,
 uploadedBy: currentUser?.name || 'Administrator',
 createdAt: now
 };
 setTemplateHistoryList(hPrev => [newHistoryItem, ...hPrev]);

 return prev.map(item => {
 if (item.id === templateId) return restored;
 if (item.jenisSuratId === targetObj.jenisSuratId) {
 return { ...item, status: 'Nonaktif' as const, updatedAt: now };
 }
 return item;
 });
 });
 };


 const [pelayananList, setPelayananList] = useState<PelayananItem[]>(() => {
 if (typeof window !== 'undefined') {
 const saved = localStorage.getItem('sikadomas_pelayanan');
 if (saved) {
 try {
 const parsed = JSON.parse(saved);
 if (Array.isArray(parsed)) {
 // Filter out legacy sample mock items
 const filtered = parsed.filter((item: PelayananItem) => !item.id.startsWith('pel-2026-00'));
 return filtered.map((item: PelayananItem) => ({
 ...item,
 berkasPersyaratan: ensureBerkasPersyaratan(item),
 }));
 }
 } catch {}
 }
 }
 return [];
 });



 const handleAddPelayanan = (newItem: Omit<PelayananItem, 'id'>) => {
 const created: PelayananItem = {
 ...newItem,
 id: `pel-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 };
 created.berkasPersyaratan = ensureBerkasPersyaratan(created);
 setPelayananList((prev) => [created, ...prev]);
 pelayananService.create(created).catch(console.error);
 };

 const handleUpdatePelayanan = (updated: PelayananItem) => {
 pelayananService.update(updated.id, updated).catch(console.error);
 setPelayananList((prev) => {
 const oldItem = prev.find(p => p.id === updated.id);
 if (oldItem) {
 if (oldItem.nomorSurat !== updated.nomorSurat || oldItem.kodeKlasifikasi !== updated.kodeKlasifikasi) {
 const auditLog = {
 waktu: new Date().toISOString(),
 pengubah: currentUser?.name || 'Sistem',
 nomorLama: oldItem.nomorSurat || '-',
 nomorBaru: updated.nomorSurat || '-',
 kodeLama: oldItem.kodeKlasifikasi || '-',
 kodeBaru: updated.kodeKlasifikasi || '-'
 };
 AuthService.addAuditLog({
 userName: currentUser?.name || 'Sistem',
 role: currentUser?.role || 'Sistem',
 action: 'EDIT_SURAT',
 activity: 'Pembaruan nomor / klasifikasi surat pelayanan',
 status: 'SUCCESS',
 details: JSON.stringify(auditLog)
 });
 }
 }
 if (updated.status === 'Selesai') {
 // Automatically add or update in Arsip
 const targetArsipId = `arsip-pelayanan-${updated.id}`;
 const newArsip: ArsipItem = {
 id: targetArsipId,
 namaLengkap: updated.nama,
 nik: updated.nik,
 jenisKelamin: updated.jenisKelamin as 'Laki-laki' | 'Perempuan',
 alamatLengkap: `${updated.alamat} RT ${updated.rt} RW ${updated.rw}`,
 category: 'Pelayanan',
 status: 'Aktif',
 dateCreated: updated.dateRequested ? updated.dateRequested.split('T')[0] : new Date().toISOString().split('T')[0],
 description: `Arsip Surat ${updated.jenisSurat} - No: ${updated.nomorSurat || updated.nomorPermohonan}. Keperluan: ${updated.keperluan}`,
 author: 'Sistem Pelayanan',
 kodeKlasifikasi: updated.kodeKlasifikasi || '400.10.5',
 nomorSurat: updated.nomorSurat,
 tanggalSurat: updated.tanggalSurat || new Date().toISOString().split('T')[0],
 tahunSurat: updated.tahunSurat || new Date().getFullYear().toString(),
 jenisSurat: updated.jenisSurat
 };
 arsipService.create(newArsip).catch((err) => {
 if (err?.code === '23505') {
 arsipService.update(targetArsipId, newArsip).catch(console.error);
 } else {
 console.error(err);
 }
 });
 setArsipList(prevArsip => {
 const index = prevArsip.findIndex(a => a.id === targetArsipId);
 if (index !== -1) {
 const updatedList = [...prevArsip];
 updatedList[index] = { ...updatedList[index], ...newArsip };
 return updatedList;
 }
 return [newArsip, ...prevArsip];
 });
 }
 return prev.map(item => item.id === updated.id ? updated : item);
 });
 };

 const handleDeletePelayanan = (id: string) => {
 setPelayananList((prev) => prev.filter(item => item.id !== id));
 pelayananService.delete(id).catch(console.error);
 };

 const [kepegawaianList, setKepegawaianList] = useState<KepegawaianItem[]>(() => {
 if (typeof window !== 'undefined') {
 const saved = localStorage.getItem('sikadomas_kepegawaian');
 if (saved) {
 try {
 const parsed = JSON.parse(saved);
 const seenIds = new Set();
 return parsed.map((item: any) => {
 if (item.jabatan === 'KEPALA DESA') item.jabatan = 'LURAH';
 if (item.jabatan === 'STAF') item.jabatan = 'PELAKSANA';
 if (seenIds.has(item.id)) {
 item.id = item.id + '-' + Math.random().toString(36).substr(2, 9);
 }
 seenIds.add(item.id);
 return item;
 });
 } catch {}
 }
 }
 return initialKepegawaianList;
 });

 const [agendaList, setAgendaList] = useState<AgendaItem[]>(() => {
 if (typeof window !== 'undefined') {
 const saved = localStorage.getItem('sikadomas_agenda');
 if (saved) {
 try {
 const parsed = JSON.parse(saved);
 const seenIds = new Set();
 return parsed.map((item: any) => {
 if (seenIds.has(item.id)) {
 item.id = item.id + '-' + Math.random().toString(36).substr(2, 9);
 }
 seenIds.add(item.id);
 return item;
 });
 } catch {}
 }
 }
 return initialAgendaList;
 });



 // REAL-TIME MULTI-DEVICE SERVER SYNCHRONIZATION EFFECT
 useEffect(() => {
 let isSubscribed = true;

 const fetchLiveServerData = async () => {
 if (!isSupabaseConfigured()) {
 return;
 }
 try {
 const [penduduk, pelayanan, arsip, agenda, kelembagaan, kepegawaian] = await Promise.all([
 pendudukService.getAll(),
 pelayananService.getAll(),
 arsipService.getAll(),
 agendaService.getAll(),
 kelembagaanService.getAll(),
 pegawaiService.getAll()
 ]);
 if (isSubscribed) {
 setPendudukList(penduduk);
 setPelayananList(pelayanan.map((p: any) => ({ ...p, berkasPersyaratan: ensureBerkasPersyaratan(p) })));
 setArsipList(arsip);
 setAgendaList(agenda);
 setKelembagaanList(kelembagaan);
 setKepegawaianList(kepegawaian);
 }
 } catch (err) {
 console.warn('[App] Direct services fetch failed:', err);
 }
 };

 fetchLiveServerData();

 let unsubscribeSse = () => {};
 if (isSupabaseConfigured()) {
 try {
 unsubscribeSse = supabaseClientService.subscribeLiveEvents(() => {
 if (isSubscribed) fetchLiveServerData();
 });
 } catch (err) {
 console.warn('[App] Realtime subscription failed:', err);
 }
 }

 const pollInterval = setInterval(() => {
 if (isSubscribed) fetchLiveServerData();
 }, 3000);

 return () => {
 isSubscribed = false;
 unsubscribeSse();
 clearInterval(pollInterval);
 };
 }, []);

 const [activities, setActivities] = useState<ActivityItem[]>(initialActivities);
 const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);



 
  


 // Modals & Drawers
 const [isAddArsipOpen, setIsAddArsipOpen] = useState(false);
 const [editingArsip, setEditingArsip] = useState<ArsipItem | null>(null);
 const [isAddPendudukOpen, setIsAddPendudukOpen] = useState(false);
 const [isAddAgendaOpen, setIsAddAgendaOpen] = useState(false);
 const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

 const [viewDoc, setViewDoc] = useState<ArsipItem | null>(null);
 

 // Handlers for Adding
 const handleAddArsip = (newItem: Omit<ArsipItem, 'id'>) => {
 const created: ArsipItem = {
 ...newItem,
 id: `arsip-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 };
 setArsipList((prev) => [created, ...prev]);
 arsipService.create(created).catch(console.error);

 // Add activity & notification
 setActivities((prev) => [
 {
 id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Arsip ditambahkan',
 description: `Arsip "${created.namaLengkap}" No. ${created.nik} berhasil ditambahkan.`,
 time: 'Baru saja',
 type: 'arsip',
 },
 ...prev,
 ]);

 setNotifications((prev) => [
 {
 id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Arsip Baru Disimpan',
 message: `Data "${created.namaLengkap}" telah terdaftar di kategori ${created.category}.`,
 time: 'Baru saja',
 read: false,
 },
 ...prev,
 ]);
 };

 const handleAddPenduduk = (newItem: Omit<PendudukItem, 'id'>) => {
 const created: PendudukItem = {
 ...newItem,
 id: `penduduk-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 };
 setPendudukList((prev) => [created, ...prev]);
 pendudukService.create(created).catch(console.error);

 setActivities((prev) => [
 {
 id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Penduduk ditambahkan',
 description: `Data warga An. ${created.name} (NIK: ${created.nik}) berhasil didaftarkan.`,
 time: 'Baru saja',
 type: 'penduduk',
 },
 ...prev,
 ]);

 setNotifications((prev) => [
 {
 id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Data Penduduk Baru',
 message: `Warga ${created.name} terdaftar di ${created.address}.`,
 time: 'Baru saja',
 read: false,
 },
 ...prev,
 ]);
 };

 const handleImportPenduduk = (items: Omit<PendudukItem, 'id'>[]) => {
 const newItems: PendudukItem[] = items.map((item, index) => ({
 ...item,
 id: `penduduk-import-${Date.now()}-${Math.random().toString(36).substr(2, 9)}-${index}`,
 }));

 setPendudukList((prev) => [...newItems, ...prev]);
 newItems.forEach((item) => pendudukService.create(item).catch(console.error));

 setActivities((prev) => [
 {
 id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Import Data Penduduk',
 description: `Berhasil mengimpor ${newItems.length} data penduduk dari file.`,
 time: 'Baru saja',
 type: 'penduduk',
 },
 ...prev,
 ]);

 setNotifications((prev) => [
 {
 id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Import Penduduk Selesai',
 message: `Sebanyak ${newItems.length} data warga telah berhasil ditambahkan ke database.`,
 time: 'Baru saja',
 read: false,
 },
 ...prev,
 ]);
 };

 const handleUpdatePenduduk = (updated: PendudukItem) => {
 setPendudukList((prev) =>
 prev.map((item) => (item.id === updated.id ? updated : item))
 );
 pendudukService.update(updated.id, updated).catch(console.error);

 setActivities((prev) => [
 {
 id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Perbaruan Data Penduduk',
 description: `Data warga ${updated.name} (NIK: ${updated.nik}) telah diperbarui.`,
 time: 'Baru saja',
 type: 'penduduk',
 },
 ...prev,
 ]);

 setNotifications((prev) => [
 {
 id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Data Penduduk Diperbarui',
 message: `Perubahan data untuk ${updated.name} berhasil disimpan.`,
 time: 'Baru saja',
 read: false,
 },
 ...prev,
 ]);
 };

 const handleDeletePenduduk = (id: string) => {
 const deletedItem = pendudukList.find((p) => p.id === id);
 setPendudukList((prev) => prev.map((item) => item.id === id ? { ...item, isDeleted: true, status: 'Pindah', updatedAt: new Date().toISOString() } : item));
 if (deletedItem) {
 pendudukService.update(id, { ...deletedItem, isDeleted: true, status: 'Pindah', updatedAt: new Date().toISOString() }).catch(console.error);
 }

 if (deletedItem) {
 setActivities((prev) => [
 {
 id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Penghapusan Data Penduduk',
 description: `Data warga ${deletedItem.name} (NIK: ${deletedItem.nik}) telah dihapus.`,
 time: 'Baru saja',
 type: 'penduduk',
 },
 ...prev,
 ]);

 setNotifications((prev) => [
 {
 id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Data Penduduk Dihapus',
 message: `Data warga ${deletedItem.name} telah berhasil dihapus dari sistem.`,
 time: 'Baru saja',
 read: false,
 },
 ...prev,
 ]);
 }
 };

 const handleRestorePenduduk = (id: string) => {
 const itemToRestore = pendudukList.find((p) => p.id === id);
 if (itemToRestore) {
 const updated: PendudukItem = { ...itemToRestore, isDeleted: false, status: 'Tetap', updatedAt: new Date().toISOString() };
 setPendudukList((prev) =>
 prev.map((item) => (item.id === id ? updated : item))
 );
 pendudukService.update(id, updated).catch(console.error);

 setActivities((prev) => [
 {
 id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Pemulihan Data Penduduk',
 description: `Data warga ${itemToRestore.name} (NIK: ${itemToRestore.nik}) berhasil dipulihkan.`,
 time: 'Baru saja',
 type: 'penduduk',
 },
 ...prev,
 ]);

 setNotifications((prev) => [
 {
 id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Data Penduduk Dipulihkan',
 message: `Data warga ${itemToRestore.name} berhasil dipulihkan ke daftar aktif.`,
 time: 'Baru saja',
 read: false,
 },
 ...prev,
 ]);
 }
 };

 const handleAddKelembagaan = (newItem: Omit<KelembagaanItem, 'id'>) => {
 const created: KelembagaanItem = {
 ...newItem,
 id: `klb-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 };
 setKelembagaanList((prev) => [created, ...prev]);
 kelembagaanService.create(created).catch(console.error);

 setActivities((prev) => [
 {
 id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Pengurus Kelembagaan Ditambahkan',
 description: `Pengurus ${created.name} (${created.category} - ${created.position}) telah terdaftar.`,
 time: 'Baru saja',
 type: 'penduduk',
 },
 ...prev,
 ]);

 setNotifications((prev) => [
 {
 id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Kelembagaan Baru',
 message: `${created.name} terdaftar sebagai ${created.position}.`,
 time: 'Baru saja',
 read: false,
 },
 ...prev,
 ]);
 };

 const handleUpdateKelembagaan = (updated: KelembagaanItem) => {
 setKelembagaanList((prev) =>
 prev.map((item) => (item.id === updated.id ? updated : item))
 );
 kelembagaanService.update(updated.id, updated).catch(console.error);

 setActivities((prev) => [
 {
 id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Perbaruan Data Kelembagaan',
 description: `Data pengurus ${updated.name} (${updated.category} - ${updated.position}) telah diperbarui.`,
 time: 'Baru saja',
 type: 'penduduk',
 },
 ...prev,
 ]);

 setNotifications((prev) => [
 {
 id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Data Kelembagaan Diperbarui',
 message: `Perubahan data untuk ${updated.name} berhasil disimpan.`,
 time: 'Baru saja',
 read: false,
 },
 ...prev,
 ]);
 };

 const handleDeleteAllKelembagaan = () => {
 setKelembagaanList([]);
 setActivities((prev) => [
 {
 id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Semua Pengurus Kelembagaan Dihapus',
 description: 'Semua data pengurus kelembagaan telah dihapus.',
 time: 'Baru saja',
 type: 'penduduk',
 },
 ...prev,
 ]);
 };

 const handleDeleteKelembagaan = (id: string) => {
 const deleted = kelembagaanList.find((item) => item.id === id);
 setKelembagaanList((prev) => prev.filter((item) => item.id !== id));
 kelembagaanService.delete(id).catch(console.error);

 if (deleted) {
 setActivities((prev) => [
 {
 id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Pengurus Kelembagaan Dihapus',
 description: `Data pengurus ${deleted.name} (${deleted.category}) telah dihapus.`,
 time: 'Baru saja',
 type: 'penduduk',
 },
 ...prev,
 ]);

 setNotifications((prev) => [
 {
 id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Kelembagaan Dihapus',
 message: `Pengurus ${deleted.name} telah dihapus dari direktori.`,
 time: 'Baru saja',
 read: false,
 },
 ...prev,
 ]);
 }
 };

 const handleAddKepegawaian = (newItem: Omit<KepegawaianItem, 'id'>) => {
 const created: KepegawaianItem = {
 ...newItem,
 id: `peg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 };
 setKepegawaianList((prev) => [created, ...prev]);
 pegawaiService.create(created).catch(console.error);

 setActivities((prev) => [
 {
 id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Pegawai Baru Ditambahkan',
 description: `Pengisian aparatur ${created.name} (${created.jabatan}) berhasil disimpan.`,
 time: 'Baru saja',
 type: 'penduduk',
 },
 ...prev,
 ]);

 setNotifications((prev) => [
 {
 id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Penambahan Aparatur Kepegawaian',
 message: `${created.name} telah resmi terdaftar sebagai ${created.jabatan}.`,
 time: 'Baru saja',
 read: false,
 },
 ...prev,
 ]);
 };

 const handleUpdateKepegawaian = (updated: KepegawaianItem) => {
 setKepegawaianList((prev) =>
 prev.map((item) => (item.id === updated.id ? updated : item))
 );
 pegawaiService.update(updated.id, updated).catch(console.error);

 setActivities((prev) => [
 {
 id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Data Pegawai Diperbarui',
 description: `Data kepegawaian ${updated.name} (${updated.jabatan}) telah diperbarui.`,
 time: 'Baru saja',
 type: 'penduduk',
 },
 ...prev,
 ]);

 setNotifications((prev) => [
 {
 id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Data Kepegawaian Diperbarui',
 message: `Perubahan data untuk ${updated.name} berhasil disimpan.`,
 time: 'Baru saja',
 read: false,
 },
 ...prev,
 ]);
 };

 const handleDeleteKepegawaian = (id: string) => {
 const deleted = kepegawaianList.find((item) => item.id === id);
 setKepegawaianList((prev) => prev.filter((item) => item.id !== id));
 pegawaiService.delete(id).catch(console.error);

 if (deleted) {
 setActivities((prev) => [
 {
 id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Data Pegawai Dihapus',
 description: `Data aparatur ${deleted.name} (${deleted.jabatan}) telah dihapus.`,
 time: 'Baru saja',
 type: 'penduduk',
 },
 ...prev,
 ]);

 setNotifications((prev) => [
 {
 id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Pegawai Dihapus',
 message: `Aparatur ${deleted.name} telah dihapus dari direktori kepegawaian.`,
 time: 'Baru saja',
 read: false,
 },
 ...prev,
 ]);
 }
 };

 const handleClearAllData = () => {
 setArsipList([]);
 setPendudukList([]);
 setKelembagaanList([]);
 setKepegawaianList([]);
 setAgendaList([]);

 setActivities((prev) => [
 {
 id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Database Dikosongkan',
 description: 'Pengguna mengosongkan seluruh rekaman data lokal sistem.',
 time: 'Baru saja',
 type: 'arsip',
 },
 ...prev,
 ]);

 setNotifications((prev) => [
 {
 id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Database Dikosongkan',
 message: 'Seluruh rekaman arsip, penduduk, kelembagaan, kepegawaian, dan agenda telah dihapus.',
 time: 'Baru saja',
 read: false,
 },
 ...prev,
 ]);
 };

 const handleClearPendudukData = () => {
 setPendudukList([]);
 if (typeof window !== 'undefined') {
 localStorage.removeItem('sikadomas_penduduk');
 }
 
 setActivities((prev) => [
 {
 id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Data Penduduk Dikosongkan',
 description: 'Pengguna mengosongkan seluruh data penduduk.',
 time: 'Baru saja',
 type: 'penduduk',
 },
 ...prev,
 ]);
 };

 const handleResetDefaultData = () => {
 setArsipList(initialArsipList);
 setPendudukList(initialPendudukList);
 setKelembagaanList(initialKelembagaanList);
 setKepegawaianList(initialKepegawaianList);
 setAgendaList(initialAgendaList);

 setActivities((prev) => [
 {
 id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Database Direset',
 description: 'Data dikembalikan ke setelan bawaan sistem.',
 time: 'Baru saja',
 type: 'arsip',
 },
 ...prev,
 ]);

 setNotifications((prev) => [
 {
 id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Reset Database Berhasil',
 message: 'Data awal demo berhasil dipulihkan.',
 time: 'Baru saja',
 read: false,
 },
 ...prev,
 ]);
 };

 const handleAddAgenda = (newItem: Omit<AgendaItem, 'id'>) => {
 const created: AgendaItem = {
 ...newItem,
 id: `agenda-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 };
 setAgendaList((prev) => [created, ...prev]);
 agendaService.create(created).catch(console.error);

 setActivities((prev) => [
 {
 id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Agenda diterbitkan',
 description: `Kegiatan "${created.title}" dijadwalkan pada ${created.date}.`,
 time: 'Baru saja',
 type: 'agenda',
 },
 ...prev,
 ]);

 setNotifications((prev) => [
 {
 id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Agenda Baru',
 message: `${created.title} di ${created.location}.`,
 time: 'Baru saja',
 read: false,
 },
 ...prev,
 ]);
 };

 const handleDeleteAgenda = (id: string) => {
 setAgendaList((prev) => prev.filter((item) => item.id !== id));
 agendaService.delete(id).catch(console.error);
 };

 const handleUpdateArsip = (updatedItem: ArsipItem) => {
 setArsipList((prev) =>
 prev.map((item) => (item.id === updatedItem.id ? updatedItem : item))
 );
 arsipService.update(updatedItem.id, updatedItem).catch(console.error);

 setActivities((prev) => [
 {
 id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Arsip diperbarui',
 description: `Arsip "${updatedItem.namaLengkap}" No. ${updatedItem.nik} berhasil diperbarui.`,
 time: 'Baru saja',
 type: 'arsip',
 },
 ...prev,
 ]);

 setNotifications((prev) => [
 {
 id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Arsip Diperbarui',
 message: `Data "${updatedItem.namaLengkap}" telah diperbarui.`,
 time: 'Baru saja',
 read: false,
 },
 ...prev,
 ]);
 };

 const handleDeleteArsip = (id: string) => {
 const itemToDelete = arsipList.find((a) => a.id === id);
 setArsipList((prev) => prev.filter((a) => a.id !== id));
 arsipService.delete(id).catch(console.error);

 if (itemToDelete) {
 setActivities((prev) => [
 {
 id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Arsip dihapus',
 description: `Arsip "${itemToDelete.namaLengkap}" No. ${itemToDelete.nik} telah dihapus dari sistem.`,
 time: 'Baru saja',
 type: 'arsip',
 },
 ...prev,
 ]);

 setNotifications((prev) => [
 {
 id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
 title: 'Arsip Dihapus',
 message: `Data "${itemToDelete.namaLengkap}" telah dihapus.`,
 time: 'Baru saja',
 read: false,
 },
 ...prev,
 ]);
 }
 };

 // Unread notifications count
 const unreadCount = notifications.filter((n) => !n.read).length;

 if (!currentUser) {
 return <LoginView onLogin={handleLogin} isDarkMode={isDarkMode} appConfig={appConfig} />;
 }

 return (

 <div className="min-h-screen bg-background text-foreground flex flex-col font-sans transition-colors">
 {/* Fixed Top Header */}
 <TopAppBar
 unreadCount={unreadCount}
 onOpenNotifications={() => setIsNotificationsOpen(true)}
 onOpenProfile={() => setCurrentTab('lainnya')}
 isDarkMode={isDarkMode}
 onToggleDarkMode={handleToggleDarkMode}
 currentUser={currentUser}
 onLogout={handleLogout}
 appConfig={appConfig}
 onUpdateUser={(updated) => {
 setCurrentUser(updated);
 localStorage.setItem('sikadomas_user', JSON.stringify(updated));
 }}
 />

 {/* Main Container */}
 <div className="flex-1 flex pt-[88px]">
 {/* Desktop Sidebar (Fixed Left) */}
 <DesktopSidebar
 currentTab={currentTab}
 onSelectTab={setCurrentTab}
 currentUser={currentUser}
 onLogout={handleLogout}
 appConfig={appConfig}
 />

 {/* Dynamic Main View Canvas */}
 <main className="flex-1 w-full px-4 sm:px-6 py-6 pb-28 md:pb-6 md:ml-[274px] max-w-none print:m-0 print:p-0 print:max-w-none print:w-full print:ml-0">
  {!AuthService.canAccessTab(currentUser, currentTab) ? (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center bg-card rounded-2xl border border-border max-w-xl mx-auto shadow-xs mt-12 animate-fade-in">
      <div className="w-16 h-16 bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center mb-4">
        <span className="material-symbols-outlined text-3xl">gpp_maybe</span>
      </div>
      <h3 className="text-lg font-bold text-foreground">Akses Dibatasi</h3>
      <p className="text-sm text-muted-foreground mt-2">
        Anda tidak memiliki hak akses untuk mengakses fitur ini.
      </p>
      <button
        onClick={() => setCurrentTab('dashboard')}
        className="mt-6 px-4 py-2.5 bg-primary text-white font-semibold rounded-xl text-xs hover:bg-primary/90 transition-all cursor-pointer shadow-xs"
      >
        Kembali ke Beranda
      </button>
    </div>
  ) : (
    <div id="print-area" className="w-full">
      {currentTab === 'dashboard' && (
 <DashboardView
 arsipList={arsipList}
 activities={activities}
 pendudukList={pendudukList}
 kelembagaanList={kelembagaanList}
 kepegawaianList={kepegawaianList}
 pelayananList={pelayananList}
 onNavigateToTab={setCurrentTab}
 onOpenAddArsip={() => setIsAddArsipOpen(true)}
 currentUser={currentUser}
 />
 )}

      {currentTab === 'statistik' && (
        <StatistikView
          pendudukList={pendudukList}
          currentUser={currentUser}
        />
      )}

 {currentTab === 'arsip' && (
 <ArsipView
 arsipList={arsipList}
 kepegawaianList={kepegawaianList}
 onOpenAddArsip={() => {
 setEditingArsip(null);
 setIsAddArsipOpen(true);
 }}
 onUpdateArsip={handleUpdateArsip}
 onDeleteArsip={handleDeleteArsip}
 onViewItem={(item) => setViewDoc(item)}
 />
 )}

 {currentTab === 'pelayanan' && (
 <PelayananView
 pelayananList={pelayananList}
 jenisSuratList={jenisSuratList}
 pendudukList={pendudukList}
 currentUser={currentUser}
 appConfig={appConfig}
 templateWordList={templateWordList}
 templateHistoryList={templateHistoryList}
 onAddPelayanan={handleAddPelayanan}
 onUpdatePelayanan={handleUpdatePelayanan}
 onDeletePelayanan={handleDeletePelayanan}
 onAddJenisSurat={handleAddJenisSurat}
 onUpdateJenisSurat={handleUpdateJenisSurat}
 onDeleteJenisSurat={handleDeleteJenisSurat}
 onDeleteAllJenisSurat={handleDeleteAllJenisSurat}
 onAddTemplateWord={handleAddTemplateWord}
 onUpdateTemplateWord={handleUpdateTemplateWord}
 onDeleteTemplateWord={handleDeleteTemplateWord}
 onRestoreHistoryVersion={handleRestoreHistoryVersion}
 />
 )}

 {currentTab === 'penduduk' && (
 <PendudukView
 pendudukList={pendudukList}
 kepegawaianList={kepegawaianList}
 onOpenAddPenduduk={() => setIsAddPendudukOpen(true)}
 onImportPenduduk={handleImportPenduduk}
 onUpdatePenduduk={handleUpdatePenduduk}
 onDeletePenduduk={handleDeletePenduduk}
 onRestorePenduduk={handleRestorePenduduk}
 onClearAllPenduduk={handleClearPendudukData}
 pelayananList={pelayananList}
 />
 )}

 {currentTab === 'kelembagaan' && (
 <KelembagaanView
 kelembagaanList={kelembagaanList}
 kepegawaianList={kepegawaianList}
 onAddKelembagaan={handleAddKelembagaan}
 onUpdateKelembagaan={handleUpdateKelembagaan}
 onDeleteKelembagaan={handleDeleteKelembagaan}
 onDeleteAllKelembagaan={handleDeleteAllKelembagaan}
  currentUser={currentUser}
 />
 )}

 {currentTab === 'kepegawaian' && (
 <KepegawaianView
 kepegawaianList={kepegawaianList}
 onAddKepegawaian={handleAddKepegawaian}
 onUpdateKepegawaian={handleUpdateKepegawaian}
 onDeleteKepegawaian={handleDeleteKepegawaian}
 />
 )}

 {currentTab === 'agenda' && (
 <AgendaView
 agendaList={agendaList}
 onOpenAddAgenda={() => setIsAddAgendaOpen(true)}
 onDeleteAgenda={handleDeleteAgenda}
 />
 )}

 {currentTab === 'lainnya' && (
 <LainnyaView
 onOpenNotifications={() => setIsNotificationsOpen(true)}
 onOpenAddArsip={() => setIsAddArsipOpen(true)}
 onOpenAddPenduduk={() => setIsAddPendudukOpen(true)}
 onOpenAddAgenda={() => setIsAddAgendaOpen(true)}
 arsipList={arsipList}
 pendudukList={pendudukList}
 kelembagaanList={kelembagaanList}
 kepegawaianList={kepegawaianList}
 agendaList={agendaList}
 pelayananList={pelayananList}
 onClearAllData={handleClearAllData}
 jenisSuratList={jenisSuratList}
 onUpdateJenisSurat={handleUpdateJenisSurat}
 onResetDefaultData={handleResetDefaultData}
 currentUser={currentUser}
 onLogout={handleLogout}
 onUpdateUser={handleUpdateUser}
 appConfig={appConfig}
 onUpdateAppConfig={setAppConfig}
 themeMode={themeMode}
 onSetThemeMode={handleSetThemeMode}
 isDarkMode={isDarkMode}
 onToggleDarkMode={handleToggleDarkMode}
 />
 )}
    </div>
  )}
</main>
 </div>

 {/* Fixed Mobile Bottom Navigation Bar */}
 <BottomNavBar currentTab={currentTab} onSelectTab={setCurrentTab} currentUser={currentUser} />

 {/* Modals & Dialogs */}
 <AddArsipModal
 isOpen={isAddArsipOpen || !!editingArsip}
 onClose={() => {
 setIsAddArsipOpen(false);
 setEditingArsip(null);
 }}
 onAdd={handleAddArsip}
 onUpdate={handleUpdateArsip}
 editingItem={editingArsip}
 />

 <AddPendudukModal
 isOpen={isAddPendudukOpen}
 onClose={() => setIsAddPendudukOpen(false)}
 onAdd={handleAddPenduduk}
 existingNiks={pendudukList.map((p) => p.nik)}
 />

 <AddAgendaModal
 isOpen={isAddAgendaOpen}
 onClose={() => setIsAddAgendaOpen(false)}
 onAdd={handleAddAgenda}
 />

 <ViewDocumentModal
 isOpen={!!viewDoc}
 item={viewDoc}
 onClose={() => setViewDoc(null)}
 onDelete={handleDeleteArsip}
 onEdit={(item) => setEditingArsip(item)}
 />

 <NotificationDrawer
 isOpen={isNotificationsOpen}
 onClose={() => setIsNotificationsOpen(false)}
 notifications={notifications}
 onMarkAllRead={() =>
 setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
 }
 onClearAll={() => setNotifications([])}
 />
 </div>

 );
}
