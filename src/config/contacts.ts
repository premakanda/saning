import { company } from './company';

export type ContactConfig = {
  brand: string;
  description: string;
  phone: { label: string; href: string; carrier: string };
  email: { label: string; href: string };
  telegram: string;
  viber: string;
  region: string;
  hours: readonly string[];
  copyrightStartYear: number;
};

export const contacts: ContactConfig = {
  brand: company.brandRu,
  description:
    'Монтаж и проектирование систем отопления, водоснабжения и канализации.',
  phone: {
    label: company.phone,
    href: company.phoneHref,
    carrier: 'A1',
  },
  email: { label: company.email, href: `mailto:${company.email}` },
  telegram: `https://t.me/+${company.phoneHref.replace(/\D/g, '')}`,
  viber: `viber://chat?number=%2B${company.phoneHref.replace(/\D/g, '')}`,
  region: 'Работаем по Минску и Минской области.',
  hours: company.workHours,
  copyrightStartYear: 2026,
};

export const navigation = [
  { label: 'Главная', href: '/' },
  { label: 'Услуги', href: '/services/' },
  { label: 'Статьи', href: '/articles/' },
  { label: 'Контакты', href: '/contacts/' },
];
