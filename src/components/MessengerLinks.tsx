import styles from './MessengerLinks.module.css';
import { contacts } from '../config/contacts';

export function MessengerLinks({
  includeInstagram = false,
  className = '',
}: {
  includeInstagram?: boolean;
  compact?: boolean;
  className?: string | undefined;
}) {
  const channels = includeInstagram
    ? ['Telegram', 'Viber', 'WhatsApp', 'Instagram']
    : ['Telegram', 'Viber', 'WhatsApp'];
  return (
    <div className={`${styles.group} ${className}`} aria-label="Мессенджеры">
      {channels.map((name) =>
        name === 'Telegram' || name === 'Viber' ? (
          <a
            key={name}
            className={styles.pending}
            href={name === 'Telegram' ? contacts.telegram : contacts.viber}
            aria-label={`Написать в ${name}`}
          >
            <span
              aria-hidden="true"
              className={`${styles.icon} ${styles[name.toLowerCase()]}`}
            />
          </a>
        ) : (
          <span
            key={name}
            className={styles.pending}
            role="img"
            aria-label={`${name}: ссылка пока не предоставлена`}
            title={`${name}: ссылка пока не предоставлена`}
          >
            <span
              aria-hidden="true"
              className={`${styles.icon} ${styles[name.toLowerCase()]}`}
            />
          </span>
        ),
      )}
    </div>
  );
}
