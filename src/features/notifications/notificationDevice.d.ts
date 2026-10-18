export function getDevicePushToken(): Promise<string | null>;
export function subscribeToPushResponses(onResponse: (data: unknown) => void): () => void;
export function getLastPushResponse(): Promise<unknown | null>;
export function clearLastPushResponse(): Promise<void>;
