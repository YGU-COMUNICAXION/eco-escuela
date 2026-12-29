// Convierte la tabla Grupos de Airtable en lo que muestra el sitio. Lo usan el sitio al publicarse,
// la función /api/grupos y el navegador, para que fechas, horarios, precios y cupos salgan siempre de Airtable.
const TABLE = "https://api.airtable.com/v0/appjiICtJaj8B6Qld/tblBTOERmqXUbodRg";
const F = {
  name: "fldL2Y8WQes8UDmNZ", mode: "fld8mzI9KnvXodibh", city: "fldWsHMQbWENCIv71", start: "fldNW7pQ5YCUgKtDy", end: "fldsmt288UZsIHGK7",
  hours: "fldXaC8eV4iakSP48", price: "fldZsUrsZZ1eMXYwo", published: "fldP8pDAxtjKqEay0", closed: "fldDo3stUcvZ16PSw",
  free: "fldkutglb0UaKmzGo", used: "fldD1ojQm8tDjyAMT", pending: "fldhPeAIrRE0OZFOC",
};
const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const DAYS = ["Domingos", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábados"];
const DAY = 86400000;
const at = (iso) => new Date(`${iso}T12:00:00Z`);
const list = (items) => (items.length > 1 ? `${items.slice(0, -1).join(", ")} y ${items.at(-1)}` : String(items[0]));

export const mexicoToday = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

// "5:00 PM a 8:30 PM" → "17:00 a 20:30 h". Si viene escrito de otra forma, se deja como está.
export const formatHours = (text) => {
  const m = /^\s*(\d{1,2})(?::(\d{2}))?\s*([ap])\.?\s*m\.?\s*(?:a|-|–)\s*(\d{1,2})(?::(\d{2}))?\s*([ap])\.?\s*m\.?\s*$/i.exec(text ?? "");
  if (!m) return (text ?? "").trim();
  const h = (hour, min, half) => `${(Number(hour) % 12) + (half.toLowerCase() === "p" ? 12 : 0)}:${min ?? "00"}`;
  return `${h(m[1], m[2], m[3])} a ${h(m[4], m[5], m[6])} h`;
};

// Dos días: "2 y 3 de enero de 2027". Más: "4 al 6 de enero de 2027". En línea, una vez por semana: "14, 21 y 28 de enero de 2027".
export const formatDates = (start, end, online, name) => {
  const a = at(start), b = at(end), span = Math.round((b - a) / DAY);
  const month = (d) => MONTHS[d.getUTCMonth()], year = b.getUTCFullYear();
  if (online && span > 0) {
    if (span % 7) return (name.split("·")[1] ?? "").trim() || `${a.getUTCDate()} de ${month(a)} al ${b.getUTCDate()} de ${month(b)} de ${year}`;
    const days = Array.from({ length: span / 7 + 1 }, (_, i) => new Date(+a + i * 7 * DAY));
    const same = days.every((d) => d.getUTCMonth() === a.getUTCMonth());
    return same ? `${list(days.map((d) => d.getUTCDate()))} de ${month(a)} de ${year}` : `${list(days.map((d) => `${d.getUTCDate()} de ${month(d)}`))} de ${year}`;
  }
  if (!span) return `${a.getUTCDate()} de ${month(a)} de ${year}`;
  if (a.getUTCMonth() !== b.getUTCMonth()) return `${a.getUTCDate()} de ${month(a)} ${span === 1 ? "y" : "al"} ${b.getUTCDate()} de ${month(b)} de ${year}`;
  return `${a.getUTCDate()} ${span === 1 ? "y" : "al"} ${b.getUTCDate()} de ${month(a)} de ${year}`;
};

const slugify = (text) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Solo salen los grupos publicados que no han terminado. Uno cerrado sin inscritos no se armó, y no sale.
export const toCities = (records, today = mexicoToday()) => {
  const slugs = new Set(), cities = new Map();
  const sessions = [...records].sort((a, b) => a.createdTime.localeCompare(b.createdTime)).flatMap(({ id, fields: f }) => {
    const start = f[F.start], end = f[F.end] ?? start;
    if (!f[F.published] || !start || end < today) return [];
    if (f[F.closed] && !f[F.used] && !f[F.pending]) return [];
    const online = f[F.mode] === "Online", city = online ? "En línea" : (f[F.city] ?? "").trim();
    if (!city) return [];
    const d = at(start), time = formatHours(f[F.hours]), weekly = online && end > start && Math.round((at(end) - d) / DAY) % 7 === 0;
    let slug = `${online ? "online" : slugify(city)}-${d.getUTCDate()}-${MONTHS[d.getUTCMonth()]}`;
    if (slugs.has(slug)) slug += `-${slugify(time.split(" a ")[0] || id)}`;
    slugs.add(slug);
    return [{
      airtableId: id, slug, city, online, start, end, price: f[F.price] ?? null,
      dates: formatDates(start, end, online, f[F.name] ?? ""),
      hours: online ? `${weekly ? DAYS[d.getUTCDay()] + " · " : ""}${time} (hora de CDMX)` : time,
      full: f[F.closed] === true || (typeof f[F.free] === "number" && f[F.free] <= 0),
    }];
  }).sort((a, b) => a.start.localeCompare(b.start) || a.hours.localeCompare(b.hours, "es", { numeric: true }));
  for (const { city, online, ...session } of sessions) {
    if (!cities.has(city)) cities.set(city, { city, online, sessions: [] });
    cities.get(city).sessions.push(session);
  }
  // CDMX primero y en línea al final.
  const rank = (c) => (c.online ? 2 : c.city === "CDMX" ? 0 : 1);
  return [...cities.values()].sort((a, b) => rank(a) - rank(b));
};

export const fetchCities = async (token) => {
  const query = new URLSearchParams({ returnFieldsByFieldId: "true", pageSize: "100", "sort[0][field]": F.start, "sort[0][direction]": "desc" });
  for (const field of Object.values(F)) query.append("fields[]", field);
  const res = await fetch(`${TABLE}?${query}`, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`Airtable ${res.status}`);
  return toCities((await res.json()).records);
};

export const formatPrice = (price) => `$${price.toLocaleString("es-MX")}`;
// Precio de una ciudad; si sus grupos cuestan distinto, "Desde" el más bajo.
export const cityPrice = (sessions) => {
  const prices = [...new Set(sessions.map((s) => s.price).filter(Boolean))].sort((a, b) => a - b);
  return prices.length ? `${prices.length > 1 ? "Desde " : ""}${formatPrice(prices[0])}` : "";
};
export const lowestPrice = (cities, online) => {
  const prices = cities.filter((c) => Boolean(c.online) === online).flatMap((c) => c.sessions.map((s) => s.price)).filter(Boolean);
  return prices.length ? Math.min(...prices) : null;
};

export const airtableForm = "https://airtable.com/appjiICtJaj8B6Qld/shrimQUVS6XaUr7qb";
// Los botones "Inscribirme" abren la página de inscripción con el grupo ya elegido. airtableForm queda como formulario alterno.
export const enrollLink = (session) => `/inscripcion/?grupo=${session.slug}`;
export const whatsappLink = (text) => `https://wa.me/525530281898?text=${encodeURIComponent(text)}`;
const place = (city) => (city === "En línea" ? "en línea" : `en ${city}`);
export const courseWhatsapp = (city, dates, hours) =>
  whatsappLink(`Hola, me interesa el Curso Intensivo de Oratoria y Comunicación ${place(city)}, del ${dates}, de ${hours}. ¿Me pueden dar más información?`);
export const waitlistWhatsapp = (city, dates, hours) =>
  whatsappLink(`Hola, quiero unirme a la lista de espera del Curso Intensivo de Oratoria y Comunicación ${place(city)}, del ${dates}, de ${hours}.`);
