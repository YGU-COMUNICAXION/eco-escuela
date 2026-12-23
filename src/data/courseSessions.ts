export const courseOffer = {
  price: 5900,
  onlinePrice: 4900,
  onlinePriceUsd: 290,
  deposit: 3000,
  maxPeople: 8,
};

export const courseCities = [
  { city: "CDMX", sessions: [
    { start: "2027-01-02", end: "2027-01-03", dates: "2 y 3 de enero de 2027", hours: "10:30 a 18:00 h" },
    { start: "2027-01-04", end: "2027-01-06", dates: "4 al 6 de enero de 2027", hours: "9:00 a 13:00 h" },
    { start: "2027-01-04", end: "2027-01-06", dates: "4 al 6 de enero de 2027", hours: "18:00 a 21:30 h" },
    { start: "2027-01-09", end: "2027-01-10", dates: "9 y 10 de enero de 2027", hours: "10:30 a 18:00 h" },
    { start: "2027-01-16", end: "2027-01-17", dates: "16 y 17 de enero de 2027", hours: "10:30 a 18:00 h" },
  ] },
  { city: "Guadalajara", sessions: [
    { start: "2026-12-19", end: "2026-12-20", dates: "19 y 20 de diciembre de 2026", hours: "10:30 a 18:00 h" },
  ] },
  { city: "En línea", online: true, sessions: [
    { start: "2027-01-14", end: "2027-01-28", dates: "14, 21 y 28 de enero de 2027", hours: "Jueves · 17:00 a 20:30 h (hora de CDMX)" },
  ] },
];

export const courseWhatsapp = (city: string, dates: string, hours: string) =>
  `https://wa.me/525530281898?text=${encodeURIComponent(`Hola, me interesa el Curso Intensivo de Oratoria y Comunicación ${city === "En línea" ? "en línea" : `en ${city}`}, del ${dates}, de ${hours}. ¿Tienen disponibilidad?`)}`;

export const whatsappLink = (text: string) => `https://wa.me/525530281898?text=${encodeURIComponent(text)}`;

export const formatPrice = (price: number) => `$${price.toLocaleString("es-MX")}`;
