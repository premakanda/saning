import { useEffect, useRef, useState } from 'react';
import type { ChatDraft } from '../lib/chatAdapter';
import { ContactForm, contactFormTitle } from './ContactForm';
import { Icon } from './Icon';
import styles from './ContactModal.module.css';

export function ContactModal() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [chatDraft, setChatDraft] = useState<ChatDraft>();
  useEffect(() => {
    const regular = () => setChatDraft(undefined);
    const fromChat = (event: Event) => {
      if (!(event instanceof CustomEvent)) return;
      const value: unknown = event.detail;
      if (
        value &&
        typeof value === 'object' &&
        'id' in value &&
        'description' in value &&
        typeof value.id === 'string' &&
        typeof value.description === 'string'
      ) {
        setChatDraft({ id: value.id, description: value.description });
      }
    };
    window.addEventListener('aquaprema-contact', regular);
    window.addEventListener('aquaprema-chat-lead', fromChat);
    return () => {
      window.removeEventListener('aquaprema-contact', regular);
      window.removeEventListener('aquaprema-chat-lead', fromChat);
    };
  }, []);
  return (
    <dialog
      id="contact-modal"
      ref={dialog}
      aria-labelledby="modal-title"
      className={styles.dialog}
    >
      <div className={styles.heading}>
        <h2 id="modal-title">{contactFormTitle}</h2>
        <button
          type="button"
          aria-label="Закрыть форму"
          onClick={() => dialog.current?.close()}
          autoFocus
        >
          <Icon name="close" />
        </button>
      </div>
      <ContactForm
        key={chatDraft?.id ?? 'regular'}
        labelledBy="modal-title"
        chatDraft={chatDraft}
      />
    </dialog>
  );
}
