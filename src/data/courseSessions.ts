export const courseOffer = {
  price: 5900,
  onlinePrice: 4900,
  onlinePriceUsd: 290,
  deposit: 3000,
  depositUsd: 185,
  maxPeople: 8,
};

export const courseCities = [
  { city: "CDMX", sessions: [
    { airtableId: "recdUlIUWyd7fcox9", slug: "cdmx-2-enero", start: "2027-01-02", end: "2027-01-03", dates: "2 y 3 de enero de 2027", hours: "10:30 a 18:00 h" },
    { airtableId: "recVvpdIkxYYmMKJ5", slug: "cdmx-4-enero", start: "2027-01-04", end: "2027-01-06", dates: "4 al 6 de enero de 2027", hours: "17:00 a 20:30 h" },
    { airtableId: "recyTQMmEljqy4KUi", slug: "cdmx-9-enero", start: "2027-01-09", end: "2027-01-10", dates: "9 y 10 de enero de 2027", hours: "10:30 a 18:00 h" },
    { airtableId: "recEgijcrLAPA7IdC", slug: "cdmx-16-enero", start: "2027-01-16", end: "2027-01-17", dates: "16 y 17 de enero de 2027", hours: "10:30 a 18:00 h" },
  ] },
  { city: "Guadalajara", sessions: [
    { airtableId: "recKRxEzQ7rGKSlpg", slug: "guadalajara-23-enero", start: "2027-01-23", end: "2027-01-24", dates: "23 y 24 de enero de 2027", hours: "10:30 a 18:00 h" },
  ] },
  { city: "En línea", online: true, sessions: [
    { airtableId: "recYSVKuVv0DDto5Y", slug: "online-14-enero", start: "2027-01-14", end: "2027-01-28", dates: "14, 21 y 28 de enero de 2027", hours: "Jueves · 17:00 a 20:30 h (hora de CDMX)" },
  ] },
];

// Formulario de Airtable: es el que usan los botones "Inscribirme" y el respaldo de la página /inscripcion.
export const airtableForm = "https://airtable.com/appjiICtJaj8B6Qld/shrimQUVS6XaUr7qb";
export const enrollLink = (airtableId: string) => `${airtableForm}?prefill_Grupo=${airtableId}`;

// Links de pago del apartado en Stripe.
export const depositLinks = {
  mxn: "https://buy.stripe.com/9B6aEP0XKayL3qMbV51VK00",
  usd: "https://buy.stripe.com/8x200bfSEeP1aTe0cn1VK01",
};

export const courseWhatsapp = (city: string, dates: string, hours: string) =>
  `https://wa.me/525530281898?text=${encodeURIComponent(`Hola, me interesa el Curso Intensivo de Oratoria y Comunicación ${city === "En línea" ? "en línea" : `en ${city}`}, del ${dates}, de ${hours}. ¿Me pueden dar más información?`)}`;

export const waitlistWhatsapp = (city: string, dates: string, hours: string) =>
  `https://wa.me/525530281898?text=${encodeURIComponent(`Hola, quiero unirme a la lista de espera del Curso Intensivo de Oratoria y Comunicación ${city === "En línea" ? "en línea" : `en ${city}`}, del ${dates}, de ${hours}.`)}`;

export const whatsappLink = (text: string) => `https://wa.me/525530281898?text=${encodeURIComponent(text)}`;

export const formatPrice = (price: number) => `$${price.toLocaleString("es-MX")}`;
