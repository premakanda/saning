import type { selectPrices } from '../lib/pricing';
import styles from './ServicePrices.module.css';
import { ContactActions } from './ContactActions';

export function ServicePrices({
  prices,
}: {
  prices: ReturnType<typeof selectPrices>;
}) {
  if (!prices) return null;
  return (
    <section className={styles.section} aria-labelledby="prices-title">
      <h2 id="prices-title">Ориентировочные цены</h2>
      {prices.proposed && (
        <p className={styles.notice}>
          Предложенный прайс для локальной проверки. Цены не утверждены
          владельцем и недоступны в production.
        </p>
      )}
      <p>
        Все суммы в белорусских рублях (BYN). Работы не суммируются
        автоматически; выезд и дополнительные операции согласовываются отдельно.
      </p>
      <dl className={styles.list}>
        {prices.items.map((item) => (
          <div key={item.id} className={styles.row}>
            <dt>
              {item.title}
              {item.note && <small>{item.note}</small>}
            </dt>
            <dd>
              {item.requiresLegalScopeReview && item.legalScopeApproved !== true
                ? 'Недоступно для заказа до подтверждения права на работы'
                : `от ${item.from} руб./${item.unit}`}
            </dd>
          </div>
        ))}
      </dl>
      <p>{prices.disclaimer}</p>
      <ContactActions />
    </section>
  );
}
