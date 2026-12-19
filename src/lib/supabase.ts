import { createClient, SupabaseClient, Session } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const missingSupabaseEnvVars: string[] = [];
if (!supabaseUrl || supabaseUrl.trim() === '') {
  missingSupabaseEnvVars.push('VITE_SUPABASE_URL');
}
if (!supabaseAnonKey || supabaseAnonKey.trim() === '') {
  missingSupabaseEnvVars.push('VITE_SUPABASE_ANON_KEY');
}

export const isSupabaseConfigured = missingSupabaseEnvVars.length === 0;

export const configuredSupabaseHost = supabaseUrl
  ? (() => {
      try {
        return new URL(supabaseUrl).host;
      } catch {
        return supabaseUrl;
      }
    })()
  : 'Not configured';

const TRUSTED_DEVICE_PREF_KEY = 'maat_cortex_trusted_device';
const REMEMBERED_EMAIL_KEY = 'maat_cortex_commander_email';
const AUTH_METHOD_PREF_KEY = 'maat_cortex_auth_method';

export function isTrustedDeviceEnabled(): boolean {
  try {
    if (typeof window === 'undefined') return true;
    const stored = window.localStorage.getItem(TRUSTED_DEVICE_PREF_KEY);
    return stored !== 'false';
  } catch {
    return true;
  }
}

export function setTrustedDeviceEnabled(enabled: boolean): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(TRUSTED_DEVICE_PREF_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function getRememberedCommanderEmail(): string {
  try {
    if (typeof window === 'undefined') return '';
    return window.localStorage.getItem(REMEMBERED_EMAIL_KEY) || '';
  } catch {
    return '';
  }
}

export function setRememberedCommanderEmail(email: string | null): void {
  try {
    if (typeof window === 'undefined') return;
    if (email && email.trim()) {
      window.localStorage.setItem(REMEMBERED_EMAIL_KEY, email.trim());
    } else {
      window.localStorage.removeItem(REMEMBERED_EMAIL_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function getPreferredAuthMethod(): 'password' | 'otp' {
  try {
    if (typeof window === 'undefined') return 'password';
    const val = window.localStorage.getItem(AUTH_METHOD_PREF_KEY);
    return val === 'otp' ? 'otp' : 'password';
  } catch {
    return 'password';
  }
}

export function setPreferredAuthMethod(method: 'password' | 'otp'): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(AUTH_METHOD_PREF_KEY, method);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Resilient storage adapter for Supabase Auth.
 * Uses persistent localStorage on trusted devices (default) so sessions survive
 * refreshes and browser restarts, and falls back to sessionStorage if untrusted.
 * Reads check both storages so existing sessions are preserved seamlessly.
 */
const cortexAuthStorage = {
  getItem: (key: string): string | null => {
    try {
      if (typeof window === 'undefined') return null;
      if (isTrustedDeviceEnabled()) {
        return window.localStorage.getItem(key) ?? window.sessionStorage.getItem(key);
      }
      return window.sessionStorage.getItem(key) ?? window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: (key: string, value: string): void => {
    try {
      if (typeof window === 'undefined') return;
      if (isTrustedDeviceEnabled()) {
        window.localStorage.setItem(key, value);
        window.sessionStorage.removeItem(key);
      } else {
        window.sessionStorage.setItem(key, value);
        window.localStorage.removeItem(key);
      }
    } catch {
      // Ignore storage quota or restriction errors
    }
  },
  removeItem: (key: string): void => {
    try {
      if (typeof window === 'undefined') return;
      window.localStorage.removeItem(key);
      window.sessionStorage.removeItem(key);
    } catch {
      // Ignore storage errors
    }
  },
};

// Instantiate client only when configured to avoid immediate runtime error
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storage: cortexAuthStorage,
      },
    })
  : null;

export async function testCloudConnection(): Promise<{
  success: boolean;
  latencyMs: number;
  count: number;
  error: Error | null;
}> {
  if (!supabase) {
    return { success: false, latencyMs: 0, count: 0, error: new Error('Supabase is not configured') };
  }
  const start = performance.now();
  const { count, error } = await supabase
    .from('cortex_nodes')
    .select('*', { count: 'exact', head: true });
  const latencyMs = Math.round(performance.now() - start);
  if (error) {
    return { success: false, latencyMs, count: 0, error: new Error(error.message) };
  }
  return { success: true, latencyMs, count: count ?? 0, error: null };
}

export interface CortexDbNode {
  id: string;
  type: string;
  title: string;
  status: string;
  data: Record<string, any>;
  created_at?: string;
  updated_at?: string;
}

export interface CortexDbEdge {
  src: string;
  rel: string;
  dst: string;
  data?: Record<string, any>;
  created_at?: string;
}

export interface CortexDbAudit {
  seq?: number;
  at?: string;
  actor: string;
  action: string;
  detail?: Record<string, any>;
}

// ============================================================================
// AUTHENTICATION
// ============================================================================

export async function signInWithCommanderPassword(
  email: string,
  password: string
): Promise<{ session: Session | null; error: Error | null }> {
  if (!supabase) {
    return { session: null, error: new Error('Supabase is not configured') };
  }
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  return { session: data.session, error: error ? new Error(error.message) : null };
}

export async function updateCommanderPassword(
  newPassword: string
): Promise<{ error: Error | null }> {
  if (!supabase) {
    return { error: new Error('Supabase is not configured') };
  }
  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });
  return { error: error ? new Error(error.message) : null };
}

export async function requestEmailOtp(email: string): Promise<{ error: Error | null }> {
  if (!supabase) {
    return { error: new Error('Supabase is not configured') };
  }
  const redirectUrl = typeof window !== 'undefined' ? window.location.origin : undefined;
  const { error } = await supabase.auth.signInWithOtp({
    email: email.trim(),
    options: {
      shouldCreateUser: false,
      emailRedirectTo: redirectUrl,
    },
  });
  return { error: error ? new Error(error.message) : null };
}

export async function verifyEmailOtp(
  email: string,
  token: string
): Promise<{ session: Session | null; error: Error | null }> {
  if (!supabase) {
    return { session: null, error: new Error('Supabase is not configured') };
  }
  const { data, error } = await supabase.auth.verifyOtp({
    email: email.trim(),
    token: token.trim(),
    type: 'email',
  });
  return { session: data.session, error: error ? new Error(error.message) : null };
}

export async function refreshCurrentSession(): Promise<{ session: Session | null; error: Error | null }> {
  if (!supabase) {
    return { session: null, error: new Error('Supabase is not configured') };
  }
  const { data, error } = await supabase.auth.refreshSession();
  return { session: data.session, error: error ? new Error(error.message) : null };
}

export async function signOutUser(forgetDevice = false): Promise<{ error: Error | null }> {
  if (forgetDevice) {
    setRememberedCommanderEmail(null);
  }
  if (!supabase) return { error: null };
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  return { error: error ? new Error(error.message) : null };
}

export async function getCurrentSession(): Promise<Session | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session;
}

// ============================================================================
// GRAPH STORAGE: NODES
// Never send owner_id from client; database sets it with auth.uid()
// ============================================================================

export async function fetchAllNodes(): Promise<{ nodes: CortexDbNode[]; error: Error | null }> {
  if (!supabase) {
    return { nodes: [], error: new Error('Supabase is not configured') };
  }
  const { data, error } = await supabase
    .from('cortex_nodes')
    .select('id, type, title, status, data, created_at, updated_at');
  if (error) {
    return { nodes: [], error: new Error(error.message) };
  }
  return { nodes: (data as CortexDbNode[]) || [], error: null };
}

export async function upsertNode(node: {
  id: string;
  type: string;
  title: string;
  status: string;
  data: Record<string, any>;
}): Promise<{ error: Error | null }> {
  if (!supabase) {
    return { error: new Error('Supabase is not configured') };
  }
  const { error } = await supabase.from('cortex_nodes').upsert(
    {
      id: node.id,
      type: node.type,
      title: node.title,
      status: node.status,
      data: node.data,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'owner_id,id' }
  );
  if (error) {
    return { error: new Error(error.message) };
  }
  return { error: null };
}

export async function deleteNode(id: string): Promise<{ edgesRemoved: number; error: Error | null }> {
  if (!supabase) {
    return { edgesRemoved: 0, error: new Error('Supabase is not configured') };
  }
  // Delete associated edges first
  const { deletedCount } = await deleteEdgesForNode(id);

  const { error } = await supabase.from('cortex_nodes').delete().eq('id', id);
  if (error) {
    return { edgesRemoved: deletedCount, error: new Error(error.message) };
  }
  return { edgesRemoved: deletedCount, error: null };
}

// ============================================================================
// GRAPH STORAGE: EDGES
// ============================================================================

export async function fetchAllEdges(): Promise<{ edges: CortexDbEdge[]; error: Error | null }> {
  if (!supabase) {
    return { edges: [], error: new Error('Supabase is not configured') };
  }
  const { data, error } = await supabase
    .from('cortex_edges')
    .select('src, rel, dst, data, created_at');
  if (error) {
    return { edges: [], error: new Error(error.message) };
  }
  return { edges: (data as CortexDbEdge[]) || [], error: null };
}

export async function upsertEdge(edge: {
  src: string;
  rel: string;
  dst: string;
  data?: Record<string, any>;
}): Promise<{ error: Error | null }> {
  if (!supabase) {
    return { error: new Error('Supabase is not configured') };
  }
  const { error } = await supabase.from('cortex_edges').upsert(
    {
      src: edge.src,
      rel: edge.rel,
      dst: edge.dst,
      data: edge.data || {},
    },
    { onConflict: 'owner_id,src,rel,dst' }
  );
  if (error) {
    return { error: new Error(error.message) };
  }
  return { error: null };
}

export async function deleteEdge(
  src: string,
  rel: string,
  dst: string
): Promise<{ error: Error | null }> {
  if (!supabase) {
    return { error: new Error('Supabase is not configured') };
  }
  const { error } = await supabase
    .from('cortex_edges')
    .delete()
    .eq('src', src)
    .eq('rel', rel)
    .eq('dst', dst);
  if (error) {
    return { error: new Error(error.message) };
  }
  return { error: null };
}

export async function deleteEdgesForNode(nodeId: string): Promise<{ deletedCount: number; error: Error | null }> {
  if (!supabase) {
    return { deletedCount: 0, error: new Error('Supabase is not configured') };
  }
  const { data: srcDeleted, error: err1 } = await supabase
    .from('cortex_edges')
    .delete()
    .eq('src', nodeId)
    .select('src, rel, dst');
  const { data: dstDeleted, error: err2 } = await supabase
    .from('cortex_edges')
    .delete()
    .eq('dst', nodeId)
    .select('src, rel, dst');
  const deletedCount =
    (Array.isArray(srcDeleted) ? srcDeleted.length : 0) +
    (Array.isArray(dstDeleted) ? dstDeleted.length : 0);
  if (err1) return { deletedCount, error: new Error(err1.message) };
  if (err2) return { deletedCount, error: new Error(err2.message) };
  return { deletedCount, error: null };
}

// ============================================================================
// AUDIT LOGGING
// ============================================================================

export async function insertAuditEntry(entry: {
  actor: string;
  action: string;
  detail?: Record<string, any>;
}): Promise<{ error: Error | null }> {
  if (!supabase) {
    return { error: new Error('Supabase is not configured') };
  }
  const { error } = await supabase.from('cortex_audit').insert({
    actor: entry.actor,
    action: entry.action,
    detail: entry.detail || {},
  });
  if (error) {
    return { error: new Error(error.message) };
  }
  return { error: null };
}

export async function fetchAuditEntries(
  limit = 100
): Promise<{ entries: CortexDbAudit[]; error: Error | null }> {
  if (!supabase) {
    return { entries: [], error: new Error('Supabase is not configured') };
  }
  const { data, error } = await supabase
    .from('cortex_audit')
    .select('seq, at, actor, action, detail')
    .order('seq', { ascending: false })
    .limit(limit);
  if (error) {
    return { entries: [], error: new Error(error.message) };
  }
  return { entries: (data as CortexDbAudit[]) || [], error: null };
}

// ============================================================================
// STORAGE: PRIVATE BUCKET "cortex-files"
// Upload path: {user.id}/{nodeId}/{filename}
// ============================================================================

export async function uploadFileToBucket(
  path: string,
  file: Blob | File
): Promise<{ path: string | null; error: Error | null }> {
  if (!supabase) {
    return { path: null, error: new Error('Supabase is not configured') };
  }
  const { data, error } = await supabase.storage.from('cortex-files').upload(path, file, {
    upsert: true,
  });
  if (error) {
    return { path: null, error: new Error(error.message) };
  }
  return { path: data.path, error: null };
}

export async function createSignedUrl(
  path: string,
  expiresInSeconds = 3600
): Promise<{ signedUrl: string | null; error: Error | null }> {
  if (!supabase) {
    return { signedUrl: null, error: new Error('Supabase is not configured') };
  }
  const { data, error } = await supabase.storage
    .from('cortex-files')
    .createSignedUrl(path, expiresInSeconds);
  if (error) {
    return { signedUrl: null, error: new Error(error.message) };
  }
  return { signedUrl: data.signedUrl, error: null };
}

export async function deleteFileFromBucket(path: string): Promise<{ error: Error | null }> {
  if (!supabase) {
    return { error: new Error('Supabase is not configured') };
  }
  const { error } = await supabase.storage.from('cortex-files').remove([path]);
  if (error) {
    return { error: new Error(error.message) };
  }
  return { error: null };
}
