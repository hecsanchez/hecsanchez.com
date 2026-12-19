import type { Locale } from '../i18n';

type LocalizedString = { es: string; en: string };

/** A screenshot slot. The file lives in `public/projects/` and is optional — see that folder's README. */
export interface ProjectImage {
  /** Path relative to `public/projects/`, e.g. `estateflow/hero.png`. */
  file: string;
  alt: LocalizedString;
  caption?: LocalizedString;
  /** Optional resized siblings named `basename-WIDTH.ext`, plus the original. */
  responsiveWidths?: number[];
}

export interface ProjectSection {
  title: LocalizedString;
  body: LocalizedString[];
  image?: ProjectImage;
}

export interface Project {
  /** Stable ID. Doubles as the anchor on the Projects index and the detail-page slug. */
  id: string;
  title: LocalizedString;
  category: LocalizedString;
  /** One-line summary used on cards. */
  cardDescription: LocalizedString;
  /** Prose shown under the anchor on the Projects index. */
  body: LocalizedString;
  /** Public product/demo/repository URL. Omitted until a real one exists. */
  url?: string;
  urlLabel?: LocalizedString;
  featured: boolean;
  draft: boolean;

  // ---- Detail page ----
  /** Opening paragraphs on the project's own page. */
  intro: LocalizedString[];
  /** Full-width screenshot below the intro. */
  hero?: ProjectImage;
  sections: ProjectSection[];
  /** Factual list of what it's built with. */
  stack: string[];
  /** IDs of other projects to cross-link. */
  related: string[];
}

/**
 * Published project entries. Descriptions are factual accounts of what the
 * software does — no invented features, metrics, or outcomes. Screenshots are
 * declared here but render only once the file exists in `public/projects/`.
 */
export const projects: Project[] = [
  {
    id: 'clarisse',
    title: { en: 'Clarisse', es: 'Clarisse' },
    category: { en: 'Product · Live beta', es: 'Producto · En producción y en beta' },
    cardDescription: {
      en: 'A live wedding-planning workspace with a visual seat planner, guest RSVPs and a private portal for the couple. In beta with wedding planners.',
      es: 'Un espacio de trabajo para organizar bodas, con plano de mesas, RSVP y portal privado para los novios. En producción y en beta con wedding planners.',
    },
    body: {
      en: 'Clarisse brings the guest list, seating plan and the rest of a wedding into one workspace for independent wedding planners and small studios in Mexico. The couple follows progress and collaborates through a private portal.',
      es: 'Clarisse reúne la lista de invitados, el plano de mesas y el resto de la boda en un espacio de trabajo para wedding planners independientes y estudios pequeños en México. Los novios siguen el avance y colaboran desde un portal privado.',
    },
    url: 'https://holaclarisse.com',
    urlLabel: { en: 'Visit Clarisse', es: 'Visitar Clarisse' },
    featured: false,
    draft: false,
    intro: [
      {
        en: 'Clarisse is a wedding-planning workspace for professional wedding planners. It is live and in beta with planners. Each wedding has its guest list, seating plan, vendors, budget and timeline in one place, alongside a private portal for the couple.',
        es: 'Clarisse es un espacio de trabajo para wedding planners profesionales. Está en producción y en beta con planners. Cada boda tiene su lista de invitados, plano de mesas, proveedores, presupuesto y cronograma en un solo lugar, junto con un portal privado para los novios.',
      },
      {
        en: 'A wedding often gets spread across spreadsheets, chat threads and design tools. Clarisse gives the planner one place to update the work and the couple one place to follow it.',
        es: 'Una boda suele llevarse entre hojas de cálculo, chats y herramientas de diseño. Clarisse le da al planner un lugar para actualizar el trabajo y a los novios un lugar para seguirlo.',
      },
      {
        en: 'These screenshots use fictional seeded demo data in the current production code, running locally. The planner, couple and guests shown are invented. No customer data appears.',
        es: 'Estas capturas usan datos de demostración ficticios cargados en el código actual de producción, ejecutado localmente. El planner, los novios y los invitados que aparecen son inventados. No se muestran datos de clientes.',
      },
    ],
    hero: {
      file: 'clarisse/01-mesas-overview-iniciales-1440.webp',
      responsiveWidths: [640, 960, 1440],
      alt: {
        en: 'Clarisse visual seat planner with a head table, dance floor and guests shown by initials',
        es: 'Plano visual de mesas de Clarisse con mesa de honor, pista e invitados por iniciales',
      },
      caption: {
        en: 'The seat planner: head table, dance floor, and round and rectangular tables, with guests shown by initials and colour-coded by side. Fictional seeded demo data from current production code.',
        es: 'El plano de mesas: mesa de honor, pista y mesas redondas y rectangulares, con invitados por iniciales y colores por lado. Datos de demostración ficticios del código actual de producción.',
      },
    },
    sections: [
      {
        title: { en: 'Seat guests on a visual floor plan', es: 'Sentar a los invitados en un plano visual' },
        body: [
          {
            en: 'The planner lays out round, rectangular and head tables, plus a dance floor, areas and notes. Drop a guest onto a table to use its next free seat, or drop them on an exact seat. Guests can be moved, swapped or removed as the plan changes.',
            es: 'El planner distribuye mesas redondas, rectangulares y de honor, además de pista, áreas y notas. Al soltar un invitado sobre una mesa ocupa el siguiente lugar libre; también se puede soltar en un asiento exacto. Los invitados se pueden mover, intercambiar o quitar cuando cambia el plano.',
          },
          {
            en: 'Selecting a table opens its details so the planner can rename it, change its shape or capacity and review who is seated. The plan shows initials by default, full names on demand, colours by side and markers for special diets.',
            es: 'Al seleccionar una mesa se abre su detalle para renombrarla, cambiar su forma o capacidad y revisar quién está sentado. El plano muestra iniciales por defecto, nombres completos a elección, colores por lado y marcas de dieta especial.',
          },
        ],
        image: {
          file: 'clarisse/02-mesas-drag-to-seat-1440.webp', responsiveWidths: [640, 960, 1440],
          alt: { en: 'Clarisse showing a highlighted seat while a guest is dragged to a table', es: 'Clarisse muestra un asiento resaltado al arrastrar un invitado hacia una mesa' },
          caption: { en: 'Drag a guest onto any table, and Clarisse shows exactly which seat they’ll take.', es: 'Arrastra a un invitado a cualquier mesa y Clarisse muestra exactamente qué asiento ocupará.' },
        },
      },
      {
        title: { en: 'Arrange seats on iPad', es: 'Asignar lugares en iPad' },
        body: [
          {
            en: 'On iPad, the planner can drag a guest or tap the guest and then a table or a free seat. The floating toolbar keeps fit-to-screen and undo/redo within reach.',
            es: 'En iPad, el planner puede arrastrar a un invitado o tocar al invitado y luego una mesa o un asiento libre. La barra flotante permite ajustar el plano a la pantalla, deshacer y rehacer.',
          },
        ],
        image: {
          file: 'clarisse/03-mesas-ipad-tap-to-assign-1024.webp', responsiveWidths: [640, 960, 1440],
          alt: { en: 'Clarisse on iPad with a guest selected and free seats highlighted', es: 'Clarisse en iPad con un invitado seleccionado y los asientos libres resaltados' },
          caption: { en: 'On iPad, tap a guest, then a table or a free seat.', es: 'En iPad, toca un invitado y luego una mesa o un asiento libre.' },
        },
      },
      {
        title: { en: 'Give the venue a printable plan', es: 'Entregar un plano al lugar de la boda' },
        body: [
          {
            en: 'The planner can print the floor plan and a per-table list, or export the list for the venue. The printed layout comes from the same seating plan used in the app.',
            es: 'El planner puede imprimir el plano y una lista por mesa, o exportar la lista para el lugar. La distribución impresa sale del mismo plano de mesas que se usa en la app.',
          },
        ],
        image: {
          file: 'clarisse/07-imprimir-plano-pdf-a4.webp', responsiveWidths: [640, 960, 1440],
          alt: { en: 'Clarisse A4 landscape seating plan with tables and a dance floor ready to print', es: 'Plano de mesas de Clarisse en A4 horizontal con mesas y pista listo para imprimir' },
          caption: { en: 'A print-ready seating plan for the venue, generated from the same plan.', es: 'Un plano de mesas listo para imprimir y entregar al lugar, generado desde el mismo plano.' },
        },
      },
      {
        title: { en: 'Keep track of guests and RSVPs', es: 'Dar seguimiento a invitados y RSVP' },
        body: [
          {
            en: 'The guest list supports groups and parties, personal RSVP links and the couple’s invitation website. Search and filters help the planner find a guest, check their response and see the number of passes assigned.',
            es: 'La lista de invitados permite organizar grupos y acompañantes, compartir enlaces de RSVP personales y publicar la invitación web de los novios. La búsqueda y los filtros ayudan al planner a encontrar a un invitado, revisar su respuesta y ver los pases asignados.',
          },
        ],
        image: {
          file: 'clarisse/04-invitados-rsvp-1440.webp', responsiveWidths: [640, 960, 1440],
          alt: { en: 'Clarisse guest list with RSVP filters, response counts and guest status', es: 'Lista de invitados de Clarisse con filtros de RSVP, conteo de respuestas y estado de cada invitado' },
          caption: { en: 'Track every guest and RSVP in one list, with search, filters and live response counts.', es: 'Da seguimiento a cada invitado y su RSVP en una sola lista, con búsqueda, filtros y conteo de respuestas en vivo.' },
        },
      },
      {
        title: { en: 'Keep the rest of the wedding together', es: 'Llevar el resto de la boda en el mismo espacio' },
        body: [
          {
            en: 'The workspace also covers vendors, budget, payments, the day-of timeline and tasks. The couple has a private portal to follow progress, comment and share files.',
            es: 'El espacio de trabajo también reúne proveedores, presupuesto, pagos, cronograma del día y tareas. Los novios tienen un portal privado para seguir el avance, comentar y compartir archivos.',
          },
        ],
        image: {
          file: 'clarisse/05-resumen-boda-1440.webp', responsiveWidths: [640, 960, 1440],
          alt: { en: 'Clarisse wedding overview showing guests, budget, pending tasks and upcoming payments', es: 'Resumen de boda de Clarisse con invitados, presupuesto, tareas pendientes y próximos pagos' },
          caption: { en: 'The wedding at a glance: countdown, confirmed guests, budget, pending tasks and upcoming payments.', es: 'La boda de un vistazo: cuenta regresiva, invitados confirmados, presupuesto, tareas pendientes y próximos pagos.' },
        },
      },
      {
        title: { en: 'Plan the wedding day minute by minute', es: 'Planear el día de la boda minuto a minuto' },
        body: [
          {
            en: 'The day-of timeline brings the schedule into the same workspace. Clarisse flags moments with no buffer, and the couple can comment as the planner works through the plan.',
            es: 'El cronograma del día lleva los horarios al mismo espacio de trabajo. Clarisse marca los momentos sin margen y los novios pueden comentar mientras el planner organiza el día.',
          },
        ],
        image: {
          file: 'clarisse/06-cronograma-1440.webp', responsiveWidths: [640, 960, 1440],
          alt: { en: 'Clarisse wedding-day timeline with times, buffer warnings and comments', es: 'Cronograma del día de la boda en Clarisse con horarios, avisos de margen y comentarios' },
          caption: { en: 'Plan the day minute by minute; Clarisse flags moments with no buffer, and the couple can comment.', es: 'Planea el día minuto a minuto; Clarisse marca los momentos sin margen y los novios pueden comentar.' },
        },
      },
      {
        title: { en: 'Product, design and engineering', es: 'Producto, diseño e ingeniería' },
        body: [
          {
            en: 'Founder and product lead of Clarisse. He leads product direction, design and engineering.',
            es: 'Fundador y líder de producto de Clarisse. Dirige el producto, el diseño y la ingeniería.',
          },
        ],
      },
    ],
    stack: [],
    related: [],
  },
  {
    id: 'lia',
    title: { en: 'LÍA', es: 'LÍA' },
    category: { en: 'Product · AI sales agent', es: 'Producto · Agente comercial de IA' },
    cardDescription: {
      en: 'An AI sales agent for real-estate developers, in production and serving real clients. It handles WhatsApp enquiries and visit booking, connected to the team’s CRM.',
      es: 'Un agente comercial de IA para desarrolladores inmobiliarios, en producción y atendiendo a clientes reales. Atiende por WhatsApp y agenda visitas, conectado al CRM del equipo.',
    },
    body: {
      en: 'I founded LÍA and lead its product and engineering. It is in production, serving real clients: the agent responds to prospects over WhatsApp, qualifies them and books visits while the sales team keeps working in its existing CRM.',
      es: 'Fundé LÍA y dirijo su producto e ingeniería. Está en producción y atiende a clientes reales: el agente responde a prospectos por WhatsApp, los califica y agenda visitas mientras el equipo comercial sigue trabajando en su CRM.',
    },
    featured: false,
    draft: false,
    intro: [
      {
        en: 'LÍA is an AI sales agent for real-estate developers. It is in production and serves real clients. It responds to prospects over WhatsApp, qualifies them against configurable criteria, books site visits and hands the conversation to a human advisor when appropriate. The team continues working in its existing CRM.',
        es: 'LÍA es un agente comercial de inteligencia artificial para desarrolladores inmobiliarios. Está en producción y atiende a clientes reales. Responde a los prospectos por WhatsApp, los califica según criterios configurables, agenda visitas y entrega la conversación a un asesor humano cuando corresponde. El equipo sigue trabajando en su CRM existente.',
      },
      {
        en: 'I am the founder and lead for product and engineering, responsible for product direction, architecture and implementation. The work connects the conversation to project knowledge, lead state and CRM operations, with explicit rules for human intervention and outbound contact.',
        es: 'Soy el fundador y responsable de producto e ingeniería: lidero la dirección de producto, la arquitectura y la implementación. El trabajo conecta la conversación con el conocimiento del proyecto, el estado del prospecto y las operaciones del CRM, con reglas explícitas para la intervención humana y el contacto saliente.',
      },
      {
        en: 'The screens below show how the team configures each development, maps CRM fields and reviews outbound campaigns.',
        es: 'Las pantallas muestran cómo el equipo configura cada desarrollo, mapea campos del CRM y revisa las campañas salientes.',
      },
    ],
    hero: {
      file: 'lia/02-configuracion-proyecto.webp',
      alt: {
        en: 'LÍA project configuration with identity, location, selling points and permitted claims',
        es: 'Configuración de un proyecto de LÍA con identidad, ubicación, argumentos de venta y afirmaciones permitidas',
      },
      caption: {
        en: 'Project details and the claims the agent is allowed to make.',
        es: 'Información del proyecto y afirmaciones que el agente tiene permitido usar.',
      },
    },
    sections: [
      {
        title: { en: 'A conversation configured for each project', es: 'Una conversación configurada por proyecto' },
        body: [
          {
            en: 'Qualification criteria belong to the project. LÍA uses that configuration to handle the prospect, arrange a visit and determine when a human should take over. The product is multi-tenant, organized into workspaces and projects, with WhatsApp numbers assigned per project.',
            es: 'Los criterios de calificación pertenecen al proyecto. LÍA usa esa configuración para atender al prospecto, coordinar una visita y determinar cuándo debe intervenir una persona. El producto es multi-inquilino, organizado en espacios de trabajo y proyectos, con números de WhatsApp por proyecto.',
          },
        ],
      },
      {
        title: { en: 'Working inside the existing CRM', es: 'Trabajar dentro del CRM existente' },
        body: [
          {
            en: 'LÍA integrates with HubSpot and HighLevel. CRM writeback covers more than twenty operation types. Echo suppression prevents its own writes from being treated as new external changes, and a per-operation idempotency ledger keeps retries from repeating the same operation.',
            es: 'LÍA se integra con HubSpot y HighLevel. La escritura al CRM cubre más de veinte tipos de operación. La supresión de eco evita que sus propias escrituras se interpreten como cambios externos nuevos, y un libro mayor de idempotencia por operación impide repetir la misma operación al reintentar.',
          },
        ],
        image: {
          file: 'lia/01-mapeo-crm.webp',
          alt: { en: 'LÍA CRM mapping editor with project, owner and qualification fields', es: 'Editor de mapeo de CRM de LÍA con campos de proyecto, responsable y calificación' },
          caption: { en: 'Field mapping connects the agent’s information to the CRM.', es: 'El mapeo de campos conecta la información del agente con el CRM.' },
        },
      },
      {
        title: { en: 'One authority for lead state', es: 'Una sola autoridad para el estado del prospecto' },
        body: [
          {
            en: 'Lead stage lives in a state machine with a single writer. Row locking serializes changes to the same lead, while idempotency handles repeated requests. Each transition and its evidence are audited, so the record includes how the lead reached its current state.',
            es: 'La etapa del prospecto vive en una máquina de estados con un único escritor. El bloqueo de fila serializa los cambios sobre el mismo prospecto y la idempotencia resuelve las solicitudes repetidas. Cada transición y su evidencia quedan auditadas, de modo que el registro incluye cómo llegó el prospecto a su estado actual.',
          },
        ],
      },
      {
        title: { en: 'Booking a site visit', es: 'Agendar una visita' },
        body: [
          {
            en: 'LÍA reads real availability and books the visit through HubSpot Meetings, Calendly, or Cal.com, inside the same WhatsApp conversation. A meeting is recorded only after the calendar confirms it.',
            es: 'LÍA consulta la disponibilidad real y agenda la visita mediante HubSpot Meetings, Calendly o Cal.com, dentro de la misma conversación de WhatsApp. Una cita solo queda registrada cuando el calendario la confirma.',
          },
        ],
        image: {
          file: 'lia/03-campana-aprobacion.webp',
          alt: { en: 'LÍA visit campaign awaiting approval, with review controls', es: 'Campaña de visitas de LÍA pendiente de aprobación, con controles de revisión' },
          caption: { en: 'Visit campaign settings and review controls.', es: 'Configuración de la campaña de visitas y controles de revisión.' },
        },
      },
      {
        title: { en: 'Explicit consent at import', es: 'Consentimiento explícito al importar' },
        body: [
          {
            en: 'Contact import requires explicit WhatsApp consent and never infers it. Importing a contact and having permission to message that person are separate facts; the import workflow requires the latter to be explicit.',
            es: 'La importación de contactos exige consentimiento explícito para WhatsApp y nunca lo infiere. Importar un contacto y tener permiso para escribirle son hechos distintos; el flujo de importación exige que el segundo sea explícito.',
          },
        ],
        image: {
          file: 'lia/04-importacion-consentimiento.webp',
          alt: { en: 'LÍA contact import with a WhatsApp consent column and permission evidence', es: 'Importación de contactos de LÍA con columna de consentimiento de WhatsApp y evidencia del permiso' },
          caption: { en: 'Contact import records WhatsApp consent and its supporting evidence.', es: 'La importación registra el consentimiento para WhatsApp y su evidencia.' },
        },
      },
      {
        title: { en: 'Project knowledge with sources', es: 'Conocimiento del proyecto con fuentes' },
        body: [
          {
            en: 'The agent retrieves project knowledge through tools: documents, FAQs and facts with a source and date. Open questions have an owner, so unresolved information remains visible alongside what is already documented.',
            es: 'El agente consulta el conocimiento del proyecto mediante herramientas: documentos, preguntas frecuentes y datos con fuente y fecha. Las preguntas pendientes tienen un responsable, para que la información sin resolver siga visible junto a lo que ya está documentado.',
          },
        ],
        image: {
          file: 'lia/05-conocimiento-proyecto.webp',
          alt: { en: 'LÍA project documents with published versions and a document awaiting review', es: 'Documentos del proyecto de LÍA con versiones publicadas y un documento pendiente de revisión' },
          caption: { en: 'Published documents and pending reviews in the project’s knowledge base.', es: 'Documentos publicados y revisiones pendientes en la base de conocimiento del proyecto.' },
        },
      },
      {
        title: { en: 'Inventory the agent can consult', es: 'Inventario que el agente puede consultar' },
        body: [
          {
            en: 'Project inventory includes unit prices and availability, retrieved through tools. It gives the conversation a structured source for the units the prospect is asking about.',
            es: 'El inventario del proyecto incluye precios y disponibilidad de unidades, consultados mediante herramientas. La conversación tiene así una fuente estructurada para las unidades por las que pregunta el prospecto.',
          },
        ],
        image: {
          file: 'lia/06-inventario-unidades.webp',
          alt: { en: 'LÍA unit inventory with floor area, price, availability and verification status', es: 'Inventario de unidades de LÍA con superficie, precio, disponibilidad y estado de verificación' },
          caption: { en: 'The agent can consult unit prices and availability from the project inventory.', es: 'El agente puede consultar precios y disponibilidad en el inventario del proyecto.' },
        },
      },
      {
        title: { en: 'Architecture and delivery', es: 'Arquitectura y despliegue' },
        body: [
          {
            en: 'The implementation is a TypeScript Nx monorepo with a React web app, PostgreSQL and Prisma, and Redis. It uses Anthropic Claude Sonnet and Haiku for different purposes, OpenAI for voice, and the Meta WhatsApp API. An MCP server exposes tools with OAuth 2.1 authorization. Coolify deploys on push.',
            es: 'La implementación es un monorepo de TypeScript con Nx, una aplicación web en React, PostgreSQL y Prisma, y Redis. Utiliza Anthropic Claude Sonnet y Haiku según la tarea, OpenAI para voz y la API de WhatsApp de Meta. Un servidor MCP expone herramientas con autorización OAuth 2.1. Coolify despliega al recibir un push.',
          },
        ],
      },
    ],
    stack: [
      'TypeScript',
      'Nx',
      'PostgreSQL',
      'Prisma',
      'Redis',
      'React',
      'Coolify',
      'Anthropic Claude Sonnet / Haiku',
      'OpenAI · Voice',
      'Meta WhatsApp API',
      'HubSpot',
      'HighLevel',
      'MCP · OAuth 2.1',
    ],
    related: ['hubspot-lead-routing'],
  },
  {
    id: 'the-woods-crm',
    title: { en: 'The Woods CRM', es: 'CRM de The Woods' },
    category: { en: 'Client work', es: 'Proyecto para cliente' },
    cardDescription: {
      en: 'A custom CRM for The Woods, a business selling wooden floors and materials.',
      es: 'WhatsApp conectado al registro del cliente, borradores de seguimiento con IA para revisar y cotizaciones aprobadas que continúan a compras y entregas sin recapturar datos.',
    },
    body: {
      en: 'I built a custom CRM for The Woods. The project sits at the intersection of software development and the day-to-day needs of a sales business.',
      es: 'Desarrollé un CRM a medida para The Woods. Es un proyecto que conecta el desarrollo de software con las necesidades cotidianas de un negocio de ventas.',
    },
    featured: true,
    draft: false,
    intro: [
      {
        en: "The Woods sells wooden floors and the materials that go with them. I built the internal application the business runs on: the leads and quotes at the front of the process, and the stock, purchasing, deliveries, and collections behind them.",
        es: 'The Woods vende pisos de madera y los materiales que los acompañan. Desarrollé la aplicación interna con la que opera el negocio: los prospectos y las cotizaciones al frente del proceso, y el inventario, las compras, las entregas y la cobranza detrás.',
      },
      {
        en: 'The interesting part was never the CRM screens. It was that a quote for flooring is a measurement problem, that the customer conversation happens on WhatsApp, and that a signed quote has to reach purchasing, the warehouse, and accounting without anyone retyping it.',
        es: 'Lo interesante nunca fueron las pantallas del CRM. Fue que cotizar piso es un problema de medidas, que la conversación con el cliente ocurre en WhatsApp, y que una cotización aprobada tiene que llegar a compras, al almacén y a contabilidad sin que nadie la recapture.',
      },
    ],
    hero: {
      file: 'the-woods-crm/hero.png',
      alt: { en: 'The Woods CRM dashboard', es: 'Tablero del CRM de The Woods' },
    },
    sections: [
      {
        title: { en: 'One inbox for WhatsApp', es: 'Una bandeja compartida de WhatsApp' },
        body: [
          {
            en: 'Customers write on WhatsApp, so the team answers there. The inbox is shared: messages arrive in real time, every conversation is attached to the customer record, and the next person to pick it up can see what was already said.',
            es: 'Los clientes escriben por WhatsApp, así que el equipo responde ahí. La bandeja es compartida: los mensajes llegan en tiempo real, cada conversación queda ligada al registro del cliente, y quien la retoma ve lo que ya se dijo.',
          },
          {
            en: 'Two AI assists sit on top of it. One drafts a follow-up when a thread has gone quiet. The other reads a conversation and pulls out the details that belong on the customer record, so a salesperson is correcting a draft instead of filling in a form.',
            es: 'Encima hay dos apoyos con IA. Uno redacta un seguimiento cuando la conversación se enfría. El otro lee el hilo y extrae los datos que corresponden al registro del cliente, de modo que el vendedor corrige un borrador en lugar de llenar un formulario.',
          },
        ],
        image: {
          file: 'the-woods-crm/inbox.png',
          alt: { en: 'Shared WhatsApp inbox', es: 'Bandeja compartida de WhatsApp' },
          caption: {
            en: 'Conversations stay attached to the customer they belong to.',
            es: 'Las conversaciones quedan ligadas al cliente al que pertenecen.',
          },
        },
      },
      {
        title: { en: 'Quotes built from measurements', es: 'Cotizaciones que parten de las medidas' },
        body: [
          {
            en: "A quote starts from the room, not from a product list. The builder takes measurements and works out the area, the skirting, and the waste, then prices the result against the catalogue. Discounts past an agreed threshold need someone with authority to approve them.",
            es: 'Una cotización parte del espacio, no de una lista de productos. El generador toma las medidas y calcula el área, el zoclo y el desperdicio, y después cotiza el resultado contra el catálogo. Los descuentos que rebasan cierto umbral requieren la autorización de alguien con facultad para darla.',
          },
          {
            en: 'A salesperson can also dictate the quote and have the system parse it into line items. When it goes out, the quote is frozen as a snapshot and sent as a PDF over WhatsApp, so what the customer received stays readable later even after the catalogue moves on.',
            es: 'El vendedor también puede dictar la cotización y el sistema la convierte en partidas. Al enviarse, la cotización se congela como una fotografía y sale en PDF por WhatsApp, para que lo que recibió el cliente siga siendo legible aunque el catálogo cambie después.',
          },
        ],
        image: {
          file: 'the-woods-crm/proposal.png',
          alt: { en: 'Proposal builder', es: 'Generador de cotizaciones' },
          caption: {
            en: 'Measurements in, priced line items out.',
            es: 'Entran medidas, salen partidas cotizadas.',
          },
        },
      },
      {
        title: { en: 'Stock, purchasing, and delivery', es: 'Inventario, compras y entregas' },
        body: [
          {
            en: 'Behind the quote sits the part that decides whether the promise holds. The catalogue tracks stock across warehouses and flags what is running low. When a proposal is paid, the purchase order it implies is raised automatically rather than remembered.',
            es: 'Detrás de la cotización está la parte que decide si la promesa se cumple. El catálogo controla existencias por almacén y avisa lo que está por agotarse. Cuando una cotización se paga, la orden de compra que implica se genera sola en lugar de quedar en la memoria de alguien.',
          },
          {
            en: 'From there the system carries the order through requisitions, the shipping paperwork carriers ask for, the delivery itself, and the payments and statements that close it out.',
            es: 'De ahí el sistema lleva el pedido por requisiciones, la documentación que piden las transportistas, la entrega y, al final, los pagos y estados de cuenta que lo cierran.',
          },
        ],
        image: {
          file: 'the-woods-crm/inventory.png',
          alt: { en: 'Inventory and purchasing', es: 'Inventario y compras' },
        },
      },
    ],
    stack: [
      'Next.js 15',
      'PostgreSQL',
      'Drizzle ORM',
      'BullMQ',
      'Cloudflare R2',
      'WhatsApp Business API',
      'Claude Haiku',
      'Whisper',
    ],
    related: [],
  },
  {
    id: 'hubspot-lead-routing',
    title: { en: 'HubSpot lead routing', es: 'Asignación de prospectos en HubSpot' },
    category: { en: 'Business application', es: 'Aplicación de negocio' },
    cardDescription: {
      en: 'A HubSpot app for assigning leads using agent schedules, with a calendar view of availability.',
      es: 'Como parte de Estateflow, una app que asigna prospectos a asesores que están en turno, dentro del HubSpot que el equipo ya utiliza.',
    },
    body: {
      en: 'I built a lead routing application connected to HubSpot. It includes a calendar for viewing agents and their schedules, and uses those schedules in lead assignment.',
      es: 'Desarrollé una aplicación de asignación de prospectos conectada a HubSpot. Incluye un calendario para consultar a los asesores y sus horarios, y utiliza esos horarios para la asignación.',
    },
    featured: true,
    draft: false,
    intro: [
      {
        en: 'A lead that lands with someone who is off shift waits. This app assigns new records to whoever is actually working: it reads each agent’s schedule, picks an available owner, and shows the team who is on duty right now.',
        es: 'Un prospecto que cae con alguien que no está en turno se queda esperando. Esta aplicación asigna los registros nuevos a quien realmente está trabajando: lee el horario de cada asesor, elige un responsable disponible y muestra al equipo quién está de guardia en ese momento.',
      },
      {
        en: 'I built it as part of Estateflow, and it installs into a client’s HubSpot portal on its own — the team works with it inside the CRM they already use, not in another tab.',
        es: 'La desarrollé como parte de Estateflow y se instala por su cuenta en el portal de HubSpot del cliente: el equipo la usa dentro del CRM que ya utiliza, no en otra pestaña.',
      },
    ],
    hero: {
      file: 'hubspot-lead-routing/hero.png',
      alt: { en: 'Lead router running inside HubSpot', es: 'El router de prospectos dentro de HubSpot' },
    },
    sections: [
      {
        title: { en: 'Assigning by who is on shift', es: 'Asignar según quién está en turno' },
        body: [
          {
            en: 'Each agent has shifts, in their own timezone, with effective date ranges and exceptions for the days that break the pattern. The app refuses to save a shift that overlaps one the agent already has, because an overlap is usually a typo rather than an intention.',
            es: 'Cada asesor tiene turnos, en su propia zona horaria, con rangos de vigencia y excepciones para los días que rompen el patrón. La aplicación no guarda un turno que se traslape con otro del mismo asesor, porque un traslape casi siempre es un error de captura y no una intención.',
          },
          {
            en: 'When a lead arrives, the candidates are the agents on shift at that moment, and the app takes turns among them rather than always handing work to the first name on the list.',
            es: 'Cuando llega un prospecto, los candidatos son los asesores en turno en ese momento, y la aplicación va rotando entre ellos en lugar de darle siempre el trabajo al primero de la lista.',
          },
        ],
        image: {
          file: 'hubspot-lead-routing/schedule.png',
          alt: { en: 'Agent schedule view', es: 'Vista de horarios de los asesores' },
          caption: {
            en: 'Who is working, and when.',
            es: 'Quién trabaja y cuándo.',
          },
        },
      },
      {
        title: { en: 'Pools, rules, and leads that already have an owner', es: 'Grupos, reglas y prospectos que ya tienen dueño' },
        body: [
          {
            en: 'Not every lead should go to the same group. Routing pools are matched by rules on the record’s own properties, and a pool can belong to a specific development, so enquiries about one project reach the people who sell it.',
            es: 'No todos los prospectos deben ir al mismo grupo. Los grupos de asignación se eligen con reglas sobre las propiedades del propio registro, y un grupo puede pertenecer a un desarrollo específico, para que las solicitudes de un proyecto lleguen a quienes lo venden.',
          },
          {
            en: 'A record that already has an owner is the case worth getting right. The policy for those is explicit and configurable, so a returning customer is not quietly taken away from the person who has been working with them.',
            es: 'El caso que vale la pena resolver bien es el del registro que ya tiene dueño. La política para esos casos es explícita y configurable, para que a un cliente que regresa no se le quite en silencio a la persona que ya lo venía atendiendo.',
          },
          {
            en: 'Inbound calls fit the same model: phone numbers map to routing groups, so a call and a form fill land with the same logic.',
            es: 'Las llamadas entrantes siguen el mismo modelo: los números telefónicos se mapean a grupos de asignación, para que una llamada y un formulario se resuelvan con la misma lógica.',
          },
        ],
        image: {
          file: 'hubspot-lead-routing/settings.png',
          alt: { en: 'Routing pools and settings', es: 'Grupos de asignación y configuración' },
        },
      },
      {
        title: { en: 'Where it runs', es: 'Dónde se ejecuta' },
        body: [
          {
            en: 'The interface is a HubSpot UI extension, so it lives inside the portal. Routing is triggered by webhooks when a contact is created or a deal changes stage, and it is also available as a workflow action for teams that would rather decide when it fires.',
            es: 'La interfaz es una extensión de UI de HubSpot, así que vive dentro del portal. La asignación se dispara con webhooks cuando se crea un contacto o cambia la etapa de un negocio, y también está disponible como acción de workflow para los equipos que prefieren decidir cuándo se ejecuta.',
          },
          {
            en: 'Every portal connects through its own OAuth install, and requests from the extension are signed before the Estateflow API will act on them.',
            es: 'Cada portal se conecta con su propia instalación OAuth, y las solicitudes de la extensión van firmadas antes de que la API de Estateflow actúe sobre ellas.',
          },
        ],
      },
    ],
    stack: [
      'HubSpot UI Extensions',
      'HubSpot OAuth & webhooks',
      'React',
      'NestJS',
      'Prisma',
      'PostgreSQL',
    ],
    related: ['estateflow'],
  },
  {
    id: 'yepkey',
    title: { en: 'Yepkey.io', es: 'Yepkey.io' },
    category: { en: 'Product', es: 'Producto' },
    cardDescription: {
      en: 'Passwordless authentication through WhatsApp using one-time codes.',
      es: 'Autenticación sin contraseña mediante WhatsApp con códigos de un solo uso.',
    },
    body: {
      en: 'I built Yepkey, a product for adding WhatsApp authentication to applications. Its public site presents a sign-in flow using a one-time code.',
      es: 'Desarrollé Yepkey, un producto para incorporar autenticación por WhatsApp a una aplicación. Su sitio público presenta un flujo de acceso con un código de un solo uso.',
    },
    url: 'https://yepkey.io/',
    urlLabel: { en: 'Visit Yepkey.io', es: 'Conoce Yepkey.io' },
    featured: true,
    draft: false,
    intro: [
      {
        en: 'Yepkey is a product I built for authentication through WhatsApp. A person receives a one-time code in WhatsApp and uses it to sign in to an application without a password.',
        es: 'Yepkey es un producto que desarrollé para autenticar usuarios mediante WhatsApp. La persona recibe un código de un solo uso en WhatsApp y lo utiliza para entrar a una aplicación sin contraseña.',
      },
      {
        en: 'These screenshots show the current public Yepkey.io website, including its illustrative sign-in example for the fictional Acme application.',
        es: 'Estas capturas muestran el sitio público actual de Yepkey.io, incluido su ejemplo ilustrativo de acceso para la aplicación ficticia Acme.',
      },
    ],
    hero: {
      file: 'yepkey/hero.webp',
      alt: { en: 'Yepkey.io desktop homepage with its WhatsApp sign-in illustration and Next.js code example', es: 'Página de inicio de Yepkey.io en escritorio, con una ilustración de acceso por WhatsApp y un ejemplo de código de Next.js' },
      caption: { en: 'Public Yepkey.io homepage, captured on 5 November 2026 at 1440 × 1000. The Acme sign-in is an illustration on the site.', es: 'Inicio público de Yepkey.io, capturado el 5 de noviembre de 2026 a 1440 × 1000. El acceso de Acme es una ilustración del sitio.' },
    },
    sections: [
      {
        title: { en: 'The sign-in example', es: 'El ejemplo de acceso' },
        body: [
          {
            en: 'The public homepage illustrates the flow with a fictional Acme application: a WhatsApp message contains the code shown in the sign-in form. The mobile view keeps the explanation, actions and example in a single column.',
            es: 'La página pública ilustra el flujo con una aplicación ficticia llamada Acme: un mensaje de WhatsApp contiene el código que aparece en el formulario de acceso. La vista móvil organiza la explicación, las acciones y el ejemplo en una sola columna.',
          },
        ],
        image: {
          file: 'yepkey/mobile.webp',
          alt: { en: 'Yepkey.io mobile homepage with the fictional Acme WhatsApp code example below the product introduction', es: 'Inicio de Yepkey.io en móvil, con el ejemplo ficticio de código de WhatsApp de Acme debajo de la presentación del producto' },
          caption: { en: 'Public homepage captured at 390 × 844 on 5 November 2026; the image includes the full hero section. The phone number and code belong to the site’s fictional example.', es: 'Inicio público capturado a 390 × 844 el 5 de noviembre de 2026; la imagen incluye la sección principal completa. El teléfono y el código pertenecen al ejemplo ficticio del sitio.' },
        },
      },
      {
        title: { en: 'Implementation and integration', es: 'Implementación e integración' },
        body: [
          {
            en: 'In the implementation I built, the public authentication API, administration API, provider callbacks and background workers are separate applications. The backend uses NestJS, Prisma and PostgreSQL, with Redis and BullMQ for background work and a React console.',
            es: 'En la implementación que desarrollé, la API pública de autenticación, la API de administración, las respuestas del proveedor y los procesos en segundo plano son aplicaciones separadas. El backend utiliza NestJS, Prisma y PostgreSQL, con Redis y BullMQ para el trabajo en segundo plano y una consola en React.',
          },
          {
            en: 'The current public website includes a Next.js integration example and links to documentation and the console.',
            es: 'El sitio público actual incluye un ejemplo de integración para Next.js y enlaces a la documentación y a la consola.',
          },
        ],
      },
    ],
    stack: ['NestJS', 'Prisma', 'PostgreSQL', 'Redis', 'BullMQ', 'React', 'Vite', 'Nx'],
    related: [],
  },
  {
    id: 'beni',
    title: { en: 'Beni', es: 'Beni' },
    category: { en: 'Product · In development', es: 'Producto · En desarrollo' },
    cardDescription: {
      en: 'A loyalty platform built on Apple and Google Wallet, with no app for customers to install.',
      es: 'Una plataforma de lealtad sobre Apple y Google Wallet, sin app que el cliente tenga que instalar.',
    },
    body: {
      en: "I'm building Beni, a loyalty platform for small businesses. Customers add a card to the wallet already on their phone, and staff credit a visit by scanning it.",
      es: 'Estoy desarrollando Beni, una plataforma de lealtad para negocios pequeños. El cliente agrega una tarjeta a la cartera que ya trae en el teléfono, y el personal acredita la visita escaneándola.',
    },
    featured: false,
    draft: false,
    url: 'https://beni.mx',
    urlLabel: { en: 'Visit beni.mx', es: 'Conoce beni.mx' },
    intro: [
      {
        en: 'Beni is a loyalty platform for small businesses — cafés, salons, the places you go back to. A customer signs up on a web page, adds a card to Apple Wallet or Google Wallet, and that is the whole install. There is no app to download and no account to remember.',
        es: 'Beni es una plataforma de lealtad para negocios pequeños: cafeterías, salones, los lugares a los que uno vuelve. El cliente se registra en una página web, agrega una tarjeta a Apple Wallet o Google Wallet, y esa es toda la instalación. No hay app que descargar ni cuenta que recordar.',
      },
      {
        en: 'Staff credit a visit by scanning the QR code on that card. The scan is the location signal, which means no GPS permission, no check-in flow, and nothing for the customer to do but hand over their phone.',
        es: 'El personal acredita la visita escaneando el código QR de esa tarjeta. El escaneo es la señal de ubicación, así que no hace falta permiso de GPS ni un flujo de check-in: el cliente solo entrega su teléfono.',
      },
    ],
    hero: {
      file: 'beni/hero.jpg',
      alt: { en: 'The Beni website', es: 'El sitio de Beni' },
    },
    sections: [
      {
        title: { en: 'The wallet is the app', es: 'La cartera es la app' },
        body: [
          {
            en: 'Asking someone to install an app for a coffee shop is asking too much. Beni issues a real Apple Wallet and Google Wallet pass instead, so the card sits next to their boarding passes and updates itself when a stamp lands.',
            es: 'Pedirle a alguien que instale una app para una cafetería es pedir demasiado. En vez de eso, Beni emite un pase real de Apple Wallet y Google Wallet, así que la tarjeta queda junto a sus pases de abordar y se actualiza sola cuando cae un sello.',
          },
          {
            en: 'Each business gets its own branded signup page under a shared domain, so a shop can put a QR code on the counter and be enrolling customers the same afternoon.',
            es: 'Cada negocio tiene su propia página de registro con su marca bajo un dominio compartido, así que puede poner un código QR en el mostrador y empezar a registrar clientes esa misma tarde.',
          },
        ],
      },
      {
        title: { en: 'What the owner sees', es: 'Lo que ve el dueño' },
        body: [
          {
            en: 'The business dashboard is where the owner designs the program and then watches it work: how the stamp looks and what it takes to earn it, the reward at the end, which locations are scanning, who is on staff, and how many rewards have actually been redeemed.',
            es: 'El panel del negocio es donde el dueño diseña el programa y después lo ve funcionar: cómo se ve el sello y qué se necesita para ganarlo, la recompensa final, qué sucursales están escaneando, quién es parte del personal y cuántas recompensas se han canjeado de verdad.',
          },
          {
            en: 'Redemption is the number that matters. A loyalty program with enrolments and no redemptions is a mailing list.',
            es: 'El canje es el número que importa. Un programa de lealtad con registros pero sin canjes es una lista de correo.',
          },
        ],
        image: {
          file: 'beni/dashboard.png',
          alt: { en: 'Beni business dashboard', es: 'Panel de negocio de Beni' },
          caption: {
            en: 'The program editor and the numbers behind it.',
            es: 'El editor del programa y los números detrás.',
          },
        },
      },
      {
        title: { en: 'Built to hold many businesses at once', es: 'Construido para sostener muchos negocios a la vez' },
        body: [
          {
            en: 'Every business is a tenant, so one deployment serves all of them while keeping each one\'s members, locations, and staff to itself. There is a scanner app for staff, a card viewer for customers who want one, and an operator dashboard for provisioning new businesses.',
            es: 'Cada negocio es un tenant, así que un solo despliegue los atiende a todos mientras mantiene separados a sus miembros, sucursales y personal. Hay una app de escaneo para el personal, un visor de tarjeta para los clientes que lo quieran, y un panel de operación para dar de alta negocios nuevos.',
          },
        ],
      },
    ],
    stack: [
      'NestJS',
      'Drizzle ORM',
      'PostgreSQL',
      'Redis',
      'BullMQ',
      'React',
      'Vite',
      'Expo',
      'Apple Wallet',
      'Google Wallet',
      'Nx',
    ],
    related: [],
  },
  {
    id: 'estateflow',
    title: { en: 'Estateflow', es: 'Estateflow' },
    category: { en: 'Product · In development', es: 'Producto · En desarrollo' },
    cardDescription: {
      en: 'Technology for real estate sales operations.',
      es: 'Tecnología para operaciones de ventas inmobiliarias.',
    },
    body: {
      en: "I'm building the technology behind Estateflow, working on software for real estate sales operations. It is an ongoing product effort that connects my engineering work with how sales teams operate.",
      es: 'Estoy desarrollando la tecnología detrás de Estateflow, con software para operaciones de ventas inmobiliarias. Es un proyecto en marcha que conecta mi trabajo de ingeniería con la forma en que operan los equipos comerciales.',
    },
    featured: false,
    draft: false,
    intro: [
      {
        en: 'Estateflow is the operating system for a real-estate marketing agency and the developers it sells for. It reads the CRM a client already runs, measures the sales operation against the standard the agency has agreed to enforce, and gives the agency one place to run its own delivery.',
        es: 'Estateflow es el sistema operativo de una agencia de marketing inmobiliario y de los desarrollos para los que vende. Lee el CRM que el cliente ya opera, mide la operación comercial contra el estándar que la agencia se comprometió a sostener, y le da a la agencia un solo lugar donde llevar su propia ejecución.',
      },
      {
        en: 'It is in active development and I am building it end to end: the API, the web application, the mobile client, and the integrations that connect it to the tools sales teams already have open.',
        es: 'Está en desarrollo activo y lo estoy construyendo de extremo a extremo: la API, la aplicación web, el cliente móvil y las integraciones que lo conectan con las herramientas que los equipos comerciales ya tienen abiertas.',
      },
    ],
    hero: {
      file: 'estateflow/hero.png',
      alt: { en: 'Estateflow web application', es: 'Aplicación web de Estateflow' },
    },
    sections: [
      {
        title: { en: 'Reading the CRM a client already runs', es: 'Leer el CRM que el cliente ya opera' },
        body: [
          {
            en: 'Nobody is asked to move CRMs or re-enter anything. Estateflow connects to a client’s HubSpot portal, holds those credentials encrypted and scoped to that client alone, and mirrors the deals, contacts, activity, tasks, and conversations it needs.',
            es: 'A nadie se le pide cambiar de CRM ni recapturar información. Estateflow se conecta al portal de HubSpot del cliente, guarda esas credenciales cifradas y limitadas a ese cliente, y replica los negocios, contactos, actividad, tareas y conversaciones que necesita.',
          },
          {
            en: 'On top of that copy it runs diagnostics: how cohorts are actually converting, which profile is really buying, and where the data itself has gone wrong. Those findings are the argument the agency takes into a meeting.',
            es: 'Sobre esa copia corre diagnósticos: cómo están convirtiendo las cohortes en realidad, qué perfil es el que efectivamente compra y dónde se descompuso la información. Esos hallazgos son el argumento con el que la agencia llega a una junta.',
          },
        ],
      },
      {
        title: { en: 'The pipeline and the standard it is held to', es: 'El pipeline y el estándar que debe cumplir' },
        body: [
          {
            en: 'The agency sells an operating standard, not just leads: a defined pipeline, response times a lead is owed, and a rhythm the sales team is meant to keep. Estateflow makes that standard something the software checks rather than something a manager remembers.',
            es: 'La agencia vende un estándar de operación, no solo prospectos: un pipeline definido, tiempos de respuesta que cada prospecto merece y un ritmo que el equipo comercial debe sostener. Estateflow convierte ese estándar en algo que el software verifica y no en algo que un gerente tiene que recordar.',
          },
          {
            en: 'A stage a deal cannot legitimately be in, a lead nobody answered in time, a week where the rhythm slipped — these surface as findings rather than as a feeling that something is off.',
            es: 'Una etapa en la que un negocio no debería estar, un prospecto que nadie contestó a tiempo, una semana en la que se perdió el ritmo: todo eso aparece como hallazgo y no como la sensación de que algo anda mal.',
          },
        ],
        image: {
          file: 'estateflow/pipeline.png',
          alt: { en: 'Pipeline and service-level view', es: 'Vista de pipeline y niveles de servicio' },
        },
      },
      {
        title: { en: 'Getting the lead to a person', es: 'Llevar el prospecto a una persona' },
        body: [
          {
            en: 'Measuring response time is only useful if a lead reaches someone who can respond. That is what the lead router does: it assigns new records to agents who are on shift, and it installs into the client’s HubSpot portal so the team stays in the CRM they already use.',
            es: 'Medir el tiempo de respuesta solo sirve si el prospecto llega a alguien que pueda responder. Para eso está el router de prospectos: asigna los registros nuevos a asesores en turno y se instala en el portal de HubSpot del cliente, para que el equipo se quede en el CRM que ya usa.',
          },
          {
            en: 'Inbound calls route the same way, so a phone call and a form fill are treated as the same kind of event.',
            es: 'Las llamadas entrantes se asignan igual, de modo que una llamada y un formulario se tratan como el mismo tipo de evento.',
          },
        ],
      },
      {
        title: { en: 'Reporting someone will actually open', es: 'Reportes que alguien sí va a abrir' },
        body: [
          {
            en: 'Reports are built for the two conversations that keep happening: the one with the developer about whether the money is working, and the one with the sales team about how the week went. Stage distribution, setter response times, and the ability to drill from a number into the records behind it.',
            es: 'Los reportes están hechos para las dos conversaciones que se repiten: la del desarrollador sobre si la inversión está funcionando, y la del equipo comercial sobre cómo fue la semana. Distribución por etapa, tiempos de respuesta de los setters y la posibilidad de bajar de un número a los registros que lo componen.',
          },
        ],
        image: {
          file: 'estateflow/reports.png',
          alt: { en: 'Reporting views', es: 'Vistas de reportes' },
        },
      },
      {
        title: { en: 'And the agency’s own operation', es: 'Y la operación de la propia agencia' },
        body: [
          {
            en: 'The other half is the layer the agency runs itself on: projects, the people working them, intake, work items, and the assets a campaign needs. It exists so project state lives somewhere other than the founder’s head. Clients never see it.',
            es: 'La otra mitad es la capa con la que opera la propia agencia: proyectos, las personas que los trabajan, el intake, las tareas y los materiales que necesita una campaña. Existe para que el estado de un proyecto viva en algún lugar que no sea la cabeza del fundador. Los clientes nunca la ven.',
          },
          {
            en: 'There is a mobile client for the parts of that work that do not happen at a desk.',
            es: 'Hay un cliente móvil para las partes de ese trabajo que no ocurren frente a un escritorio.',
          },
        ],
        image: {
          file: 'estateflow/mobile.png',
          alt: { en: 'Estateflow mobile client', es: 'Cliente móvil de Estateflow' },
        },
      },
    ],
    stack: [
      'NestJS',
      'Prisma',
      'PostgreSQL',
      'React',
      'Vite',
      'React Native',
      'HubSpot API',
      'Nx',
    ],
    related: ['hubspot-lead-routing'],
  },
];

export const publishedProjects = projects.filter((p) => !p.draft);

export function getProject(id: string): Project {
  const project = publishedProjects.find((p) => p.id === id);
  if (!project) throw new Error(`Unknown project id: ${id}`);
  return project;
}

/** Detail-page path for a project, e.g. `/en/projects/yepkey`. */
export function projectHref(projectsRoute: string, id: string): string {
  return `${projectsRoute}/${id}`;
}

export type { Locale };
