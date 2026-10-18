import { z } from 'zod';

import { groupKinds } from './groupKinds';

export const groupFormSchema = z.object({
  kind: z.enum(groupKinds),
  name: z.string().trim().min(1, 'Введите название').max(80, 'Не больше 80 символов'),
});

export const renameGroupSchema = groupFormSchema.pick({ name: true });
export const groupPermissionsSchema = z.object({
  showStatus: z.boolean(),
  showLocation: z.boolean(),
  showActivity: z.boolean(),
  showBattery: z.boolean(),
});

export type GroupForm = z.infer<typeof groupFormSchema>;
export type RenameGroupForm = z.infer<typeof renameGroupSchema>;
export type GroupPermissionsForm = z.infer<typeof groupPermissionsSchema>;
