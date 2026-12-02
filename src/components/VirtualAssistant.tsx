import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  ChatApiError,
  chatHistory,
  pendingChatText,
  prepareChatLead,
  resetChatSession,
  sendChatMessage,
} from '../lib/chatAdapter';
import type { ChatMessage } from '../lib/chatAdapter';
import {
  openChatContactModal,
  openContactModal,
} from '../lib/openContactModal';
import { Icon } from './Icon';
import mark from '../assets/brand/aquatechpro-mark-48.webp';
import markLarge from '../assets/brand/aquatechpro-mark-96.webp';
import styles from './VirtualAssistant.module.css';

const greeting: ChatMessage = {
  id: 'greeting',
  role: 'assistant',
  text: 'Здравствуйте! Как к вам обращаться?',
};

export function VirtualAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([greeting]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [expired, setExpired] = useState(false);
  const [revision, setRevision] = useState(0);
  const [ready, setReady] = useState(false);
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const conversation = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener('aquaprema-open-assistant', show);
    return () => window.removeEventListener('aquaprema-open-assistant', show);
  }, []);

  useEffect(() => {
    const refresh = () => setRevision((value) => value + 1);
    window.addEventListener('aquaprema-chat-confirmed', refresh);
    return () =>
      window.removeEventListener('aquaprema-chat-confirmed', refresh);
  }, []);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    busy.current = true;
    void chatHistory()
      .then((history) => {
        if (cancelled) return;
        setMessages([greeting, ...history]);
        const text = pendingChatText();
        if (text) setDraft(text);
        setPending(Boolean(text));
        setReady(true);
        setError('');
        setExpired(false);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setError(
          error instanceof Error
            ? error.message
            : 'Не удалось восстановить чат.',
        );
        setExpired(error instanceof ChatApiError && error.status === 401);
        setReady(false);
      })
      .finally(() => {
        if (!cancelled) busy.current = false;
      });
    return () => {
      cancelled = true;
    };
  }, [open, revision]);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  useEffect(() => {
    conversation.current?.scrollTo({ top: conversation.current.scrollHeight });
  }, [messages, loading, open]);

  function dismiss() {
    setOpen(false);
    launcher.current?.focus();
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !ready || busy.current) return;
    busy.current = true;
    setLoading(true);
    setError('');
    try {
      await sendChatMessage(text);
      setDraft('');
      setPending(false);
      setMessages([greeting, ...(await chatHistory())]);
    } catch (error) {
      setPending(Boolean(pendingChatText()));
      setError(
        error instanceof Error ? error.message : 'Не удалось получить ответ.',
      );
      setExpired(error instanceof ChatApiError && error.status === 401);
    } finally {
      busy.current = false;
      setLoading(false);
      input.current?.focus();
    }
  }

  async function prepareLead() {
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    setError('');
    try {
      const prepared = await prepareChatLead();
      setOpen(false);
      openChatContactModal(prepared);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Не удалось подготовить описание.',
      );
      setExpired(error instanceof ChatApiError && error.status === 401);
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }

  return (
    <aside className={styles.widget} aria-label="Виртуальный помощник">
      <button
        ref={launcher}
        className={styles.launcher}
        type="button"
        aria-expanded={open}
        aria-controls="assistant-chat"
        onClick={() => setOpen((value) => !value)}
      >
        <Icon name="message" />
        <span>Есть вопросы? Спроси у меня!</span>
      </button>
      <section
        id="assistant-chat"
        hidden={!open}
        className={styles.panel}
        role="dialog"
        aria-labelledby="assistant-title"
        aria-describedby="assistant-subtitle"
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.stopPropagation();
            dismiss();
          }
        }}
      >
        <header className={styles.header}>
          <img
            className={styles.logo}
            src={mark}
            srcSet={`${mark} 48w, ${markLarge} 96w`}
            sizes="32px"
            width={32}
            height={39}
            alt=""
          />
          <div>
            <h2 id="assistant-title">Помощник АкваПрема</h2>
            <p id="assistant-subtitle">Виртуальный консультант</p>
          </div>
          <button type="button" onClick={dismiss} aria-label="Свернуть чат">
            <span className={styles.minimize} aria-hidden="true" />
          </button>
          <button type="button" onClick={dismiss} aria-label="Закрыть чат">
            <Icon name="close" />
          </button>
        </header>
        <div
          ref={conversation}
          className={styles.messages}
          role="log"
          aria-label="Переписка"
          aria-live="polite"
        >
          {messages.map((message) => (
            <div
              key={message.id}
              className={
                message.role === 'user' ? styles.userRow : styles.assistantRow
              }
            >
              {message.role === 'assistant' && (
                <span className={styles.avatar} aria-hidden="true">
                  <img src={mark} width={24} height={29} alt="" />
                </span>
              )}
              <p
                className={
                  message.role === 'user' ? styles.user : styles.assistant
                }
              >
                <strong className={styles.srOnly}>
                  {message.role === 'user' ? 'Вы' : 'Помощник'}
                </strong>
                {message.text}
              </p>
            </div>
          ))}
          {loading && (
            <div
              className={styles.typing}
              role="status"
              aria-label="Помощник готовит ответ"
            >
              <span />
              <span />
              <span />
            </div>
          )}
        </div>
        <p role="status" className={styles.notice}>
          {!ready && open && !error ? 'Подключаемся…' : ''}
        </p>
        {error && (
          <p role="alert" className={styles.notice}>
            {error}
          </p>
        )}
        {error && !loading && (
          <button
            type="button"
            className={styles.request}
            onClick={() => {
              if (expired) {
                resetChatSession();
                setMessages([greeting]);
                setDraft('');
                setPending(false);
              }
              setRevision((value) => value + 1);
            }}
          >
            {expired ? 'Начать новую консультацию' : 'Обновить историю'}
          </button>
        )}
        <form className={styles.composer} onSubmit={send}>
          <label className={styles.srOnly} htmlFor="assistant-message">
            Ваш вопрос
          </label>
          <textarea
            ref={input}
            id="assistant-message"
            rows={2}
            placeholder="Напишите ваш вопрос…"
            maxLength={1600}
            value={draft}
            readOnly={loading || pending || !ready || expired}
            onChange={(event) => setDraft(event.target.value)}
          />
          <button
            type="submit"
            aria-label={pending ? 'Повторить отправку' : 'Отправить сообщение'}
            disabled={loading || !ready || expired || !draft.trim()}
          >
            <Icon name="telegram" />
          </button>
        </form>
        <div className={styles.actions}>
          <button
            className={styles.request}
            type="button"
            disabled={loading}
            onClick={() => {
              if (ready && !pending && !expired && messages.length > 1) {
                void prepareLead();
              } else {
                setOpen(false);
                openContactModal();
              }
            }}
          >
            Оставить заявку
          </button>
          <button
            className={styles.request}
            type="button"
            disabled={loading || (!ready && !error)}
            onClick={() => {
              if (busy.current) return;
              try {
                resetChatSession();
                setMessages([greeting]);
                setDraft('');
                setPending(false);
                setError('');
                setExpired(false);
                setReady(false);
                setRevision((value) => value + 1);
              } catch {
                setError(
                  'Не удалось очистить чат. Проверьте настройки браузера.',
                );
              }
            }}
          >
            Очистить чат
          </button>
        </div>
      </section>
    </aside>
  );
}
