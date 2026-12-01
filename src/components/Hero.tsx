import { ContactActions } from './ContactActions';
import { contacts } from '../config/contacts';
import { Icon } from './Icon';
import styles from './Hero.module.css';
export function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.copy}>
        <h1 id="hero-title">
          Инженерные системы
          <br />
          <span>для комфорта</span>
          <br />
          вашего дома.
        </h1>
        <p className={styles.description}>{contacts.description}</p>
        <div className={styles.ctaGroup}>
          <ContactActions />
        </div>
        <p className={styles.region}>
          <Icon name="check" />
          {contacts.region}
        </p>
      </div>
    </section>
  );
}
