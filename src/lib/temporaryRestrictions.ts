export const getMadridDateString = (date = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(date);

const getMadridMinutes = (date: Date) => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Madrid",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "0";
  return Number(get("hour")) * 60 + Number(get("minute"));
};

export const getTemporaryOrderNotice = (date = new Date()): string | null =>
  getMadridDateString(date) === "2026-12-05"
    ? "Puede haber demoras debido a la niebla que hay, disculpen las molestias y gracias por la comprensión."
    : null;

export const isProductTemporarilyHidden = (productName: string, date = new Date()) => {
  const day = getMadridDateString(date);
  const hidden = (day >= "2026-11-10" && day < "2026-11-12") || day === "2026-11-18" || day === "2026-12-10";
  return hidden && productName.toLowerCase().includes("alitas");
};

const EXTRA_CLOSED_DATES = new Set([
  "2026-09-23",
  "2026-10-06",
  "2026-10-17",
  "2026-10-21",
  "2026-11-10",
  "2026-11-22",
  "2026-11-24",
  "2026-11-25",
  "2026-12-12",
  "2026-12-23",
]);

const NO_DELIVERY_DATES = new Set([
  "2026-12-24",
  "2026-12-25",
  "2026-12-31",
  "2027-01-01",
]);

export type TemporaryClosure = { closed: boolean; title: string; detail: string };

export const getTemporaryClosure = (date = new Date()): TemporaryClosure => {
  const day = getMadridDateString(date);
  if (day < "2026-08-25") {
    return {
      closed: true,
      title: "VOLVEMOS EL 25 DE AGOSTO",
      detail: "Estamos cerrados por vacaciones. No se pueden realizar pedidos hasta el 25 de agosto de 2026.",
    };
  }
  if (NO_DELIVERY_DATES.has(day)) {
    return {
      closed: true,
      title: "HOY NO HAY REPARTO",
      detail: "Hoy no hay servicio de reparto. No se pueden realizar pedidos online.",
    };
  }
  if (day === "2026-12-26" && getMadridMinutes(date) < 19 * 60 + 30) {
    return {
      closed: true,
      title: "PEDIDOS A PARTIR DE LAS 19:30",
      detail: "Hoy no habrá pedidos de mediodía. Volvemos a aceptar pedidos hoy a las 19:30.",
    };
  }
  if (EXTRA_CLOSED_DATES.has(day)) {
    return {
      closed: true,
      title: "HOY ESTAMOS CERRADOS",
      detail: "Hoy se nos ha agotado el género. No se pueden realizar pedidos; volvemos mañana en el horario habitual.",
    };
  }
  return { closed: false, title: "", detail: "" };
};