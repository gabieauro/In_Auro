'use client';
import { useCallback } from 'react';
import { sampleCards } from '@/lib/quadro';
import { addPublishedPost } from '@/lib/cards';
import { useItems, useWorkspace } from './workspace';

/**
 * A lista única de conteúdos (cards). Usada pelo quadro de Aprovação, pela aba Produção
 * do cliente, pelo Calendário e pelos alertas. Ao publicar, o card vira post do relatório.
 */
export function useCards() {
  const { items, save, remove, error, notice, clearNotice } = useItems('card', sampleCards);
  const { updateClient } = useWorkspace();
  const saveCard = useCallback((card, prev) => {
    save(card);
    if (card.col === 'publicado' && prev?.col !== 'publicado' && card.client) updateClient(card.client, c => addPublishedPost(c, card));
  }, [save, updateClient]);
  return { cards: items, saveCard, remove, error, notice, clearNotice };
}
