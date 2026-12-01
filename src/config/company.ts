type CompanyConfig = {
  brandRu: string;
  brandLatin: string;
  brandDescriptor: string;
  legalForm: string;
  legalStatus: string;
  fullName: string;
  taxId: string;
  serviceArea: string;
  phone: string;
  phoneHref: string;
  email: string;
  workHours: readonly string[];
  registeredAddress: string | null;
  registrationDetails: string | null;
  privacyContact: string | null;
  domain: string | null;
  legalDataVerified: boolean;
};
function requiredValue(name: string, value: string | undefined) {
  if (!value?.trim())
    throw new Error(
      `Set ${name} in the local environment before starting or building the site.`,
    );
  return value.trim();
}

const phone = requiredValue(
  'VITE_COMPANY_PHONE',
  import.meta.env.VITE_COMPANY_PHONE,
);

export const company: CompanyConfig = {
  brandRu: 'АкваПрема',
  brandLatin: 'AquaPrema',
  brandDescriptor: 'Инженерные системы',
  legalForm: 'ИП',
  legalStatus: 'Индивидуальный предприниматель',
  fullName: requiredValue(
    'VITE_COMPANY_FULL_NAME',
    import.meta.env.VITE_COMPANY_FULL_NAME,
  ),
  taxId: requiredValue(
    'VITE_COMPANY_TAX_ID',
    import.meta.env.VITE_COMPANY_TAX_ID,
  ),
  serviceArea: 'Минск и Минская область',
  phone,
  phoneHref: `tel:+${phone.replace(/\D/g, '')}`,
  email: requiredValue(
    'VITE_COMPANY_EMAIL',
    import.meta.env.VITE_COMPANY_EMAIL,
  ),
  workHours: ['Пн–Пт: 9:00–18:00', 'Сб–Вс: по договорённости'],
  registeredAddress: null,
  registrationDetails: null,
  privacyContact: null,
  domain: null,
  legalDataVerified: false,
};
