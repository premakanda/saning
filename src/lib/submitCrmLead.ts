export type CrmLead = {
  name: string;
  phone: string;
  comment: string;
};

export const crmApiUrl = import.meta.env.VITE_CRM_API_URL?.trim() || '';

export async function submitCrmLead(body: string, key: string) {
  const response = await fetch(crmApiUrl, {
    method: 'POST',
    credentials: 'omit',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
    body,
    signal: AbortSignal.timeout(15_000),
  });

  const result: unknown =
    response.status === 202 ? await response.json() : null;
  if (
    !result ||
    typeof result !== 'object' ||
    !('data' in result) ||
    !result.data ||
    typeof result.data !== 'object' ||
    !('accepted' in result.data) ||
    result.data.accepted !== true
  ) {
    if (response.status === 429 || response.status === 503) {
      return 'CRM временно недоступна. Повторите отправку через минуту.';
    }
    return 'Не удалось подтвердить отправку. Попробуйте ещё раз.';
  }
}
