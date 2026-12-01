import { openAssistant } from '../lib/openAssistant';
import { openContactModal } from '../lib/openContactModal';
import { Icon } from './Icon';
import layout from './SiteLayout.module.css';
import styles from './ContactActions.module.css';

export function ContactActions() {
  return (
    <div className={styles.group}>
      <button
        className={layout.primary}
        type="button"
        onClick={openContactModal}
      >
        Оставить заявку <Icon name="arrow-up-right" />
      </button>
      <button
        className={styles.secondary}
        type="button"
        onClick={openAssistant}
      >
        <Icon name="message" /> Получить консультацию
      </button>
    </div>
  );
}
