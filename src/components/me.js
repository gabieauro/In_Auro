'use client';
import { useEffect, useState } from 'react';

// Dados da gestora usados nas mensagens (nome, empresa, WhatsApp). Ficam neste navegador.
const KEY = 'in-auro-me-v1';
const EMPTY = { nome: '', emp: '', wa: '' };

export function useMe() {
  const [me, setMeState] = useState(EMPTY);
  useEffect(() => { try { const v = JSON.parse(localStorage.getItem(KEY)); if (v) setMeState({ ...EMPTY, ...v }); } catch (e) {} }, []);
  const setMe = v => { setMeState(v); try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} };
  return [me, setMe];
}
