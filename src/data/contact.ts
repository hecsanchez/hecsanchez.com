/** Existing contact destinations. An empty WhatsApp setting hides every WhatsApp link. */
export const contactInfo = {
  email: 'hi@hecsanchez.com',
  linkedin: 'https://www.linkedin.com/in/hecsanchez/',
  github: 'https://github.com/hecsanchez',
  calLink: 'hecsanchez/30min',
  whatsappNumber: '',
  whatsappMessage: {
    es: 'Hola Hec, quiero platicar sobre los sistemas de mi empresa.',
    en: 'Hi Hec, I would like to talk about my company’s systems.',
  },
};

export function whatsappHref(locale: 'es' | 'en'): string | undefined {
  const number = contactInfo.whatsappNumber;
  if (!/^[1-9]\d{7,14}$/.test(number)) return undefined;
  return `https://wa.me/${number}?text=${encodeURIComponent(contactInfo.whatsappMessage[locale])}`;
}