import type { ReactionType } from './api';

export const reactionOptions: { type: ReactionType; emoji: string; label: string }[] = [
  { type: 'HEART', emoji: '❤️', label: 'Сердце' },
  { type: 'LIKE', emoji: '👍', label: 'Нравится' },
  { type: 'FIRE', emoji: '🔥', label: 'Огонь' },
  { type: 'LAUGH', emoji: '😂', label: 'Смешно' },
  { type: 'SAD', emoji: '😢', label: 'Грустно' },
];

export const reactionEmoji: Record<ReactionType, string> = {
  HEART: '❤️',
  LIKE: '👍',
  FIRE: '🔥',
  LAUGH: '😂',
  SAD: '😢',
};
