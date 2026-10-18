import type { GroupKind } from './api';

export const groupKinds: readonly GroupKind[] = ['family', 'friends', 'colleagues', 'partner', 'custom'];

export const groupKindLabels: Record<GroupKind, string> = {
  family: 'Семья',
  friends: 'Друзья',
  colleagues: 'Коллеги',
  partner: 'Партнёр',
  custom: 'Своя группа',
};
