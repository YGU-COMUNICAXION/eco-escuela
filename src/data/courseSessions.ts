export const courseOffer = {
  price: 5900,
  onlinePrice: 4900,
  onlinePriceUsd: 290,
  deposit: 3000,
  maxPeople: 8,
};

export const courseCities = [
  { city: "CDMX", sessions: [
    { airtableId: "recdUlIUWyd7fcox9", start: "2027-01-02", end: "2027-01-03", dates: "2 y 3 de enero de 2027", hours: "10:30 a 18:00 h" },
    { airtableId: "recKLALh1MJoMt8Wh", start: "2027-01-04", end: "2027-01-06", dates: "4 al 6 de enero de 2027", hours: "9:00 a 13:00 h" },
    { airtableId: "recVvpdIkxYYmMKJ5", start: "2027-01-04", end: "2027-01-06", dates: "4 al 6 de enero de 2027", hours: "18:00 a 21:30 h" },
    { airtableId: "recyTQMmEljqy4KUi", start: "2027-01-09", end: "2027-01-10", dates: "9 y 10 de enero de 2027", hours: "10:30 a 18:00 h" },
    { airtableId: "recEgijcrLAPA7IdC", start: "2027-01-16", end: "2027-01-17", dates: "16 y 17 de enero de 2027", hours: "10:30 a 18:00 h" },
  ] },
  { city: "Guadalajara", sessions: [
    { airtableId: "recRwruqa1DixKqp2", start: "2026-12-19", end: "2026-12-20", dates: "19 y 20 de diciembre de 2026", hours: "10:30 a 18:00 h" },
  ] },
  { city: "En línea", online: true, sessions: [
    { airtableId: "recYSVKuVv0DDto5Y", start: "2027-01-14", end: "2027-01-28", dates: "14, 21 y 28 de enero de 2027", hours: "Jueves · 17:00 a 20:30 h (hora de CDMX)" },
  ] },
];

// Abre el formulario de inscripción de Airtable con el grupo ya elegido (airtableId = fila de la tabla Grupos).
// El formulario solo muestra grupos con lugares, publicados y que no han empezado.
export const enrollLink = (airtableId: string) =>
  `https://airtable.com/appjiICtJaj8B6Qld/shrimQUVS6XaUr7qb?prefill_Grupo=${airtableId}`;

export const courseWhatsapp = (city: string, dates: string, hours: string) =>
  `https://wa.me/525530281898?text=${encodeURIComponent(`Hola, me interesa el Curso Intensivo de Oratoria y Comunicación ${city === "En línea" ? "en línea" : `en ${city}`}, del ${dates}, de ${hours}. ¿Me pueden dar más información?`)}`;

export const waitlistWhatsapp = (city: string, dates: string, hours: string) =>
  `https://wa.me/525530281898?text=${encodeURIComponent(`Hola, quiero unirme a la lista de espera del Curso Intensivo de Oratoria y Comunicación ${city === "En línea" ? "en línea" : `en ${city}`}, del ${dates}, de ${hours}.`)}`;

export const whatsappLink = (text: string) => `https://wa.me/525530281898?text=${encodeURIComponent(text)}`;

export const formatPrice = (price: number) => `$${price.toLocaleString("es-MX")}`;
