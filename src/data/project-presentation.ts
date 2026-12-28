import type { Locale } from '../i18n';
import type { ProjectImage } from './projects';

type Copy = { es: string; en: string };
const replacements: Record<string, ProjectImage> = {
  'the-woods-crm/hero.png': {
    file: 'the-woods-crm/hero-public.webp', responsiveWidths: [640, 960, 1440],
    alt: { es: 'Expediente de venta de The Woods con la cotización y sus etapas de entrega; datos del expediente ocultos.', en: 'The Woods sales record with its quote and delivery stages; record details are redacted.' },
    caption: { es: 'La pestaña de cotización y el panel de estados de entrega del expediente. Se ocultaron nombres, referencias, fechas, importes y detalles del trabajo. Esta vista no muestra la bandeja de WhatsApp ni el inventario.', en: 'The record’s quote tab and delivery-status panel. Names, references, dates, amounts and job details have been removed. This view does not show the WhatsApp inbox or inventory.' },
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
    file: 'estateflow/hero-public.webp', responsiveWidths: [640, 960],
    alt: { es: 'Panel de conexiones de Estateflow con HubSpot, Meta, WhatsApp y Aircall, sin datos de cuenta.', en: 'Estateflow connections for HubSpot, Meta, WhatsApp and Aircall, without account details.' },
    caption: { es: 'Conexiones del producto en desarrollo. El recorte muestra integraciones y su estado, no un pipeline ni un reporte. Se excluyó la navegación de clientes y la identidad de cuenta.', en: 'Connections in the product under development. This crop shows integrations and their status, rather than a pipeline or report. Client navigation and account identity are excluded.' },
  },
  'beni/hero.jpg': {
    file: 'beni/wallet-public.webp',
    alt: { es: 'Ilustración del teléfono con la tarjeta de lealtad de Beni en su sitio público; QR oculto.', en: 'Phone and Beni loyalty-card illustration from the public website; QR redacted.' },
    caption: { es: 'Cliente · ilustración de la tarjeta en el sitio público de Beni, conservando las proporciones del teléfono. QR oculto.', en: 'Customer · card illustration from Beni’s public website, preserving the phone’s proportions. QR redacted.' },
  },
  'beni/dashboard.png': {
    file: 'beni/dashboard-public.webp', responsiveWidths: [640, 960],
    alt: { es: 'Editor del programa de Beni con colores, sellos y vista del pase; marca, contador y QR ocultos.', en: 'Beni program editor with colours, stamps and pass preview; brand, count and QR redacted.' },
    caption: { es: 'Dueño del negocio · configuración del programa y vista del pase. Se ocultaron la marca del pase, el contador y el QR.', en: 'Business owner · program configuration and pass preview. Pass brand, count and QR are redacted.' },
  },
};

/** Presentation-only derivatives; original project copy, metadata and URLs stay intact. */
export function portfolioImage(image?: ProjectImage): ProjectImage | undefined {
  return image ? replacements[image.file] ?? image : undefined;
}

export const woodsDelivery: ProjectImage = {
  file: 'the-woods-crm/delivery-public.webp',
  alt: { es: 'Etapas del seguimiento de entrega en el expediente de The Woods.', en: 'Delivery-tracking stages in a Woods sales record.' },
  caption: { es: 'Detalle real del panel de seguimiento de entrega, el mismo que aparece en Home. No es una captura de la bandeja, el cotizador completo ni el inventario.', en: 'Actual delivery-tracking detail, also used on Home. It is not a capture of the inbox, complete quote builder or inventory.' },
};

export function portfolioIndexImage(id: string, image?: ProjectImage): ProjectImage | undefined {
  if (id === 'the-woods-crm') return woodsDelivery;
  if (id === 'lia') return {
    file: 'lia/claims-detail.webp', responsiveWidths: [640],
    alt: { es: 'Detalle de las afirmaciones permitidas en la configuración de LÍA.', en: 'Detail of the permitted claims in LÍA’s configuration.' },
  };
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
  lia: { es: 'Definir qué sabe el agente y qué puede afirmar.', en: 'Define what the agent knows and what it can claim.' },
  'the-woods-crm': { es: 'Consultar las etapas de entrega del pedido. Recorte del panel real de seguimiento.', en: 'Check the order’s delivery stages. Crop of the actual tracking panel.' },
  'hubspot-lead-routing': { es: 'Consultar quién está en turno dentro de HubSpot. Etiquetas e indicadores ocultos.', en: 'Check who is on shift inside HubSpot. Labels and counts redacted.' },
  estateflow: { es: 'Conectar las herramientas de la operación comercial.', en: 'Connect the tools used by the sales operation.' },
  beni: { es: 'La tarjeta del cliente en el teléfono. Ilustración del sitio público; QR oculto.', en: 'The customer’s card on their phone. Public-site illustration; QR redacted.' },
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
    { id: 'customer-owner', title: { es: 'Una visita, dos experiencias', en: 'One visit, two experiences' }, sections: [0, 1], pair: true },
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