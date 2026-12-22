import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const cloudEnabled = Boolean(url && anonKey);
export const supabase = cloudEnabled ? createClient(url, anonKey) : null;

// Marca que a pessoa abriu o link de "esqueci a senha" e ainda não criou a senha nova.
// Enquanto existir, o painel manda de volta para /entrar.
export const RECOVERY_KEY = 'in-auro-precisa-nova-senha';
