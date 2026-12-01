import styles from './AboutCompany.module.css';

export function AboutCompany() {
  return (
    <section
      id="about-company"
      className={styles.section}
      aria-labelledby="about-company-title"
    >
      <h2 id="about-company-title">
        Современные инженерные решения для вашего дома
      </h2>
      <div className={styles.description}>
        <p>
          Выполняем монтаж систем отопления, водоснабжения, канализации и
          сантехнического оборудования в Минске и Минской области.
        </p>
        <p>
          Предлагаем практичные технические решения, подбираем оборудование с
          учётом особенностей объекта и уделяем внимание качеству каждого этапа
          монтажа.
        </p>
      </div>
    </section>
  );
}
