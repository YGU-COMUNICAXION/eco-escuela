import { fetchCities, lowestPrice } from "./grupos.mjs";
export { airtableForm, cityPrice, courseWhatsapp, enrollLink, formatPrice, waitlistWhatsapp, whatsappLink } from "./grupos.mjs";

export type Session = { airtableId: string; slug: string; start: string; end: string; dates: string; hours: string; price: number | null; full?: boolean };
export type City = { city: string; online?: boolean; sessions: Session[] };

// Los grupos se editan en Airtable, no aquí. Esta lista solo se usa si Airtable no responde al publicar el sitio.
const backup: City[] = [
  { city: "CDMX", sessions: [
    { airtableId: "recVvpdIkxYYmMKJ5", slug: "cdmx-4-enero", start: "2027-01-04", end: "2027-01-06", dates: "4 al 6 de enero de 2027", hours: "17:00 a 20:30 h", price: 5900 },
    { airtableId: "recyTQMmEljqy4KUi", slug: "cdmx-9-enero", start: "2027-01-09", end: "2027-01-10", dates: "9 y 10 de enero de 2027", hours: "10:30 a 18:00 h", price: 5900 },
    { airtableId: "recEgijcrLAPA7IdC", slug: "cdmx-16-enero", start: "2027-01-16", end: "2027-01-17", dates: "16 y 17 de enero de 2027", hours: "10:30 a 18:00 h", price: 5900 },
  ] },
  { city: "Guadalajara", sessions: [
    { airtableId: "recKRxEzQ7rGKSlpg", slug: "guadalajara-23-enero", start: "2027-01-23", end: "2027-01-24", dates: "23 y 24 de enero de 2027", hours: "10:30 a 18:00 h", price: 5900 },
  ] },
  { city: "En línea", online: true, sessions: [
    { airtableId: "recYSVKuVv0DDto5Y", slug: "online-14-enero", start: "2027-01-14", end: "2027-01-28", dates: "14, 21 y 28 de enero de 2027", hours: "Jueves · 17:00 a 20:30 h (hora de CDMX)", price: 4900 },
  ] },
];

const load = async (): Promise<City[]> => {
  const token = process.env.AIRTABLE_TOKEN;
  if (token) {
    try {
      return await fetchCities(token);
    } catch (error) {
      console.warn("[grupos] Airtable no respondió, se usa la lista de respaldo:", error);
    }
  }
  return backup;
};

export const courseCities = await load();

// El precio normal sale de los grupos de Airtable. El apartado y los dólares van aquí porque dependen de los links de Stripe.
export const courseOffer = {
  price: lowestPrice(courseCities, false) ?? 5900,
  onlinePrice: lowestPrice(courseCities, true) ?? 4900,
  onlinePriceUsd: 290,
  deposit: 3000,
  depositUsd: 185,
  maxPeople: 8,
};

// Links de pago del apartado en Stripe.
export const depositLinks = {
  mxn: "https://buy.stripe.com/9B6aEP0XKayL3qMbV51VK00",
  usd: "https://buy.stripe.com/8x200bfSEeP1aTe0cn1VK01",
};

// Grupo vacío: con él se dibuja la plantilla que el navegador llena con los datos al día de /api/grupos.
export const blankCity: City = { city: "", sessions: [{ airtableId: "", slug: "", start: "", end: "", dates: "", hours: "", price: null }] };
