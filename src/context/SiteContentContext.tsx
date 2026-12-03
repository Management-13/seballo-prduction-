import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { SiteContentData, ThemeMode } from '../types';
import { DEFAULT_SITE_DATA } from '../data/defaultSiteData';

interface SiteContentContextValue {
  siteData: SiteContentData;
  isLoading: boolean;
  currentTheme: ThemeMode;
  setCurrentTheme: (theme: ThemeMode) => void;
  adminToken: string | null;
  isAdminAuthenticated: boolean;
  isAdminModalOpen: boolean;
  openAdminPanel: () => void;
  closeAdminPanel: () => void;
  loginAdmin: (password: string) => Promise<{ ok: boolean; error?: string }>;
  logoutAdmin: () => void;
  saveSiteData: (nextData: SiteContentData) => Promise<{ ok: boolean; error?: string }>;
  resetSiteData: () => Promise<{ ok: boolean; error?: string }>;
  uploadImageFile: (file: File) => Promise<{ url?: string; error?: string }>;
  refreshSiteData: () => Promise<void>;
}

const SiteContentContext = createContext<SiteContentContextValue | null>(null);

export const SiteContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [siteData, setSiteData] = useState<SiteContentData>(DEFAULT_SITE_DATA);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [currentTheme, setCurrentTheme] = useState<ThemeMode>(DEFAULT_SITE_DATA.defaultTheme);
  // Session token stored strictly in React memory
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState<boolean>(false);

  const refreshSiteData = useCallback(async () => {
    try {
      const resp = await fetch('/api/site-data');
      if (resp.ok) {
        const data = (await resp.json()) as SiteContentData;
        setSiteData(data);
        setCurrentTheme((prev) => prev || data.defaultTheme || 'neon');
      }
    } catch {
      // Keep current/default data if request fails
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSiteData();
  }, [refreshSiteData]);

  // Keyboard shortcut Ctrl+Shift+A to open Admin Panel
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setIsAdminModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const loginAdmin = async (password: string): Promise<{ ok: boolean; error?: string }> => {
    try {
      const resp = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const json = (await resp.json()) as { token?: string; error?: string };
      if (!resp.ok || !json.token) {
        return { ok: false, error: json.error || 'Acceso denegado.' };
      }
      setAdminToken(json.token);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Error de conexión con el servidor.' };
    }
  };

  const logoutAdmin = () => {
    setAdminToken(null);
  };

  const saveSiteData = async (nextData: SiteContentData): Promise<{ ok: boolean; error?: string }> => {
    if (!adminToken) return { ok: false, error: 'Sesión administrativa requerida.' };
    try {
      const resp = await fetch('/api/site-data', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(nextData),
      });
      if (resp.status === 401) {
        setAdminToken(null);
        return { ok: false, error: 'La sesión expiró. Ingresa nuevamente.' };
      }
      if (!resp.ok) {
        const err = (await resp.json()) as { error?: string };
        return { ok: false, error: err.error || 'No se pudo guardar.' };
      }
      const saved = (await resp.json()) as SiteContentData;
      setSiteData(saved);
      setCurrentTheme(saved.defaultTheme);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Error de red al guardar los cambios.' };
    }
  };

  const resetSiteData = async (): Promise<{ ok: boolean; error?: string }> => {
    if (!adminToken) return { ok: false, error: 'Sesión administrativa requerida.' };
    try {
      const resp = await fetch('/api/site-data/reset', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });
      if (!resp.ok) {
        return { ok: false, error: 'No se pudo restablecer.' };
      }
      const restored = (await resp.json()) as SiteContentData;
      setSiteData(restored);
      setCurrentTheme(restored.defaultTheme);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Error de conexión.' };
    }
  };

  const uploadImageFile = async (file: File): Promise<{ url?: string; error?: string }> => {
    if (!adminToken) return { error: 'Sesión administrativa requerida.' };
    if (file.size > 6 * 1024 * 1024) {
      return { error: 'La imagen no debe superar los 6 MB.' };
    }

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Lectura fallida'));
      reader.readAsDataURL(file);
    }).catch(() => '');

    if (!dataUrl) return { error: 'No se pudo leer el archivo seleccionado.' };

    try {
      const resp = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ dataUrl }),
      });
      const json = (await resp.json()) as { url?: string; error?: string };
      if (!resp.ok || !json.url) {
        return { error: json.error || 'Error al subir la imagen.' };
      }
      return { url: json.url };
    } catch {
      return { error: 'Error de red al subir la imagen.' };
    }
  };

  return (
    <SiteContentContext.Provider
      value={{
        siteData,
        isLoading,
        currentTheme,
        setCurrentTheme,
        adminToken,
        isAdminAuthenticated: Boolean(adminToken),
        isAdminModalOpen,
        openAdminPanel: () => setIsAdminModalOpen(true),
        closeAdminPanel: () => setIsAdminModalOpen(false),
        loginAdmin,
        logoutAdmin,
        saveSiteData,
        resetSiteData,
        uploadImageFile,
        refreshSiteData,
      }}
    >
      {children}
    </SiteContentContext.Provider>
  );
};

export function useSiteContent(): SiteContentContextValue {
  const ctx = useContext(SiteContentContext);
  if (!ctx) throw new Error('useSiteContent debe usarse dentro de SiteContentProvider');
  return ctx;
}
