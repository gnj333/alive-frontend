import { createEffect, createEvent, createStore, sample } from 'effector';

import { getHealth } from './api';

export const healthCheckRequested = createEvent();

const healthCheckFx = createEffect(getHealth);

export const $health = createStore<Awaited<ReturnType<typeof getHealth>> | null>(null)
  .on(healthCheckFx.doneData, (_, health) => health)
  .reset(healthCheckFx.fail);

export const $healthError = createStore<string | null>(null)
  .on(healthCheckFx.fail, () => 'Backend недоступен')
  .reset(healthCheckRequested);

export const $isHealthLoading = healthCheckFx.pending;

sample({
  clock: healthCheckRequested,
  target: healthCheckFx,
});
