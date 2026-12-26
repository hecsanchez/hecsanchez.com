import type { Locale } from '../i18n';

export const companyProjectOrder = ['lia', 'the-woods-crm', 'hubspot-lead-routing', 'estateflow', 'beni', 'clarisse', 'yepkey'] as const;

/** Candidate commercial inputs stay private to the build until Hec confirms them. */
export const commercial = {
  pricesConfirmed: false,
  diagnosticCreditConfirmed: false,
  customSystemsConfirmed: false,
  homeClientNamesConfirmed: false,
  currency: 'MXN',
  diagnostic: 25000,
  aiProject: { min: 75000, max: 150000 },
  monthly: 24000,
  monthlyWithTeam: 48000,
  customMinimumMonths: 6,
};

export const companyRoutes = {
  es: { services: '/es/servicios/', customSystems: '/es/sistemas-a-la-medida/', industries: '/es/industrias/' },
  en: { services: '/en/services/', customSystems: '/en/custom-systems/', industries: '/en/industries/' },
};

export function priceLabel(offer: 'diagnostic' | 'aiProject' | 'monthly' | 'monthlyWithTeam', locale: Locale) {
  if (!commercial.pricesConfirmed) return undefined;
  const money = (n: number) => `${locale === 'en' ? 'MX$' : '$'}${n.toLocaleString('en-US')}`;
  const vat = locale === 'es' ? ' + IVA' : ' + VAT';
  if (offer === 'aiProject') return (locale === 'es' ? 'con IA, de ' : 'with AI, ') + money(commercial.aiProject.min) + (locale === 'es' ? ' a ' : ' to ') + money(commercial.aiProject.max) + vat;
  if (offer === 'diagnostic') return money(commercial.diagnostic) + vat;
  return (locale === 'es' ? 'desde ' : 'from ') + money(commercial[offer]) + (locale === 'es' ? ' al mes' : ' a month') + vat;
}

export const companyCopy = {
  es: {
    booking: 'Agendar una llamada', whatsapp: 'Escríbeme por WhatsApp',
    servicesLink: commercial.pricesConfirmed ? 'Ver servicios y precios' : 'Ver servicios',
    home: {
      title: 'Sistemas e IA para empresas en Puebla y Querétaro · Hec Sánchez',
      h1: 'Del Excel y el WhatsApp a la IA, paso a paso.',
      intro: 'Ordeno tus sistemas, los conecto y pongo la IA a trabajar donde sí conviene.',
      identity: 'Soy Hec Sánchez, director de tecnología externo para empresas de Puebla y Querétaro.',
      highlight: '¿Aún no tienes ERP o CRM? Lo construimos a tu medida, sin costo adicional.*',
      smallPrint: '*Incluido en el plan mensual con equipo. Ver condiciones.',
      stagesTitle: '¿Dónde estás hoy?',
      stages: [
        { title: 'Sin sistemas', body: 'Todo vive en Excel, en WhatsApp y en la memoria de tu gente. Empezamos por el módulo que más te urge, como un CRM o el inventario.', label: 'Ver sistemas a la medida', href: '/es/sistemas-a-la-medida/' },
        { title: 'Con sistemas que no se hablan', body: 'Tienes ERP o CRM, pero alguien pasa los datos de uno a otro a mano. Empezamos con un diagnóstico para decidir qué conectar primero.', label: 'Ver el diagnóstico', href: '/es/servicios/#diagnostic' },
        { title: 'Listo para IA', body: 'Tus sistemas ya funcionan y tu información está en orden. Empezamos con un proceso y lo medimos antes y después.', label: 'Ver el primer proyecto', href: '/es/servicios/#first-project' },
      ],
      problemsTitle: '¿Te suena?',
      problems: ['Alguien captura el mismo pedido dos veces: en WhatsApp y en el sistema.', 'El reporte del lunes se arma a mano el domingo.', 'Ya probaron ChatGPT, pero nada cambió en la operación.', 'Cada proveedor te recomienda justo lo que él vende.'],
      problemsClosing: 'Casi nunca hace falta cambiar todo. Hace falta alguien que decida por dónde empezar y se quede hasta que funcione.',
      offersTitle: 'Empezamos con un proceso, no con una transformación digital',
      offers: [
        { title: 'Diagnóstico de IA y sistemas', body: 'En dos semanas sabes qué tres procesos conviene automatizar y cuánto podrías ahorrar.' },
        { title: 'Primer proyecto', body: 'Un proceso con IA funcionando en 4 a 6 semanas, medido antes y después, o tu primer módulo de CRM o inventario a precio fijo.' },
        { title: 'Director de tecnología externo', body: 'Me quedo contigo cada mes para cuidarlo, capacitar a tu gente y sumar el siguiente.' },
      ],
      proofTitle: 'Lo que ya está funcionando',
      proof: [
        { id: 'lia', title: 'LÍA', body: 'Un agente de IA que contesta a prospectos por WhatsApp, los califica, agenda visitas y pasa la conversación a una persona cuando hace falta. En producción con clientes reales.' },
        { id: 'the-woods-crm', title: 'The Woods', body: 'Un CRM con WhatsApp conectado al expediente de cada cliente. La IA prepara el seguimiento, una persona lo revisa, y la cotización aprobada pasa a compras y entregas.' },
        { id: 'hubspot-lead-routing', title: 'HubSpot', body: 'Una app que asigna cada prospecto al asesor que está en turno, dentro del sistema que el equipo ya usaba.' },
      ],
      allWork: 'Ver todos los proyectos', aboutTitle: 'Hola, soy Hec',
      about: 'Llevo 16 años haciendo software. Fui Head of Engineering. Viví ocho años en Reino Unido y hoy vivo en Puebla.',
      aboutWithNames: 'Llevo 16 años haciendo software. Fui Head of Engineering y he colaborado en proyectos para Lala, Freightliner, Camino Real y Cabify. Viví ocho años en Reino Unido y hoy vivo en Puebla.',
      approach: 'Te voy a decir cuándo la IA sí conviene, cuándo basta con ordenar lo que ya tienes y cuándo es mejor comprar que construir. Y si tu planta está en Puebla o Querétaro, voy a verla.',
      faqTitle: 'Preguntas frecuentes',
      faqs: [
        { question: '¿Qué hace un director de tecnología externo?', answer: 'Lo mismo que uno interno, pero unas horas al mes: decide qué construir, qué comprar y qué dejar en paz. También se le conoce como CTO fraccional.' },
        { question: 'Ya tengo a alguien de sistemas. ¿Lo reemplazas?', answer: 'No. Trabajo con esa persona y le ayudo a sacar los proyectos que siempre se quedan para después.' },
        { question: '¿Tengo que cambiar mi ERP?', answer: 'Casi nunca para empezar. Primero vemos cómo conectarnos al que ya tienes. Si todavía no tienes uno, construimos los módulos que te falten.' },
        { question: '¿Y si la IA se equivoca?', answer: 'Se va a equivocar a veces. Por eso, en lo importante, la IA prepara y una persona aprueba.' },
        { question: '¿Qué pasa con la información de mi empresa?', answer: 'Antes de empezar definimos por escrito qué datos se usan, dónde se guardan y quién los puede ver.' },
      ],
      closingTitle: 'Cuéntame qué proceso te quita más tiempo', closing: 'En una llamada te digo con franqueza si puedo ayudarte.',
    },
    services: {
      title: 'Servicios de IA y dirección de tecnología · Hec Sánchez', h1: 'Un proceso a la vez, con resultados que puedas medir',
      intro: 'Primero encontramos dónde se va el tiempo. Luego ordenamos lo que haga falta y ponemos la IA a trabajar donde sí conviene. Si funciona, seguimos con lo que sigue.',
      offers: [
        { id: 'diagnostic', price: 'diagnostic', title: 'Diagnóstico de IA y sistemas', body: 'En dos semanas reviso tus sistemas y platico con quienes los usan. Te entrego los tres procesos que más conviene automatizar, el ahorro estimado en pesos y un plan de 90 días.' },
        { id: 'first-project', price: 'aiProject', title: 'Primer proyecto', body: 'Elegimos un solo proceso y lo dejamos funcionando en 4 a 6 semanas, conectado a los sistemas que ya usas. Medimos cuánto tiempo tomaba antes y cuánto toma después. Si todavía te falta un sistema, tu primer proyecto puede ser un módulo de CRM o inventario, a un precio fijo que acordamos antes de empezar.' },
        { id: 'fractional-cto', price: 'monthly', title: 'Director de tecnología externo', body: 'Defino contigo las prioridades, reviso cotizaciones y proveedores, y acompaño a tu equipo de sistemas. No incluye desarrollo.' },
        { id: 'build-team', price: 'monthlyWithTeam', title: 'Director de tecnología externo con equipo', body: 'Todo lo anterior, más un equipo que construye: automatizaciones, integraciones y sistemas a la medida.', confirmedBody: 'Todo lo anterior, más un equipo que construye: automatizaciones, integraciones y sistemas a la medida, un proyecto activo a la vez. Si te falta un ERP o CRM, lo construimos sin costo adicional.' },
      ],
      credit: 'Si contratas un plan mensual dentro de los siguientes 30 días, se abona a tu primer mes.',
      closingTitle: '¿No sabes cuál te conviene?', closing: 'Empieza con una llamada. Si no puedo ayudarte, te lo digo.',
    },
    custom: {
      title: commercial.customSystemsConfirmed ? 'ERP y CRM a la medida sin costo adicional · Hec Sánchez' : 'ERP y CRM a la medida · Hec Sánchez',
      h1: commercial.customSystemsConfirmed ? '¿Aún no tienes ERP o CRM? Lo construimos a tu medida, sin costo adicional.' : '¿Aún no tienes ERP o CRM? Lo construimos a tu medida.',
      intro: 'CRM, inventario, pedidos, compras, producción o embarques: si te falta, lo construimos como tú trabajas, con la IA integrada desde el primer día.',
      included: 'Va incluido en tu mensualidad.', freeTitle: 'Lo que no vas a pagar', free: ['Desarrollo del sistema', 'Licencias por usuario'],
      howTitle: 'Cómo funciona', steps: ['Empezamos por el módulo que más te urge.', 'Pasamos tu información desde Excel o desde el sistema que usas hoy.', 'Tu equipo lo usa mientras construimos el siguiente.', 'Lo conectamos con tu contabilidad y facturación. No las reemplazamos.'],
      termsTitle: 'Condiciones claras', minimum: `Contrato mínimo de ${commercial.customMinimumMonths} meses.`,
      scope: 'Construimos un módulo a la vez, con un alcance acordado por escrito.',
      singleModule: 'Si prefieres empezar con un solo módulo, puede ser tu primer proyecto, a un precio fijo que acordamos antes de empezar.',
      existingTitle: '¿Ya tienes sistema?', existing: 'Mejor todavía. Lo conectamos con la IA y con lo demás que usas. Solo lo cambiamos si de verdad te está frenando.', button: 'Cuéntame qué te falta',
    },
    industries: {
      title: 'Industrias · Hec Sánchez', h1: 'Trabajo con empresas que mueven, fabrican y distribuyen', intro: 'Cada industria pierde tiempo en lugares distintos. Elige la tuya y te digo por dónde empezaría.',
      problemsTitle: '¿Te suena?', startTitle: 'Por dónde podemos empezar', systemsTitle: 'Con lo que ya usas',
      systems: 'Primero revisamos cómo conectarnos a tu sistema actual, sea CONTPAQi, Aspel, Microsip, SAP Business One, Odoo o un Excel muy querido.',
      customLink: commercial.customSystemsConfirmed ? '¿No tienes sistema? Lo construimos sin costo adicional en el plan mensual con equipo.' : '¿No tienes sistema? Ver sistemas a la medida.',
    },
  },
  en: {
    booking: 'Book a call', whatsapp: 'Message me on WhatsApp',
    servicesLink: commercial.pricesConfirmed ? 'See services and prices' : 'See services',
    home: {
      title: 'Systems and AI for companies in Puebla and Querétaro · Hec Sánchez',
      h1: 'From spreadsheets and WhatsApp to AI, one step at a time.',
      intro: 'I get your systems in order, connect them and put AI to work where it pays off.',
      identity: 'I’m Hec Sánchez, a fractional CTO for companies in Puebla and Querétaro, Mexico.',
      highlight: 'No ERP or CRM yet? We build one around how you work, at no extra cost.*',
      smallPrint: '*Included in the monthly plan with a build team. See terms.',
      stagesTitle: 'Where are you today?',
      stages: [
        { title: 'No systems yet', body: 'Everything lives in spreadsheets, WhatsApp and your people’s heads. We start with the module you need most, such as a CRM or inventory.', label: 'See custom systems', href: '/en/custom-systems/' },
        { title: 'Systems that don’t talk to each other', body: 'You have an ERP or CRM, but someone moves data between them by hand. We start with a diagnostic to decide what to connect first.', label: 'See the diagnostic', href: '/en/services/#diagnostic' },
        { title: 'Ready for AI', body: 'Your systems work and your data is in order. We start with one process and measure it before and after.', label: 'See the first project', href: '/en/services/#first-project' },
      ],
      problemsTitle: 'Sound familiar?',
      problems: ['Someone enters the same order twice: once in WhatsApp and once in the system.', 'Monday’s report gets put together by hand on Sunday.', 'Your team tried ChatGPT, but nothing changed in the operation.', 'Every vendor recommends exactly what they sell.'],
      problemsClosing: 'You rarely need to replace everything. You need someone to decide where to start and stay until it works.',
      offersTitle: 'We start with one process, not a digital transformation',
      offers: [
        { title: 'AI and systems diagnostic', body: 'In two weeks, you know which three processes to automate and what you could save.' },
        { title: 'First project', body: 'One AI process running in 4 to 6 weeks, measured before and after, or your first CRM or inventory module at a fixed price.' },
        { title: 'Fractional CTO', body: 'I stay on each month to look after it, train your people and add the next one.' },
      ],
      proofTitle: 'Already up and running',
      proof: [
        { id: 'lia', title: 'LÍA', body: 'An AI agent that answers leads on WhatsApp, qualifies them, books visits and hands over to a person when needed. In production with real clients.' },
        { id: 'the-woods-crm', title: 'The Woods', body: 'A CRM with WhatsApp linked to each customer’s record. AI drafts the follow-up, a person reviews it, and approved quotes move on to purchasing and delivery.' },
        { id: 'hubspot-lead-routing', title: 'HubSpot', body: 'An app that assigns each lead to the advisor on shift, inside the system the team already used.' },
      ],
      allWork: 'See all work', aboutTitle: 'Hi, I’m Hec',
      about: 'I’ve been building software for 16 years. I was Head of Engineering. I lived in the UK for eight years and now live in Puebla.',
      aboutWithNames: 'I’ve been building software for 16 years. I was Head of Engineering, and I’ve contributed to projects for Lala, Freightliner, Camino Real and Cabify. I lived in the UK for eight years and now live in Puebla.',
      approach: 'I’ll tell you when AI is worth it, when tidying up what you have is enough, and when buying beats building. If your plant is in Puebla or Querétaro, I’ll come and see it.',
      faqTitle: 'Common questions',
      faqs: [
        { question: 'What does a fractional CTO do?', answer: 'The same job as an in-house one, for a few hours a month: deciding what to build, what to buy and what to leave alone.' },
        { question: 'I already have an IT person. Do you replace them?', answer: 'No. I work with them and help finish the projects that always get pushed back.' },
        { question: 'Do I have to change my ERP?', answer: 'Rarely, to begin with. First we look at how to connect to the one you have. If you don’t have one yet, we build the modules you need.' },
        { question: 'What if the AI gets it wrong?', answer: 'Sometimes it will. For anything important, AI prepares the work and a person approves it.' },
        { question: 'What happens to my company’s data?', answer: 'Before we start, we agree in writing which data is used, where it is stored and who can see it.' },
      ],
      closingTitle: 'Tell me which process takes up the most time', closing: 'On a call, I’ll tell you honestly whether I can help.',
    },
    services: {
      title: 'AI and fractional CTO services · Hec Sánchez', h1: 'One process at a time, with results you can measure',
      intro: 'First we find where the time goes. Then we sort out what needs sorting and put AI to work where it pays off. If it works, we move on to the next one.',
      offers: [
        { id: 'diagnostic', price: 'diagnostic', title: 'AI and systems diagnostic', body: 'Over two weeks, I review your systems and talk to the people who use them. You get the three processes most worth automating, the estimated savings in pesos and a 90-day plan.' },
        { id: 'first-project', price: 'aiProject', title: 'First project', body: 'We choose one process and have it running in 4 to 6 weeks, connected to the systems you already use. We measure how long it took before and how long it takes after. If you’re still missing a system, your first project can be a CRM or inventory module, at a fixed price we agree before we start.' },
        { id: 'fractional-cto', price: 'monthly', title: 'Fractional CTO', body: 'I set priorities with you, review quotes and vendors, and support your IT team. Development is not included.' },
        { id: 'build-team', price: 'monthlyWithTeam', title: 'Fractional CTO with a build team', body: 'Everything above, plus a team that builds: automations, integrations and custom systems.', confirmedBody: 'Everything above, plus a team that builds: automations, integrations and custom systems, one active project at a time. If you’re missing an ERP or CRM, we build it at no extra cost.' },
      ],
      credit: 'If you sign up for a monthly plan within 30 days, the fee is credited to your first month.',
      closingTitle: 'Not sure which one fits?', closing: 'Start with a call. If I can’t help, I’ll tell you.',
    },
    custom: {
      title: commercial.customSystemsConfirmed ? 'Custom ERP and CRM at no extra cost · Hec Sánchez' : 'Custom ERP and CRM · Hec Sánchez',
      h1: commercial.customSystemsConfirmed ? 'No ERP or CRM yet? We build one around how you work, at no extra cost.' : 'No ERP or CRM yet? We build one around how you work.',
      intro: 'CRM, inventory, orders, purchasing, production or shipping: if you’re missing it, we build it around the way you work, with AI included from day one.',
      included: 'It’s part of your monthly fee.', freeTitle: 'What you won’t pay for', free: ['Building the system', 'Per-user licences'],
      howTitle: 'How it works', steps: ['We start with the module you need most.', 'We move your data from spreadsheets or your current system.', 'Your team uses it while we build the next one.', 'We connect it to your accounting and invoicing. We don’t replace them.'],
      termsTitle: 'Clear terms', minimum: `${commercial.customMinimumMonths}-month minimum contract.`,
      scope: 'We build one module at a time, with the scope agreed in writing.',
      singleModule: 'If you’d rather start with a single module, it can be your first project, at a fixed price we agree before we start.',
      existingTitle: 'Already have a system?', existing: 'Even better. We connect it to AI and to the other tools you use. We only replace it if it’s really holding you back.', button: 'Tell me what you’re missing',
    },
    industries: {
      title: 'Industries · Hec Sánchez', h1: 'I work with companies that make, move and distribute things', intro: 'Every industry loses time in different places. Choose yours and I’ll show you where I’d start.',
      problemsTitle: 'Sound familiar?', startTitle: 'Where we can start', systemsTitle: 'With what you already use',
      systems: 'First we look at how to connect to your current system, whether that’s CONTPAQi, Aspel, Microsip, SAP Business One, Odoo or a much-loved spreadsheet.',
      customLink: commercial.customSystemsConfirmed ? 'No system yet? We build it at no extra cost in the monthly plan with a build team.' : 'No system yet? See custom systems.',
    },
  },
} as const;

export function metaDescription(intro: string) {
  if (intro.length <= 158) return intro;
  return intro.slice(0, 155).replace(/\s+\S*$/, '') + '…';
}