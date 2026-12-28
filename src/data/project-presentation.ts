import type { Locale } from '../i18n';
import type { ProjectImage } from './projects';

type Copy = { es: string; en: string };
const replacements: Record<string, ProjectImage> = {
  'lia/02-configuracion-proyecto.webp': {
    file: 'lia/configuration-public.webp', responsiveWidths: [640, 960, 1440],
    alt: { es: 'Configuración de conocimiento, canales y comportamiento del agente de LÍA con datos ficticios de captura.', en: 'LÍA agent knowledge, channels and behaviour configuration with fictional capture data.' },
    caption: { es: 'Configuración del agente en LÍA, producto en producción que atiende clientes reales. Esta captura usa datos ficticios para proteger su información.', en: 'Agent configuration in LÍA, a production product serving real clients. This capture uses fictional data to protect their information.' },
  },
  'the-woods-crm/hero.png': {
    file: 'the-woods-crm/record-demo.webp', responsiveWidths: [640, 960, 1440],
    alt: { es: 'Expediente del CRM real de The Woods con cotización y etapas de entrega; datos ficticios de demostración.', en: 'The real Woods CRM sales record with a quote and delivery stages; fictional demo data.' },
    caption: { es: 'Cotización y seguimiento de entrega en el CRM de The Woods. Los nombres, importes, fechas y referencias son datos ficticios de demostración confirmados por el dueño del producto. Esta vista no muestra la bandeja de WhatsApp ni el inventario.', en: 'Quote and delivery tracking in The Woods CRM. Names, amounts, dates and references are fictional demo data confirmed by the product owner. This view does not show the WhatsApp inbox or inventory.' },
  },
  'hubspot-lead-routing/hero.png': {
    file: 'hubspot-lead-routing/hero-public.webp', responsiveWidths: [640, 960, 1440],
    alt: { es: 'Vista de agentes en turno de Estateflow Lead Router, con etiquetas personales e indicadores ocultos.', en: 'Estateflow Lead Router’s on-shift view, with personal labels and counts redacted.' },
    caption: { es: 'La vista de turno dentro de HubSpot. Se excluyeron los datos de cuenta y contactos recientes, y se ocultaron etiquetas personales e indicadores.', en: 'The on-shift view inside HubSpot. Account details and recent contacts are excluded; personal labels and counts are redacted.' },
  },
  'hubspot-lead-routing/schedule.png': {
    file: 'hubspot-lead-routing/schedule-public.webp', responsiveWidths: [640, 960, 1440],
    alt: { es: 'Calendario de guardias por día y horario, con los nombres de asesores ocultos.', en: 'Duty calendar by day and time, with advisor names redacted.' },
    caption: { es: 'Los bloques de horario determinan quién está en turno. Las etiquetas personales están ocultas; el calendario conserva sus proporciones.', en: 'Schedule blocks determine who is on shift. Personal labels are redacted; the calendar retains its proportions.' },
  },
  'estateflow/hero.png': {
    file: 'estateflow/connections-public.webp', responsiveWidths: [640, 960, 1440],
    alt: { es: 'Vista completa de configuración y conexiones de Estateflow; identificadores de clientes, proyectos y cuenta ocultos.', en: 'Full Estateflow settings and connections view; client, project and account identifiers redacted.' },
    caption: { es: 'Configuración de conexiones en Estateflow, producto en desarrollo. Conserva la navegación y el estado de las integraciones; los identificadores de clientes, proyectos y cuenta están ocultos. Esta vista no muestra el pipeline ni reportes.', en: 'Connection settings in Estateflow, a product under development. Navigation and integration states remain visible; client, project and account identifiers are redacted. This view does not show the pipeline or reports.' },
  },
  'beni/hero.jpg': {
    file: 'beni/dashboard-public.webp', responsiveWidths: [640, 960],
    alt: { es: 'Editor real del programa de Beni con colores, sellos y vista del pase; marca, contador y QR ocultos.', en: 'Real Beni program editor with colours, stamps and pass preview; brand, count and QR redacted.' },
    caption: { es: 'Editor del programa de lealtad y vista del pase en Beni. Se ocultaron la marca del pase, el contador y el QR.', en: 'Loyalty program editor and pass preview in Beni. Pass brand, count and QR are redacted.' },
  },
  'beni/dashboard.png': {
    file: 'beni/dashboard-public.webp', responsiveWidths: [640, 960],
    alt: { es: 'Editor del programa de Beni con colores, sellos y vista del pase; marca, contador y QR ocultos.', en: 'Beni program editor with colours, stamps and pass preview; brand, count and QR redacted.' },
    caption: { es: 'Dueño del negocio · configuración del programa y vista del pase. Se ocultaron la marca del pase, el contador y el QR.', en: 'Business owner · program configuration and pass preview. Pass brand, count and QR are redacted.' },
  },
};

/** Publishable presentation derivatives; original project facts and source files stay intact. */
export function portfolioImage(image?: ProjectImage): ProjectImage | undefined {
  return image ? replacements[image.file] ?? image : undefined;
}

export const woodsDelivery: ProjectImage = {
  file: 'the-woods-crm/delivery-public.webp',
  alt: { es: 'Etapas del seguimiento de entrega en el expediente de The Woods.', en: 'Delivery-tracking stages in a Woods sales record.' },
  caption: { es: 'Detalle real del panel de seguimiento de entrega, el mismo que aparece en Home. No es una captura de la bandeja, el cotizador completo ni el inventario.', en: 'Actual delivery-tracking detail, also used on Home. It is not a capture of the inbox, complete quote builder or inventory.' },
};

export function portfolioIndexImage(id: string, image?: ProjectImage): ProjectImage | undefined {
  if (id === 'hubspot-lead-routing') return replacements['hubspot-lead-routing/schedule.png'];
  return portfolioImage(image);
}

export const projectRoles: Record<string, Copy> = {
  lia: { es: 'Fundador · Producto e ingeniería', en: 'Founder · Product and engineering' },
  'the-woods-crm': { es: 'Desarrollo del CRM a medida', en: 'Custom CRM development' },
  'hubspot-lead-routing': { es: 'Desarrollo · Parte de Estateflow', en: 'Development · Part of Estateflow' },
  estateflow: { es: 'Producto e ingeniería', en: 'Product and engineering' },
  beni: { es: 'Desarrollo de producto', en: 'Product development' },
  clarisse: { es: 'Fundador y líder de producto', en: 'Founder and product lead' },
  yepkey: { es: 'Desarrollo del producto y sus integraciones', en: 'Product and integration development' },
};

export function projectType(category: string) {
  return category.split(' · ').filter(part => !/^(?:En desarrollo|En producción|In development|In production|Live)$/i.test(part)).join(' · ');
}

export const projectIndexCaptions: Record<string, Copy> = {
  lia: { es: 'Configurar conocimiento, canales y comportamiento del agente. LÍA atiende clientes reales en producción; esta captura usa datos ficticios.', en: 'Configure agent knowledge, channels and behaviour. LÍA serves real clients in production; this capture uses fictional data.' },
  'the-woods-crm': { es: 'Consultar la cotización y sus etapas de entrega en el CRM real. Datos ficticios de demostración confirmados por el dueño del producto.', en: 'Check the quote and delivery stages in the real CRM. Fictional demo data confirmed by the product owner.' },
  'hubspot-lead-routing': { es: 'Organizar las guardias que determinan quién recibe cada lead. Nombres de asesores ocultos.', en: 'Arrange the shifts that determine who receives each lead. Advisor names redacted.' },
  estateflow: { es: 'Configurar conexiones y consultar su estado. Vista completa de configuración con identificadores ocultos; no muestra pipeline ni reportes.', en: 'Configure connections and check their status. Full settings view with identifiers redacted; it does not show the pipeline or reports.' },
  beni: { es: 'Configurar el programa de lealtad y revisar el pase. Editor real; marca del pase, contador y QR ocultos.', en: 'Configure the loyalty program and preview the pass. Real editor; pass brand, count and QR redacted.' },
  clarisse: { es: 'Distribuir mesas e invitados en un plano completo. Datos ficticios de demostración.', en: 'Arrange tables and guests on a complete floor plan. Fictional demo data.' },
  yepkey: { es: 'Acceso por WhatsApp e integración en una aplicación. Ejemplo público ficticio.', en: 'WhatsApp sign-in and application integration. Fictional public example.' },
};

export interface CaseGroup { id: string; title: Copy; sections: number[]; hero?: boolean; diagram?: 'lia' | 'woods' | 'routing' | 'handoff' | 'pipeline' | 'reporting' | 'operations'; pair?: boolean }
export const caseGroups: Record<string, CaseGroup[]> = {
  lia: [
    { id: 'configuration', title: { es: 'Configuración de la conversación', en: 'Conversation configuration' }, sections: [0], hero: true, diagram: 'lia' },
    { id: 'crm-handoff', title: { es: 'Conversación, agenda y entrega al CRM', en: 'Conversation, booking and CRM handoff' }, sections: [1, 3, 4] },
    { id: 'knowledge-inventory', title: { es: 'Conocimiento e inventario', en: 'Knowledge and inventory' }, sections: [5, 6] },
    { id: 'architecture', title: { es: 'Arquitectura y operación', en: 'Architecture and operation' }, sections: [2, 7] },
  ],
  'the-woods-crm': [
    { id: 'connected-process', title: { es: 'De la conversación a la entrega', en: 'From conversation to delivery' }, sections: [], hero: true, diagram: 'woods' },
    { id: 'shared-inbox', title: { es: 'Conversaciones compartidas', en: 'Shared conversations' }, sections: [0] },
    { id: 'quotes', title: { es: 'De las medidas a la cotización', en: 'From measurements to a quote' }, sections: [1] },
    { id: 'purchasing-delivery', title: { es: 'Compras y seguimiento', en: 'Purchasing and follow-through' }, sections: [2] },
  ],
  'hubspot-lead-routing': [
    { id: 'shifts', title: { es: 'Primero, quién está en turno', en: 'First, who is on shift' }, sections: [0], hero: true, pair: true },
    { id: 'routing-rules', title: { es: 'Después, la decisión de asignación', en: 'Then, the routing decision' }, sections: [1], diagram: 'routing' },
    { id: 'implementation', title: { es: 'Integración con HubSpot', en: 'HubSpot integration' }, sections: [2] },
  ],
  estateflow: [
    { id: 'sales-operation', title: { es: 'La operación comercial', en: 'The sales operation' }, sections: [0, 1, 2], hero: true, diagram: 'handoff' },
    { id: 'client-reporting', title: { es: 'La conversación con el cliente', en: 'The client conversation' }, sections: [3], diagram: 'reporting' },
    { id: 'agency-operation', title: { es: 'La operación de la agencia', en: 'The agency’s operation' }, sections: [4], diagram: 'operations' },
  ],
  beni: [
    { id: 'customer-owner', title: { es: 'Una visita, dos experiencias', en: 'One visit, two experiences' }, sections: [0, 1], hero: true },
    { id: 'implementation', title: { es: 'La implementación', en: 'Implementation' }, sections: [2] },
  ],
  clarisse: [
    { id: 'planning', title: { es: 'Planear la distribución', en: 'Plan the layout' }, sections: [0, 1, 2], hero: true },
    { id: 'guests', title: { es: 'Invitados y seguimiento de la boda', en: 'Guests and wedding oversight' }, sections: [3, 4] },
    { id: 'event-day', title: { es: 'El día del evento', en: 'Event day' }, sections: [5] },
    { id: 'role', title: { es: 'Mi trabajo en Clarisse', en: 'My work on Clarisse' }, sections: [6] },
  ],
  yepkey: [
    { id: 'access-integration', title: { es: 'Acceder e integrar', en: 'Sign in and integrate' }, sections: [0], pair: true },
    { id: 'implementation', title: { es: 'La implementación', en: 'Implementation' }, sections: [1] },
  ],
};

export function caseGroupTitle(group: CaseGroup, locale: Locale) { return group.title[locale]; }