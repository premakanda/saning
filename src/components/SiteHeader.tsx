import { Link } from 'react-router';
import { contacts, navigation } from '../config/contacts';
import { ThemeToggle } from './ThemeToggle';
import { MobileMenu } from './MobileMenu';
import { Icon } from './Icon';
import { openContactModal } from '../lib/openContactModal';
import { Brand } from './Brand';
import styles from './SiteLayout.module.css';

export function SiteHeader() {
  return (
    <div className={styles.headerShell}>
      <header className={styles.header}>
        <Link className={styles.brand} to="/" aria-label="АкваПрема — главная">
          <Brand compact />
        </Link>
        <nav className={styles.desktopNav} aria-label="Основная навигация">
          {navigation.map((item) => (
            <Link to={item.href} key={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className={styles.actions}>
          <button
            className={styles.headerCta}
            type="button"
            onClick={openContactModal}
          >
            Оставить заявку
          </button>
          <a
            className={styles.phone}
            href={contacts.phone.href}
            aria-label={`Позвонить ${contacts.brand}: ${contacts.phone.carrier} ${contacts.phone.label}`}
          >
            <Icon name="phone" />
            <span className={styles.headerPhoneNumber}>
              <span className={styles.phoneCarrier}>
                {contacts.phone.carrier}{' '}
              </span>
              {contacts.phone.label}
            </span>
          </a>
          <ThemeToggle compact />
          <MobileMenu />
        </div>
      </header>
    </div>
  );
}
