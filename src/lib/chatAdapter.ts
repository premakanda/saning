import type { CrmLead } from './submitCrmLead';

export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
};
export type ChatDraft = { id: string; description: string };
type PendingMessage = { key: string; content: string };
export const chatApiUrl = (import.meta.env.VITE_CRM_CHAT_API_URL || '').replace(
  /\/$/,
  '',
);
const sessionKey = 'aquaprema-chat-session';
const pendingKey = 'aquaprema-chat-pending';
let session: { token: string; expiresAt: string } | undefined;
let starting: Promise<void> | undefined;
let pendingMessage: PendingMessage | undefined;
let draftKey: string | undefined;

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Некорректный ответ CRM. Повторите попытку.');
  }
  return value as Record<string, unknown>;
}
function string(value: unknown): string {
  if (typeof value !== 'string' || !value)
    throw new Error('Некорректный ответ CRM.');
  return value;
}
export class ChatApiError extends Error {
  constructor(public status: number) {
    super(
      status === 401
        ? 'Сессия завершена. Начните новую консультацию.'
        : status === 409
          ? 'Диалог занят или данные изменились. Обновите историю и повторите действие. Для устаревшей заявки подготовьте описание заново.'
          : status === 429
            ? 'Слишком много запросов. Повторите через минуту.'
            : 'Не удалось подтвердить действие. Повторите попытку или оставьте обычную заявку.',
    );
  }
}
async function request(path: string, body?: unknown, key?: string) {
  if (!chatApiUrl)
    throw new Error(
      'Чат временно недоступен. Вы можете оставить обычную заявку.',
    );
  const response = await fetch(`${chatApiUrl}/chat/${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    credentials: 'omit',
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(path === 'sessions'
        ? {}
        : { Authorization: `Bearer ${session?.token ?? ''}` }),
      ...(key ? { 'Idempotency-Key': key } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new ChatApiError(response.status);
  const result: unknown = await response.json();
  return object(object(result).data);
}
async function initialize() {
  const saved = sessionStorage.getItem(sessionKey);
  if (saved) {
    const data = object(JSON.parse(saved));
    session = { token: string(data.token), expiresAt: string(data.expiresAt) };
    if (Date.parse(session.expiresAt) <= Date.now())
      throw new ChatApiError(401);
  }
  if (!session) {
    const data = await request('sessions', {});
    session = { token: string(data.token), expiresAt: string(data.expiresAt) };
    sessionStorage.setItem(sessionKey, JSON.stringify(session));
  }
  const savedPending = sessionStorage.getItem(pendingKey);
  if (savedPending) {
    const value = object(JSON.parse(savedPending));
    pendingMessage = { key: string(value.key), content: string(value.content) };
  }
}
async function ensureSession() {
  starting ??= initialize().catch((error: unknown) => {
    starting = undefined;
    throw error;
  });
  await starting;
}
export async function chatHistory(): Promise<ChatMessage[]> {
  await ensureSession();
  const data = await request('history');
  if (!Array.isArray(data.messages))
    throw new Error('Не удалось восстановить историю.');
  return data.messages.map((value: unknown) => {
    const message = object(value);
    if (message.direction !== 'INBOUND' && message.direction !== 'OUTBOUND')
      throw new Error('Некорректное направление сообщения.');
    return {
      id: string(message.id),
      role: message.direction === 'INBOUND' ? 'user' : 'assistant',
      text: string(message.content),
    };
  });
}
export function pendingChatText() {
  return pendingMessage?.content ?? '';
}
export async function sendChatMessage(content: string) {
  await ensureSession();
  if (pendingMessage && pendingMessage.content !== content)
    throw new Error('Сначала повторите отправку предыдущего сообщения.');
  pendingMessage ??= { key: crypto.randomUUID(), content };
  sessionStorage.setItem(pendingKey, JSON.stringify(pendingMessage));
  const data = await request('messages', { content }, pendingMessage.key);
  string(data.reply);
  pendingMessage = undefined;
  sessionStorage.removeItem(pendingKey);
  draftKey = undefined;
}
export async function prepareChatLead(): Promise<ChatDraft> {
  await ensureSession();
  if (pendingMessage)
    throw new Error('Сначала подтвердите отправку предыдущего сообщения.');
  draftKey ??= crypto.randomUUID();
  const data = await request('lead-draft', {}, draftKey);
  const draft = object(data.draft);
  return { id: string(draft.id), description: string(draft.description) };
}
export async function confirmChatLead(
  draft: ChatDraft,
  lead: CrmLead,
  key: string,
) {
  await ensureSession();
  const data = await request(
    'lead-confirmation',
    {
      draftId: draft.id,
      confirmed: true,
      name: lead.name,
      phone: lead.phone,
      description: lead.comment,
    },
    key,
  );
  if (data.accepted !== true) throw new Error('Заявка не подтверждена.');
}
export function resetChatSession() {
  sessionStorage.removeItem(sessionKey);
  sessionStorage.removeItem(pendingKey);
  session = undefined;
  starting = undefined;
  pendingMessage = undefined;
  draftKey = undefined;
}
