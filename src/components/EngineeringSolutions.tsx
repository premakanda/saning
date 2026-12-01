import { Link } from 'react-router';
import { Icon } from './Icon';
import { openContactModal } from '../lib/openContactModal';
import layout from './SiteLayout.module.css';
import styles from './EngineeringSolutions.module.css';

type Solution = {
  title: string;
  description: string;
  image: string;
  alt: string;
  href: string;
};

const solutions: Solution[] = [
  {
    title: 'Современная котельная',
    description:
      'Котёл, бойлер, коллекторы, насосные группы и автоматика — с удобным доступом к узлам обслуживания.',
    image: '/assets/engineering-solutions/boiler-room.webp',
    alt: '3D-визуализация котельной с котлом, бойлером, насосными группами и коллекторами',
    href: '/services/heating/',
  },
  {
    title: 'Система водоснабжения',
    description:
      'Разводка холодной и горячей воды, фильтрация, распределительные коллекторы и контроль давления.',
    image: '/assets/engineering-solutions/water-supply.webp',
    alt: '3D-визуализация системы водоснабжения с фильтрами, трубами и распределительным коллектором',
    href: '/services/water-supply/',
  },
  {
    title: 'Комфортное отопление',
    description:
      'Водяной тёплый пол, радиаторы и регулирование температуры с учётом особенностей помещений.',
    image: '/assets/engineering-solutions/underfloor-heating.webp',
    alt: '3D-визуализация водяного тёплого пола с коллекторами и радиатором',
    href: '/services/heating/',
  },
  {
    title: 'Система канализации',
    description:
      'Внутренние и наружные трубопроводы, необходимые уклоны, ревизии и доступ для обслуживания.',
    image: '/assets/engineering-solutions/sewerage.webp',
    alt: '3D-визуализация наружной канализации с трубопроводом и ревизионным колодцем',
    href: '/services/sewerage/',
  },
];

export function EngineeringSolutions() {
  return (
    <section
      id="about"
      className={styles.section}
      aria-labelledby="engineering-solutions-title"
    >
      <div className={styles.heading}>
        <h2 id="engineering-solutions-title">
          Инженерные решения для вашего дома
        </h2>
        <p className={styles.lead}>
          От разводки труб до комплексного оснащения котельной. Показываем, как
          могут быть организованы современные системы отопления, водоснабжения и
          канализации.
        </p>
      </div>
      <div className={styles.grid}>
        {solutions.map((solution) => (
          <article className={styles.card} key={solution.title}>
            <div className={styles.imageWrap}>
              <img
                src={solution.image}
                srcSet={`${solution.image.replace('.webp', '-480.webp')} 480w, ${solution.image.replace('.webp', '-800.webp')} 800w, ${solution.image} 1200w`}
                sizes="(min-width: 74rem) 548px, (min-width: 48rem) calc((100vw - 5.5rem) / 2), (min-width: 40rem) calc(100vw - 4rem), calc(100vw - 2rem)"
                alt={solution.alt}
                className={styles.image}
                width={1200}
                height={800}
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className={styles.cardBody}>
              <h3 className={styles.cardTitle}>{solution.title}</h3>
              <p className={styles.description}>{solution.description}</p>
              <Link className={styles.cardLink} to={solution.href}>
                Подробнее об услуге <Icon name="arrow-up-right" />
              </Link>
            </div>
          </article>
        ))}
      </div>
      <p className={styles.disclaimer}>
        Изображения — 3D-визуализации примеров инженерных решений, а не
        фотографии выполненных нами объектов. Конкретная схема и состав
        оборудования определяются индивидуально.
      </p>
      <button
        className={layout.primary}
        type="button"
        onClick={openContactModal}
      >
        Обсудить ваш проект <Icon name="arrow-up-right" />
      </button>
    </section>
  );
}
