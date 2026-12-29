// GET /api/grupos → { cities }: los grupos publicados de Airtable, con fechas, horarios, precio y si están llenos.
// No devuelve ningún dato de alumnos. Necesita AIRTABLE_TOKEN en Netlify (solo lectura de la base "ECO Grupos").
// La respuesta se guarda una hora para no gastar las consultas mensuales de Airtable.
import { fetchCities } from "../../src/data/grupos.mjs";

const reply = (cities, status, cdn) =>
  new Response(JSON.stringify({ cities }), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=0, must-revalidate", "Netlify-CDN-Cache-Control": cdn },
  });

export default async () => {
  const token = process.env.AIRTABLE_TOKEN;
  if (!token) return reply(null, 503, "no-store");
  try {
    return reply(await fetchCities(token), 200, "public, durable, max-age=3600");
  } catch (error) {
    console.error(error);
    return reply(null, 503, "no-store");
  }
};

export const config = { path: "/api/grupos" };
