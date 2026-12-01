import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { crmApiUrl, submitCrmLead } from '../lib/submitCrmLead';
import type { CrmLead } from '../lib/submitCrmLead';
import { validatePhone } from '../lib/validatePhone';
import { Link } from 'react-router';
import { Icon } from './Icon';
import styles from './ContactForm.module.css';
import { chatApiUrl, confirmChatLead } from '../lib/chatAdapter';
import type { ChatDraft } from '../lib/chatAdapter';

type Submission =
  | { status: 'idle' | 'loading' | 'success' }
  | { status: 'error'; message: string };

export const contactFormTitle = 'Оставить заявку';

function applyPhoneMask(input: HTMLInputElement) {
  const cursor = input.selectionStart ?? input.value.length;
  let digits = input.value.replace(/\D/g, '');
  let digitsBeforeCursor = input.value
    .slice(0, cursor)
    .replace(/\D/g, '').length;
  if (digits.length > 9 && digits.startsWith('375')) {
    digits = digits.slice(3);
    digitsBeforeCursor -= 3;
  } else if (digits.length === 11 && digits.startsWith('80')) {
    digits = digits.slice(2);
    digitsBeforeCursor -= 2;
  }
  digits = digits.slice(0, 9);
  let formatted = '';
  if (digits) formatted = `(${digits.slice(0, 2)}`;
  if (digits.length >= 2) formatted += ') ';
  if (digits.length > 2) formatted += digits.slice(2, 5);
  if (digits.length > 5) formatted += `-${digits.slice(5, 7)}`;
  if (digits.length > 7) formatted += `-${digits.slice(7, 9)}`;
  input.value = formatted;

  const targetDigits = Math.max(0, Math.min(digitsBeforeCursor, digits.length));
  let position = 0;
  let seenDigits = 0;
  while (position < formatted.length && seenDigits < targetDigits) {
    if (/\d/.test(formatted[position] ?? '')) seenDigits += 1;
    position += 1;
  }
  while (position < formatted.length && /\D/.test(formatted[position] ?? '')) {
    position += 1;
  }
  input.setSelectionRange(position, position);
}

export function ContactForm({
  labelledBy,
  chatDraft,
}: {
  labelledBy?: string;
  chatDraft?: ChatDraft | undefined;
}) {
  const id = useId();
  const titleId = labelledBy ?? `${id}-title`;
  const [ready, setReady] = useState(false);
  const [submission, setSubmission] = useState<Submission>({ status: 'idle' });
  const sending = useRef(false);
  const pending = useRef(new Map<string, string>());
  const loading = submission.status === 'loading';
  const apiAvailable = chatDraft ? Boolean(chatApiUrl) : Boolean(crmApiUrl);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || !apiAvailable || sending.current) return;

    const form = event.currentTarget;
    const nameInput = form.elements.namedItem('name');
    const phoneInput = form.elements.namedItem('phone');
    const commentInput = form.elements.namedItem('comment');
    if (
      !(nameInput instanceof HTMLInputElement) ||
      !(phoneInput instanceof HTMLInputElement) ||
      !(commentInput instanceof HTMLTextAreaElement)
    )
      return;

    const name = nameInput.value.trim();
    const comment = commentInput.value.trim();
    nameInput.setCustomValidity(
      /^[\p{L}\p{M}][\p{L}\p{M}\p{N} .'’-]*$/u.test(name)
        ? ''
        : 'Укажите имя, начинающееся с буквы.',
    );
    phoneInput.setCustomValidity(
      validatePhone(`+375${phoneInput.value.replace(/\D/g, '')}`)
        ? ''
        : 'Введите 9 цифр номера после +375.',
    );
    let commentError = '';
    if (!comment) {
      commentError = 'Опишите, какие работы необходимо выполнить.';
    } else if (commentInput.value.length > (chatDraft ? 2000 : 1000)) {
      commentError = `Сократите описание до ${chatDraft ? 2000 : 1000} символов.`;
    } else if (
      // eslint-disable-next-line no-control-regex -- The CRM allows tabs and line breaks.
      /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(comment)
    ) {
      commentError = 'Удалите управляющие символы из описания.';
    }
    commentInput.setCustomValidity(commentError);
    if (!form.reportValidity()) return;

    sending.current = true;
    setSubmission({ status: 'loading' });
    const lead: CrmLead = {
      name,
      phone: `+375${phoneInput.value.replace(/\D/g, '').slice(-9)}`,
      comment,
    };
    const body = JSON.stringify(lead);
    try {
      const key = pending.current.get(body) ?? crypto.randomUUID();
      pending.current.set(body, key);
      const error = chatDraft
        ? await confirmChatLead(chatDraft, lead, key)
        : await submitCrmLead(body, key);
      if (error) {
        setSubmission({ status: 'error', message: error });
        return;
      }
      pending.current.delete(body);
      form.reset();
      setSubmission({ status: 'success' });
      if (chatDraft)
        window.dispatchEvent(new Event('aquaprema-chat-confirmed'));
    } catch (error) {
      setSubmission({
        status: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Не удалось подтвердить отправку. Проверьте соединение и попробуйте ещё раз.',
      });
    } finally {
      sending.current = false;
    }
  }

  return (
    <form
      className={styles.form}
      aria-labelledby={titleId}
      aria-describedby={`${id}-intro ${id}-notice`}
      onSubmit={handleSubmit}
      onInput={(event) => {
        if (
          event.target instanceof HTMLInputElement ||
          event.target instanceof HTMLTextAreaElement
        ) {
          event.target.setCustomValidity('');
        }
        if (submission.status !== 'idle' && !loading) {
          setSubmission({ status: 'idle' });
        }
      }}
    >
      {labelledBy === undefined && <h3 id={titleId}>{contactFormTitle}</h3>}
      <p className={styles.intro} id={`${id}-intro`}>
        Расскажите, что необходимо сделать, и мы свяжемся с вами для уточнения
        деталей
      </p>
      <label htmlFor={`${id}-name`}>Ваше имя</label>
      <input
        id={`${id}-name`}
        name="name"
        autoComplete="given-name"
        placeholder="Как к вам обращаться?"
        maxLength={120}
        required
        readOnly={loading}
      />
      <label htmlFor={`${id}-phone`}>Номер телефона</label>
      <div className={styles.phoneField}>
        <span id={`${id}-phone-prefix`}>+375</span>
        <input
          id={`${id}-phone`}
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          aria-describedby={`${id}-phone-prefix`}
          required
          maxLength={40}
          readOnly={loading}
          placeholder="(XX) XXX-XX-XX"
          pattern="\([0-9]{2}\) [0-9]{3}-[0-9]{2}-[0-9]{2}"
          onInput={(event) => applyPhoneMask(event.currentTarget)}
          onKeyDown={(event) => {
            const input = event.currentTarget;
            const start = input.selectionStart;
            if (start === null || start !== input.selectionEnd) return;
            let position = start;
            if (event.key === 'Backspace') {
              while (position > 0 && /\D/.test(input.value[position - 1] ?? ''))
                position -= 1;
            } else if (event.key === 'Delete') {
              while (
                position < input.value.length &&
                /\D/.test(input.value[position] ?? '')
              )
                position += 1;
            }
            if (position !== start) input.setSelectionRange(position, position);
          }}
        />
      </div>
      <label htmlFor={`${id}-comment`}>
        Какие работы необходимо выполнить?
      </label>
      <textarea
        id={`${id}-comment`}
        name="comment"
        rows={4}
        maxLength={chatDraft ? 2000 : 1000}
        defaultValue={chatDraft?.description ?? ''}
        required
        readOnly={loading}
        aria-describedby={`${id}-comment-hint`}
        placeholder="Например: заменить радиатор, установить бойлер или сделать разводку труб"
      />
      <p className={styles.hint} id={`${id}-comment-hint`}>
        Достаточно нескольких слов. Детали уточним при разговоре
      </p>
      <p className={styles.hint} id={`${id}-notice`}>
        {apiAvailable
          ? 'Имя, номер телефона и описание работ из заявки передаются в CRM «АкваПрема», чтобы связаться с вами и обсудить работы. '
          : 'Отправка заявок через сайт пока недоступна. Для обращения используйте телефон или почту в контактах. '}
        <Link
          to="/privacy/"
          onClick={(event) => event.currentTarget.closest('dialog')?.close()}
        >
          Обработка персональных данных
        </Link>
        .{' '}
        <Link
          to="/cookies/"
          onClick={(event) => event.currentTarget.closest('dialog')?.close()}
        >
          Cookie и настройки браузера
        </Link>
        .
      </p>
      <button
        className={styles.button}
        type="submit"
        disabled={!ready || !apiAvailable || loading}
      >
        {loading ? 'Отправляем…' : 'Отправить заявку'}
      </button>
      <p role="status">{loading && 'Заявка отправляется.'}</p>
      {submission.status === 'success' && (
        <div className={styles.success}>
          <span className={styles.successIcon}>
            <Icon name="telegram" large />
          </span>
          <div role="status">
            <strong>Заявка отправлена</strong>
            <p>
              Спасибо! Ваша заявка принята. Мы свяжемся с вами для уточнения
              деталей
            </p>
          </div>
          <button
            className={styles.successClose}
            type="button"
            aria-label="Закрыть подтверждение отправки"
            onClick={(event) => {
              setSubmission({ status: 'idle' });
              event.currentTarget.closest('dialog')?.close();
            }}
          >
            <Icon name="close" />
          </button>
        </div>
      )}
      {submission.status === 'error' && (
        <p role="alert" className={styles.notice}>
          {submission.message}
        </p>
      )}
    </form>
  );
}
