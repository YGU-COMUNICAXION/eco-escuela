// Pone al día los grupos con lo que dice Airtable (/api/grupos), sin volver a publicar el sitio.
// Cada [data-grupos] trae una <template> con el diseño. Si la consulta falla, se queda lo que ya estaba en la página.
import { cityPrice, courseWhatsapp, enrollLink, formatPrice, lowestPrice, mexicoToday, waitlistWhatsapp } from "../data/grupos.mjs";
import type { City, Session } from "../data/courseSessions";

const part = (root: Element, name: string) => root.querySelector<HTMLElement>(`[data-g="${name}"]`);
const text = (root: Element, name: string, value: string) => { const el = part(root, name); if (el) el.textContent = value; };
const link = (root: Element, name: string, href: string, label: string) => {
  const a = part(root, name) as HTMLAnchorElement | null;
  if (a) { a.href = href; a.setAttribute("aria-label", label); }
};

const fillSession = (item: HTMLElement, city: string, s: Session) => {
  const detail = `${city}, ${s.dates}, ${s.hours}`;
  item.dataset.sessionEnd = s.end;
  text(item, "fechas", s.dates);
  text(item, "fechas-cortas", s.dates.replace(/ de 20\d\d$/, ""));
  text(item, "horas", s.hours);
  text(item, "tipo", [0, 6].includes(new Date(`${s.start}T12:00:00Z`).getUTCDay()) ? "Fin de semana" : "Entre semana");
  item.querySelector("time")?.setAttribute("datetime", s.start);
  const group = item.querySelector<HTMLElement>("[data-group]");
  if (group) {
    group.dataset.group = s.airtableId;
    group.classList.toggle("is-full", Boolean(s.full));
    group.querySelector<HTMLElement>("[data-enroll-start]")!.dataset.enrollStart = s.start;
    link(group, "inscribir", enrollLink(s), `Inscribirme: ${detail}`);
    link(group, "info", courseWhatsapp(city, s.dates, s.hours), `Pedir más información por WhatsApp: ${detail}`);
    link(group, "espera", waitlistWhatsapp(city, s.dates, s.hours), `Unirme a la lista de espera por WhatsApp: ${detail}`);
  }
  const option = part(item, "opcion") as HTMLInputElement | null;
  if (option) {
    item.dataset.start = s.start;
    option.value = s.airtableId;
    option.dataset.slug = s.slug;
    option.dataset.nombre = detail;
    option.disabled = Boolean(s.full);
    part(item, "lleno")!.hidden = !s.full;
  }
  return item;
};

const render = (box: HTMLElement, cities: City[]) => {
  const template = box.querySelector<HTMLTemplateElement>(":scope > template");
  const model = template?.content.firstElementChild as HTMLElement | null | undefined;
  if (!template || !model) return;
  const picked = box.querySelector<HTMLInputElement>('input[name="grupo"]:checked')?.value;
  let blocks: HTMLElement[];
  if (box.dataset.grupos) {
    const sessions = cities.find((c) => c.city === box.dataset.grupos)?.sessions ?? [];
    blocks = sessions.map((s) => fillSession(model.cloneNode(true) as HTMLElement, box.dataset.grupos!, s));
  } else {
    blocks = cities.map(({ city, online, sessions }) => {
      const block = model.cloneNode(true) as HTMLElement;
      const list = block.querySelector("[data-lista]")!, item = list.firstElementChild as HTMLElement;
      list.replaceChildren(...sessions.map((s) => fillSession(item.cloneNode(true) as HTMLElement, city, s)));
      text(block, "ciudad", city);
      text(block, "precio", cityPrice(sessions));
      const notes = { "nota-online": online, "nota-presencial": !online };
      for (const [name, on] of Object.entries(notes)) { const el = part(block, name); if (el) el.hidden = !on; }
      return block;
    });
  }
  box.replaceChildren(...blocks, template);
  if (picked) box.querySelectorAll<HTMLInputElement>('input[name="grupo"]').forEach((r) => { if (r.value === picked && !r.disabled) r.checked = true; });
};

// Quita los grupos que ya terminaron (hora de CDMX). Al que ya empezó le deja solo el botón de información.
const hidePast = () => {
  const today = mexicoToday();
  document.querySelectorAll<HTMLElement>("[data-session-end]").forEach((el) => { if ((el.dataset.sessionEnd ?? "") < today) el.remove(); });
  document.querySelectorAll<HTMLElement>("[data-enroll-start]").forEach((el) => {
    if ((el.dataset.enrollStart ?? "") > today) return;
    el.closest("[data-group]")?.classList.remove("is-full");
    el.remove();
  });
  document.querySelectorAll<HTMLElement>("[data-opcion]").forEach((el) => { if ((el.dataset.start ?? "") <= today) el.remove(); });
  document.querySelectorAll<HTMLElement>("[data-session-city]").forEach((el) => { if (!el.querySelector("[data-session-end]")) el.remove(); });
  // En la página de una ciudad: aviso cuando no quedan fechas.
  document.querySelectorAll<HTMLElement>("[data-vacio]").forEach((el) => { el.hidden = Boolean(document.querySelector(`[data-grupos="${el.dataset.vacio}"] [data-session-end]`)); });
};

const update = async () => {
  hidePast();
  if (!document.querySelector("[data-grupos], [data-precio]")) return;
  try {
    const res = await fetch("/api/grupos");
    const { cities } = (await res.json()) as { cities: City[] | null };
    if (!res.ok || !Array.isArray(cities)) return;
    document.querySelectorAll<HTMLElement>("[data-grupos]").forEach((box) => render(box, cities));
    hidePast();
    document.querySelectorAll<HTMLElement>("[data-precio]").forEach((el) => {
      const price = lowestPrice(cities, el.dataset.precio === "online");
      if (price) el.textContent = formatPrice(price);
    });
    document.dispatchEvent(new CustomEvent("eco:grupos"));
  } catch {}
};

document.addEventListener("astro:page-load", update);
