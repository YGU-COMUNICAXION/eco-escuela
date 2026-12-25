// GET /api/cupos → { full: ["rec..."] }: grupos llenos o con inscripción cerrada en Airtable.
// Solo devuelve los identificadores de los grupos; ningún dato de alumnos.
// Necesita la variable AIRTABLE_TOKEN en Netlify (token de solo lectura de la base "ECO Grupos").
// La respuesta se guarda una hora para no gastar las consultas mensuales de Airtable.
const TABLE = "https://api.airtable.com/v0/appjiICtJaj8B6Qld/tblBTOERmqXUbodRg";
const START = "fldNW7pQ5YCUgKtDy"; // Fecha inicio
const FREE = "fldkutglb0UaKmzGo"; // ⚙️ Lugares disponibles
const CLOSED = "fldDo3stUcvZ16PSw"; // Inscripción cerrada

const reply = (full, seconds) =>
  new Response(JSON.stringify({ full }), {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=0, must-revalidate",
      "Netlify-CDN-Cache-Control": seconds ? `public, durable, max-age=${seconds}` : "no-store",
    },
  });

export default async () => {
  const token = process.env.AIRTABLE_TOKEN;
  if (!token) return reply([], 0);
  try {
    const query = new URLSearchParams({ returnFieldsByFieldId: "true", pageSize: "100", "sort[0][field]": START, "sort[0][direction]": "desc" });
    for (const field of [START, FREE, CLOSED]) query.append("fields[]", field);
    const res = await fetch(`${TABLE}?${query}`, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) throw new Error(`Airtable ${res.status}`);
    const { records } = await res.json();
    const full = records.filter(({ fields }) => fields[CLOSED] === true || (typeof fields[FREE] === "number" && fields[FREE] <= 0)).map((r) => r.id);
    return reply(full, 3600);
  } catch (error) {
    console.error(error);
    return reply([], 600);
  }
};

export const config = { path: "/api/cupos" };
