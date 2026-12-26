import { companyRoutes } from './company';
import type { Locale } from '../i18n';

export const industries = [
  {
    id: 'manufacturing',
    es: {
      slug: 'autopartes-y-manufactura', label: 'Autopartes y manufactura',
      summary: 'Documentación de calidad, cotizaciones y reportes de producción que se arman solos para que tu equipo los revise.',
      title: 'IA para autopartes y manufactura · Hec Sánchez', h1: 'Menos papeleo de calidad, más tiempo en la planta',
      intro: 'Tus clientes piden trazabilidad, evidencias y respuestas rápidas. Tu equipo las arma a mano. Ahí es donde la IA puede ayudar primero.',
      problems: ['Cada auditoría significa buscar evidencias en carpetas, correos y Excel.', 'Una cotización tarda días porque los costos viven en varios archivos.', 'Te enteras del problema de producción cuando ya cerró el turno.'],
      starts: [
        { title: 'Documentación de calidad', body: 'La IA junta la información y prepara el borrador. Tu gente de calidad lo revisa y lo firma.' },
        { title: 'Cotizaciones', body: 'A partir del plano y de tus costos, sale una primera versión lista para ajustar.' },
        { title: 'Reporte de turno', body: 'Producción, scrap y paros en un solo lugar, sin capturar dos veces.' },
      ],
    },
    en: {
      slug: 'auto-parts-and-manufacturing', label: 'Auto parts and manufacturing',
      summary: 'Quality documents, quotes and production reports prepared for your team to review.',
      title: 'AI for auto parts and manufacturing · Hec Sánchez', h1: 'Less quality paperwork, more time on the plant floor',
      intro: 'Your customers want traceability, evidence and quick answers. Your team puts them together by hand. That’s where AI can help first.',
      problems: ['Every audit means hunting for evidence in folders, emails and spreadsheets.', 'A quote takes days because costs live in several files.', 'You hear about a production problem after the shift has ended.'],
      starts: [
        { title: 'Quality documents', body: 'AI gathers the information and prepares a draft. Your quality team reviews and signs it.' },
        { title: 'Quotes', body: 'A first version based on the drawing and your costs, ready to adjust.' },
        { title: 'Shift report', body: 'Output, scrap and downtime in one place, without entering them twice.' },
      ],
    },
  },
  {
    id: 'logistics',
    es: {
      slug: 'logistica-y-aduanas', label: 'Logística y aduanas', summary: 'Documentos de embarque leídos y revisados, y respuestas a «¿dónde va mi carga?».',
      title: 'IA para logística y aduanas · Hec Sánchez', h1: 'Que nadie vuelva a capturar un documento de embarque dos veces',
      intro: 'Facturas, cartas porte, pedimentos y correos con los mismos datos en distinto formato. La IA puede leerlos, compararlos y avisarte cuando algo no cuadra.',
      problems: ['Tu equipo copia datos de un PDF a otro sistema todo el día.', 'Un error en un documento se descubre cuando la carga ya está detenida.', 'Los clientes preguntan «¿dónde va mi carga?» y alguien tiene que buscarlo.'],
      starts: [
        { title: 'Revisión de documentos', body: 'La IA extrae los datos, los compara y marca las diferencias. Una persona decide.' },
        { title: 'Estatus de embarques', body: 'Respuestas por WhatsApp o en un portal, con la información de tu rastreo.' },
        { title: 'Facturación', body: 'El viaje terminado y su evidencia llegan completos a quien factura.' },
      ],
    },
    en: {
      slug: 'logistics-and-customs', label: 'Logistics and customs', summary: 'Shipping documents read and checked, and answers to “where is my shipment?”',
      title: 'AI for logistics and customs · Hec Sánchez', h1: 'No one should have to type in a shipping document twice',
      intro: 'Invoices, waybills, customs entries and emails carry the same data in different formats. AI can read them, compare them and tell you when something doesn’t match.',
      problems: ['Your team spends the day copying data from PDFs into another system.', 'A document error only shows up once the shipment has been stopped.', 'Customers ask “where is my shipment?” and someone has to go and look.'],
      starts: [
        { title: 'Document checks', body: 'AI extracts the data, compares it and flags differences. A person decides.' },
        { title: 'Shipment status', body: 'Answers on WhatsApp or in a portal, using your tracking data.' },
        { title: 'Billing', body: 'Each finished trip and its proof of delivery reach the billing team complete.' },
      ],
    },
  },
  {
    id: 'distribution',
    es: {
      slug: 'distribucion-y-mayoreo', label: 'Distribución y mayoreo', summary: 'Pedidos que llegan por WhatsApp y entran al ERP sin volver a capturarse.',
      title: 'IA para distribuidoras y mayoristas · Hec Sánchez', h1: 'Del WhatsApp al ERP, sin volver a capturar el pedido',
      intro: 'Tus clientes piden por mensaje, audio y foto. La IA puede convertir todo eso en un pedido claro para que tu equipo solo lo confirme.',
      problems: ['Los pedidos se quedan en el WhatsApp de cada vendedor.', 'Se promete producto que ya no hay en almacén.', 'Las cotizaciones se mandan y nadie les da seguimiento.'],
      starts: [
        { title: 'Pedidos', body: 'La IA los lee, identifica los productos y los deja listos para confirmar en tu ERP.' },
        { title: 'Inventario', body: 'El vendedor consulta existencias y precios desde el teléfono.' },
        { title: 'Seguimiento', body: 'Recordatorios y borradores de mensaje para cada cotización abierta.' },
      ],
    },
    en: {
      slug: 'wholesale-distribution', label: 'Wholesale distribution', summary: 'WhatsApp orders that reach your ERP without being typed in again.',
      title: 'AI for wholesale distributors · Hec Sánchez', h1: 'From WhatsApp to your ERP, without typing the order again',
      intro: 'Your customers order by text, voice note and photo. AI can turn all of that into a clear order for your team to confirm.',
      problems: ['Orders get stuck in each salesperson’s WhatsApp.', 'Someone promises stock the warehouse no longer has.', 'Quotes go out and nobody follows up.'],
      starts: [
        { title: 'Orders', body: 'AI reads them, identifies the products and gets them ready to confirm in your ERP.' },
        { title: 'Inventory', body: 'Salespeople check stock and prices from their phones.' },
        { title: 'Follow-up', body: 'Reminders and draft messages for every open quote.' },
      ],
    },
  },
  {
    id: 'textiles',
    es: {
      slug: 'textil-y-confeccion', label: 'Textil y confección', summary: 'Seguimiento de cada orden y avisos antes de que un retraso llegue al cliente.',
      title: 'IA para textil y confección · Hec Sánchez', h1: 'Entérate del retraso antes que tu cliente',
      intro: 'Entre corte, confección, lavado y acabado, una orden pasa por muchas manos. Te ayudo a saber dónde va cada una sin perseguir a nadie.',
      problems: ['Para saber cómo va una orden hay que llamar a tres personas.', 'Los avances llegan en fotos y mensajes, y alguien los pasa a Excel.', 'El retraso se descubre la semana de la entrega.'],
      starts: [
        { title: 'Seguimiento de órdenes', body: 'El avance de cada etapa en un solo lugar, también el de tus maquiladores.' },
        { title: 'Avisos de retraso', body: 'Una alerta cuando una orden va más lenta de lo planeado.' },
        { title: 'Reportes para clientes', body: 'Un resumen de avance preparado por la IA y revisado por tu equipo.' },
      ],
    },
    en: {
      slug: 'textiles-and-apparel', label: 'Textiles and apparel', summary: 'Every order tracked, with a warning before a delay reaches your customer.',
      title: 'AI for textiles and apparel · Hec Sánchez', h1: 'Find out about the delay before your customer does',
      intro: 'Between cutting, sewing, washing and finishing, an order passes through many hands. I help you see where each one is without chasing anyone.',
      problems: ['Checking on an order means calling three people.', 'Updates arrive as photos and messages, and someone copies them into a spreadsheet.', 'The delay comes to light the week of delivery.'],
      starts: [
        { title: 'Order tracking', body: 'Progress at every stage in one place, including your subcontractors.' },
        { title: 'Delay alerts', body: 'A warning when an order is running slower than planned.' },
        { title: 'Customer reports', body: 'A progress summary prepared by AI and reviewed by your team.' },
      ],
    },
  },
] as const;

export type Industry = typeof industries[number];
export function industryHref(industry: Industry, locale: Locale) {
  return `${companyRoutes[locale].industries}${industry[locale].slug}/`;
}