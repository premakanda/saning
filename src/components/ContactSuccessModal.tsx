import { useEffect, useRef } from 'react';
import { Icon } from './Icon';
import modal from './ContactModal.module.css';
import formStyles from './ContactForm.module.css';
import styles from './ContactSuccessModal.module.css';

export function ContactSuccessModal() {
  const dialog = useRef<HTMLDialogElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const show = (event: Event) => {
      if (!(event instanceof CustomEvent)) return;
      const target: unknown = event.detail;
      returnFocus.current = target instanceof HTMLElement ? target : null;
      if (!dialog.current?.open) dialog.current?.showModal();
    };
    window.addEventListener('aquaprema-contact-success', show);
    return () => window.removeEventListener('aquaprema-contact-success', show);
  }, []);

  function close() {
    dialog.current?.close();
  }

  return (
    <dialog
      id="contact-success-modal"
      ref={dialog}
      className={`${modal.dialog} ${styles.dialog}`}
      aria-labelledby="contact-success-title"
      aria-describedby="contact-success-description"
      onClose={() => {
        const target = returnFocus.current;
        if (
          target?.isConnected &&
          target.getClientRects().length &&
          !target.matches(':disabled, [inert], [hidden]')
        ) {
          target.focus({ preventScroll: true });
        }
        returnFocus.current = null;
      }}
    >
      <div className={modal.heading}>
        <button
          className={styles.close}
          type="button"
          aria-label="Закрыть подтверждение отправки"
          onClick={close}
        >
          <Icon name="close" />
        </button>
      </div>
      <div className={styles.icon}>
        <Icon name="check" large />
      </div>
      <h2 id="contact-success-title">Заявка успешно отправлена!</h2>
      <p id="contact-success-description">
        Спасибо за обращение! Мы свяжемся с вами в ближайшее время
      </p>
      <button
        className={formStyles.button}
        type="button"
        onClick={close}
        autoFocus
      >
        Закрыть
      </button>
    </dialog>
  );
}
