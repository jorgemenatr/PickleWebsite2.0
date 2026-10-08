/**
 * Per-company content for the Qualent proposal pages that use the mobile-first
 * template (/es/qualent/[empresa], see proposal-page.tsx next to that route).
 *
 * A company listed here gets the new design; a company that is only in
 * qualent-prospects.ts keeps the earlier one. Everything the template shows
 * that is not in this file is shared copy and lives in the template.
 *
 * Each conversation is an example written from a real, published vacancy of
 * that company. It is shown word for word, so edit it here, not in the template.
 */

export type ProposalMessage =
  | {
      /** Who sent it: Qualent (left bubble) or the candidate (right bubble) */
      from: "qualent" | "candidate";
      kind: "text";
      text: string;
    }
  | {
      from: "qualent" | "candidate";
      /** A document sent in the chat, shown as an attachment bubble */
      kind: "file";
      /** "id" for a card (INE, licence), "doc" for a document (CURP.pdf) */
      icon: "id" | "doc";
      text: string;
    };

export interface ProposalProof {
  title: string;
  /** The real figure, e.g. "42 %" */
  figure: string;
  /** What happened, with whom and in how long */
  caption: string;
}

export interface Proposal {
  /** Must match the slug of an entry in QUALENT_PROSPECTS */
  slug: string;
  /** Company name as shown in the title and the hero */
  name: string;
  /** Name used in the footer disclaimer ("No estamos afiliados a …") */
  formalName: string;
  /** The vacancy the demo conversation is about */
  vacancy: string;
  whatsapp: {
    /** Prefilled message, without the ref tag */
    message: string;
    /** Tells Qualent which vacancy to open. Sent as " [REF:ref]" after the message. */
    ref: string;
    /** A QR code of the same link, under /public. Shown beside the button on wider screens. */
    qr?: string;
  };
  /** The demo conversation, in order */
  conversation: ProposalMessage[];
  /** Section 5. Leave out until there is a real case or figure; the section is not rendered without it. */
  proof?: ProposalProof;
}

/** The Qualent line that answers the demo, digits only with country code. */
export const PROPOSAL_WHATSAPP_NUMBER = "12314420980";

export const QUALENT_PROPOSALS: Proposal[] = [
  {
    slug: "la-anita",
    name: "La Anita",
    formalName: "La Anita Condimentos y Salsas",
    vacancy: "Electromecánico",
    whatsapp: {
      message:
        "Hola, vi su anuncio para Electromecánico - La Anita y me interesa saber más.",
      ref: "electromec-nico-la-anita",
    },
    conversation: [
      {
        from: "candidate",
        kind: "text",
        text: "Hola, vi su anuncio para Electromecánico - La Anita y me interesa saber más.",
      },
      {
        from: "qualent",
        kind: "text",
        text: "¡Hola! 👋 Soy Qualent, el asistente de reclutamiento. Con gusto te cuento sobre la vacante de Electromecánico.",
      },
      {
        from: "qualent",
        kind: "text",
        text: "Es tiempo completo, de planta, en Ciudad Industrial. Ofrecemos sueldo quincenal, vales de despensa, fondo de ahorro y prestaciones superiores a la ley.",
      },
      {
        from: "qualent",
        kind: "text",
        text: "El puesto cubre mantenimiento preventivo, correctivo y de infraestructura: mecánica, electricidad, neumática, hidráulica y sistemas de enfriamiento. ¿Qué estudios tienes?",
      },
      {
        from: "candidate",
        kind: "text",
        text: "Soy TSU en Mantenimiento Industrial",
      },
      {
        from: "qualent",
        kind: "text",
        text: "¡Bien! ¿Cuántos años de experiencia tienes como electromecánico o en mantenimiento?",
      },
      {
        from: "candidate",
        kind: "text",
        text: "3 años en una planta de alimentos",
      },
      {
        from: "qualent",
        kind: "text",
        text: "¿En cuáles de estas áreas has trabajado: mecánica, eléctrica, neumática, hidráulica o sistemas de enfriamiento?",
      },
      {
        from: "candidate",
        kind: "text",
        text: "Mecánica, eléctrica y neumática. Hidráulica un poco",
      },
      {
        from: "qualent",
        kind: "text",
        text: "Gracias. Para avanzar, mándame foto de tu INE (frente y vuelta) y tu CURP.",
      },
      { from: "candidate", kind: "file", icon: "id", text: "INE · frente y vuelta" },
      { from: "candidate", kind: "file", icon: "doc", text: "CURP.pdf" },
      {
        from: "qualent",
        kind: "text",
        text: "Listo ✅ Validé tu INE y tu CURP: los datos coinciden.",
      },
      {
        from: "qualent",
        kind: "text",
        text: "Tengo entrevistas en C. 19 No. 425, Cd. Industrial, el jueves a las 10:00 o el viernes a las 12:00. ¿Cuál te queda mejor?",
      },
      {
        from: "candidate",
        kind: "text",
        text: "El jueves",
      },
      {
        from: "qualent",
        kind: "text",
        text: "Agendado: jueves a las 10:00 📅 Te mando un recordatorio un día antes.",
      },
    ],
  },
  {
    slug: "galletas-donde",
    name: "Galletas Dondé",
    formalName: "Galletas Dondé",
    vacancy: "Supervisor de Almacén",
    whatsapp: {
      message:
        "Hola, vi su anuncio para Supervisor de Almacén - Dondé y me interesa saber más.",
      ref: "almac-n-dond",
    },
    conversation: [
      {
        from: "candidate",
        kind: "text",
        text: "Hola, vi su anuncio para Supervisor de Almacén - Dondé y me interesa saber más.",
      },
      {
        from: "qualent",
        kind: "text",
        text: "¡Hola! 👋 Soy Qualent, el asistente de reclutamiento. Con gusto te cuento sobre la vacante de Supervisor de Almacén.",
      },
      {
        from: "qualent",
        kind: "text",
        text: "Es tiempo completo, de planta, presencial en Umán, Yucatán. Ofrecemos sueldo semanal, prestaciones de ley, vales de despensa, uniformes gratuitos, caja de ahorro y fondo de ahorro.",
      },
      {
        from: "qualent",
        kind: "text",
        text: "Vas a supervisar el almacén de producto terminado: inventarios, surtimiento de pedidos, personal a cargo y embarques de exportación. ¿Qué escolaridad tienes?",
      },
      {
        from: "candidate",
        kind: "text",
        text: "Preparatoria terminada",
      },
      {
        from: "qualent",
        kind: "text",
        text: "¡Bien! ¿Cuánto tiempo tienes de experiencia en operación de almacén o control de inventarios?",
      },
      {
        from: "candidate",
        kind: "text",
        text: "2 años como auxiliar de almacén en una distribuidora",
      },
      {
        from: "qualent",
        kind: "text",
        text: "¿Qué tal te manejas en Excel y en computadora?",
      },
      {
        from: "candidate",
        kind: "text",
        text: "Bien, llevo entradas y salidas en Excel",
      },
      {
        from: "qualent",
        kind: "text",
        text: "El horario es rotativo: matutino (L-V 6:00 a 14:00 y sábado 6:00 a 11:00), vespertino (L-V 14:00 a 22:00 y sábado 11:00 a 16:00) o nocturno (L-V 22:00 a 6:00). ¿Puedes rotar turnos?",
      },
      {
        from: "candidate",
        kind: "text",
        text: "Sí, puedo rotar",
      },
      {
        from: "qualent",
        kind: "text",
        text: "Gracias. Para avanzar, mándame foto de tu INE (frente y vuelta) y tu CURP.",
      },
      { from: "candidate", kind: "file", icon: "id", text: "INE · frente y vuelta" },
      { from: "candidate", kind: "file", icon: "doc", text: "CURP.pdf" },
      {
        from: "qualent",
        kind: "text",
        text: "Listo ✅ Validé tu INE y tu CURP: los datos coinciden.",
      },
      {
        from: "qualent",
        kind: "text",
        text: "Tengo entrevistas en Umán el jueves a las 10:00 o el viernes a las 12:00. ¿Cuál te queda mejor?",
      },
      {
        from: "candidate",
        kind: "text",
        text: "El jueves",
      },
      {
        from: "qualent",
        kind: "text",
        text: "Agendado: jueves a las 10:00 📅 Te mando la ubicación y un recordatorio un día antes.",
      },
    ],
  },
  {
    slug: "keken",
    name: "Kekén",
    formalName: "Kekén",
    vacancy: "Reclutador de campo",
    whatsapp: {
      message:
        "Hola, vi su anuncio para Reclutador de campo y me interesa saber más.",
      ref: "keken",
    },
    conversation: [
      {
        from: "candidate",
        kind: "text",
        text: "Hola, vi su anuncio para Reclutador de campo y me interesa saber más.",
      },
      {
        from: "qualent",
        kind: "text",
        text: "¡Hola! 👋 Soy Qualent, el asistente de reclutamiento. Con gusto te cuento sobre la vacante de Reclutador de campo.",
      },
      {
        from: "qualent",
        kind: "text",
        text: "Es tiempo completo y presencial en Mérida, con contrato por tiempo indeterminado. El sueldo es de $16,000 mensuales, con vales de despensa y prestaciones superiores a la ley.",
      },
      {
        from: "qualent",
        kind: "text",
        text: "Buscamos a alguien con al menos 2 años como reclutador, que conozca las fuentes de reclutamiento y participe en ferias de empleo. ¿Cuánta experiencia tienes reclutando?",
      },
      {
        from: "candidate",
        kind: "text",
        text: "3 años reclutando personal operativo",
      },
      {
        from: "qualent",
        kind: "text",
        text: "¡Bien! ¿Qué estudios tienes? Pedimos licenciatura en Psicología, Administración de Empresas o afín.",
      },
      {
        from: "candidate",
        kind: "text",
        text: "Licenciatura en Psicología, con título",
      },
      {
        from: "qualent",
        kind: "text",
        text: "El puesto pide disponibilidad de horario, manejar vehículo estándar y licencia de conducir vigente. ¿Cumples con todo?",
      },
      {
        from: "candidate",
        kind: "text",
        text: "Sí, manejo estándar y mi licencia está vigente",
      },
      {
        from: "qualent",
        kind: "text",
        text: "Perfecto. Para avanzar, mándame foto de tu INE (frente y vuelta), tu CURP y tu licencia de conducir.",
      },
      { from: "candidate", kind: "file", icon: "id", text: "INE · frente y vuelta" },
      { from: "candidate", kind: "file", icon: "doc", text: "CURP.pdf" },
      { from: "candidate", kind: "file", icon: "id", text: "Licencia de conducir" },
      {
        from: "qualent",
        kind: "text",
        text: "Listo ✅ Validé tu INE, tu CURP y tu licencia: los datos coinciden y la licencia está vigente.",
      },
      {
        from: "qualent",
        kind: "text",
        text: "Tengo entrevistas en Mérida el jueves a las 10:00 o el viernes a las 12:00. ¿Cuál te queda mejor?",
      },
      {
        from: "candidate",
        kind: "text",
        text: "El jueves",
      },
      {
        from: "qualent",
        kind: "text",
        text: "Agendado: jueves a las 10:00 📅 Te mando la ubicación y un recordatorio un día antes.",
      },
    ],
  },
  {
    slug: "tere-cazola",
    name: "Tere Cazola",
    formalName: "Tere Cazola",
    vacancy: "Reclutador/a Masivo",
    whatsapp: {
      message:
        "Hola, vi su anuncio para Reclutador/a Masivo - Tere Cazola y me interesa saber más.",
      ref: "reclutador-tere-cazola",
      qr: "/qualent/proposal/qr/tere-cazola.png",
    },
    conversation: [
      {
        from: "candidate",
        kind: "text",
        text: "Hola, vi su anuncio para Reclutador/a Masivo - Tere Cazola y me interesa saber más.",
      },
      {
        from: "qualent",
        kind: "text",
        text: "¡Hola! 👋 Soy Qualent, el asistente de reclutamiento. Con gusto te cuento sobre la vacante de Reclutador/a Masivo.",
      },
      {
        from: "qualent",
        kind: "text",
        text: "Es tiempo completo, de planta y presencial en Mérida. El horario es de lunes a viernes de 9:00 a 17:30 y sábados de 9:00 a 14:30.",
      },
      {
        from: "qualent",
        kind: "text",
        text: "Ofrecemos prestaciones de ley, seguro de vida, apoyo de comedor, vale de despensa, bono de $2,000 mensuales por cumplimiento de métricas, descuentos en producto, apoyo en útiles escolares y pastel de cumpleaños 🎂",
      },
      {
        from: "qualent",
        kind: "text",
        text: "Vas a reclutar personal operativo y administrativo para retail (auxiliares de tienda, repartidores, choferes y supervisores), desde la publicación de la vacante hasta la integración. ¿Cuánta experiencia tienes en reclutamiento?",
      },
      {
        from: "candidate",
        kind: "text",
        text: "2 años reclutando para una cadena de autoservicio",
      },
      {
        from: "qualent",
        kind: "text",
        text: "¡Bien! ¿Qué estudios tienes? Pedimos licenciatura titulada en Psicología, Administración, Recursos Humanos o afín.",
      },
      {
        from: "candidate",
        kind: "text",
        text: "Licenciatura en Psicología, con título",
      },
      {
        from: "qualent",
        kind: "text",
        text: "¿Has aplicado pruebas psicométricas y entrevistas por competencias? El puesto también requiere licencia de manejo vigente.",
      },
      {
        from: "candidate",
        kind: "text",
        text: "Sí, aplico psicométricas cada semana y mi licencia está vigente",
      },
      {
        from: "qualent",
        kind: "text",
        text: "Perfecto. Para avanzar, mándame foto de tu INE (frente y vuelta), tu CURP y tu licencia de manejo.",
      },
      { from: "candidate", kind: "file", icon: "id", text: "INE · frente y vuelta" },
      { from: "candidate", kind: "file", icon: "doc", text: "CURP.pdf" },
      { from: "candidate", kind: "file", icon: "id", text: "Licencia de manejo" },
      {
        from: "qualent",
        kind: "text",
        text: "Listo ✅ Validé tu INE, tu CURP y tu licencia: los datos coinciden y la licencia está vigente.",
      },
      {
        from: "qualent",
        kind: "text",
        text: "Tengo entrevistas en Mérida el jueves a las 10:00 o el viernes a las 12:00. ¿Cuál te queda mejor?",
      },
      {
        from: "candidate",
        kind: "text",
        text: "El jueves",
      },
      {
        from: "qualent",
        kind: "text",
        text: "Agendado: jueves a las 10:00 📅 Te mando la ubicación y un recordatorio un día antes.",
      },
    ],
  },
];

export function getProposal(slug: string): Proposal | undefined {
  return QUALENT_PROPOSALS.find((p) => p.slug === slug);
}

/** Built the same way the campaign tooling builds it; the ref must survive intact. */
export function buildProposalWhatsAppLink(p: Proposal): string {
  const text = `${p.whatsapp.message} [REF:${p.whatsapp.ref}]`;
  return `https://wa.me/${PROPOSAL_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
