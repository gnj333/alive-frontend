import type { StatusActivityType } from './api';

export const activityLabels: Record<StatusActivityType, string> = {
  HOME: 'Дома',
  WORK: 'На работе',
  DRIVING: 'В дороге',
  WALKING: 'Гуляю',
  SLEEPING: 'Сплю',
  BUSY: 'Занят(а)',
  FREE: 'Свободен(на)',
  CUSTOM: 'Другое',
};

export const activityTypes = Object.keys(activityLabels) as StatusActivityType[];
export const statusEmojis = ['❤️', '😊', '🏠', '💼', '🚗', '🚶', '😴', '✨'];
