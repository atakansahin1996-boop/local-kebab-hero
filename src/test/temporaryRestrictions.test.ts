import { describe, expect, it } from "vitest";
import { getTemporaryClosure, getTemporaryOrderNotice, isProductTemporarilyHidden } from "@/lib/temporaryRestrictions";

describe("Holiday no-delivery closures (Europe/Madrid)", () => {
  it("closes December 24, 25 and 31, 2026 and January 1, 2027 for their full Madrid days", () => {
    for (const times of [
      ["2026-12-23T23:00:00Z", "2026-12-24T12:00:00Z", "2026-12-24T22:59:59Z"],
      ["2026-12-24T23:00:00Z", "2026-12-25T12:00:00Z", "2026-12-25T22:59:59Z"],
      ["2026-12-30T23:00:00Z", "2026-12-31T12:00:00Z", "2026-12-31T22:59:59Z"],
      ["2026-12-31T23:00:00Z", "2027-01-01T12:00:00Z", "2027-01-01T22:59:59Z"],
    ]) {
      for (const time of times) {
        const closure = getTemporaryClosure(new Date(time));
        expect(closure.closed).toBe(true);
        expect(closure.title).toBe("HOY NO HAY REPARTO");
        expect(closure.detail).toBe("Hoy no hay servicio de reparto. No se pueden realizar pedidos online.");
      }
    }
  });

  it("restores ordering on December 26 evening and January 2, leaving December 30 open", () => {
    expect(getTemporaryClosure(new Date("2026-12-26T18:30:00Z")).closed).toBe(false);
    expect(getTemporaryClosure(new Date("2026-12-30T12:00:00Z")).closed).toBe(false);
    expect(getTemporaryClosure(new Date("2027-01-01T23:00:00Z")).closed).toBe(false);
    expect(getTemporaryClosure(new Date("2027-01-02T12:00:00Z")).closed).toBe(false);
  });
});

describe("December 26 lunch closure (Europe/Madrid)", () => {
  it("blocks ordering until 19:30, then restores the normal dinner schedule", () => {
    for (const time of ["2026-12-25T23:00:00Z", "2026-12-26T12:00:00Z", "2026-12-26T18:29:59Z"]) {
      const closure = getTemporaryClosure(new Date(time));
      expect(closure.closed).toBe(true);
      expect(closure.title).toBe("PEDIDOS A PARTIR DE LAS 19:30");
      expect(closure.detail).toBe("Hoy no habrá pedidos de mediodía. Volvemos a aceptar pedidos hoy a las 19:30.");
    }
    expect(getTemporaryClosure(new Date("2026-12-26T18:30:00Z")).closed).toBe(false);
    expect(getTemporaryClosure(new Date("2026-12-26T22:00:00Z")).closed).toBe(false);
    expect(getTemporaryClosure(new Date("2026-12-27T12:00:00Z")).closed).toBe(false);
  });
});

describe("December temporary closure (Europe/Madrid)", () => {
  it("closes December 23 for lack of meat before the December 24 no-delivery closure", () => {
    expect(getTemporaryClosure(new Date("2026-12-22T22:59:59Z")).closed).toBe(false);
    for (const time of ["2026-12-22T23:00:00Z", "2026-12-23T21:14:00Z", "2026-12-23T22:59:59Z"]) {
      const closure = getTemporaryClosure(new Date(time));
      expect(closure.closed).toBe(true);
      expect(closure.title).toBe("HOY ESTAMOS CERRADOS");
      expect(closure.detail).toContain("se nos ha agotado el género");
    }
    expect(getTemporaryClosure(new Date("2026-12-23T23:00:00Z")).title).toBe("HOY NO HAY REPARTO");
    expect(getTemporaryClosure(new Date("2026-12-24T12:30:00Z")).title).toBe("HOY NO HAY REPARTO");
  });

  it("closes December 12 for lack of stock and restores the normal schedule December 13", () => {
    expect(getTemporaryClosure(new Date("2026-12-11T22:59:59Z")).closed).toBe(false);
    for (const time of ["2026-12-11T23:00:00Z", "2026-12-12T21:28:00Z", "2026-12-12T22:59:59Z"]) {
      const closure = getTemporaryClosure(new Date(time));
      expect(closure.closed).toBe(true);
      expect(closure.title).toBe("HOY ESTAMOS CERRADOS");
      expect(closure.detail).toContain("se nos ha agotado el género");
    }
    expect(getTemporaryClosure(new Date("2026-12-12T23:00:00Z")).closed).toBe(false);
    expect(getTemporaryClosure(new Date("2026-12-13T12:00:00Z")).closed).toBe(false);
  });
});

describe("Temporary fog notice (Europe/Madrid)", () => {
  it("is active only on December 5, 2026, ending at Madrid midnight", () => {
    expect(getTemporaryOrderNotice(new Date("2026-12-04T22:59:59Z"))).toBeNull();
    expect(getTemporaryOrderNotice(new Date("2026-12-04T23:00:00Z"))).not.toBeNull();
    expect(getTemporaryOrderNotice(new Date("2026-12-05T18:12:00Z"))).not.toBeNull();
    expect(getTemporaryOrderNotice(new Date("2026-12-05T22:59:59Z"))).not.toBeNull();
    expect(getTemporaryOrderNotice(new Date("2026-12-05T23:00:00Z"))).toBeNull();
  });
});

describe("December wing restrictions (Europe/Madrid)", () => {
  it("hides wings and the wing menu only on December 10, restoring them on December 11", () => {
    for (const product of ["Menú Alitas", "4 alitas", "7 alitas", "12 alitas", "5 alitas y patatas", "15 alitas y patatas"]) {
      expect(isProductTemporarilyHidden(product, new Date("2026-12-09T22:59:59Z"))).toBe(false);
      expect(isProductTemporarilyHidden(product, new Date("2026-12-09T23:00:00Z"))).toBe(true);
      expect(isProductTemporarilyHidden(product, new Date("2026-12-10T12:16:00Z"))).toBe(true);
      expect(isProductTemporarilyHidden(product, new Date("2026-12-10T22:59:59Z"))).toBe(true);
      expect(isProductTemporarilyHidden(product, new Date("2026-12-10T23:00:00Z"))).toBe(false);
    }
    expect(isProductTemporarilyHidden("Menú Kebab", new Date("2026-12-10T12:16:00Z"))).toBe(false);
  });
});

describe("November temporary restrictions (Europe/Madrid)", () => {
  it("hides every wing product on November 10 and 11, restoring them on November 12", () => {
    for (const product of ["Menú Alitas", "4 alitas", "7 alitas", "12 alitas", "5 alitas y patatas", "15 alitas y patatas"]) {
      expect(isProductTemporarilyHidden(product, new Date("2026-11-10T12:35:00Z"))).toBe(true);
      expect(isProductTemporarilyHidden(product, new Date("2026-11-11T22:59:59Z"))).toBe(true);
      expect(isProductTemporarilyHidden(product, new Date("2026-11-11T23:00:00Z"))).toBe(false);
    }
    expect(isProductTemporarilyHidden("Menú Kebab", new Date("2026-11-10T12:35:00Z"))).toBe(false);
  });

  it("closes November 10 in Madrid for lack of stock, throughout the entire day", () => {
    const closure = getTemporaryClosure(new Date("2026-11-10T13:00:00Z"));
    expect(closure.closed).toBe(true);
    expect(closure.title).toBe("HOY ESTAMOS CERRADOS");
    expect(closure.detail).toContain("se nos ha agotado el género");
    expect(getTemporaryClosure(new Date("2026-11-09T22:59:59Z")).closed).toBe(false);
  });

  it("opens November 11 in the normal schedule all day", () => {
    expect(getTemporaryClosure(new Date("2026-11-11T13:00:00Z")).closed).toBe(false);
    expect(getTemporaryClosure(new Date("2026-11-11T22:59:59Z")).closed).toBe(false);
    expect(getTemporaryClosure(new Date("2026-11-11T23:00:00Z")).closed).toBe(false);
  });

  it("closes November 22 in Madrid for lack of stock, throughout the entire day", () => {
    const closure = getTemporaryClosure(new Date("2026-11-22T13:00:00Z"));
    expect(closure.closed).toBe(true);
    expect(closure.title).toBe("HOY ESTAMOS CERRADOS");
    expect(closure.detail).toContain("se nos ha agotado el género");
    expect(getTemporaryClosure(new Date("2026-11-21T22:59:59Z")).closed).toBe(false);
  });

  it("closes November 24 in Madrid for lack of stock, throughout the entire day", () => {
    const closure = getTemporaryClosure(new Date("2026-11-24T13:00:00Z"));
    expect(closure.closed).toBe(true);
    expect(closure.title).toBe("HOY ESTAMOS CERRADOS");
    expect(closure.detail).toContain("se nos ha agotado el género");
    expect(getTemporaryClosure(new Date("2026-11-23T22:59:59Z")).closed).toBe(false);
  });

  it("closes November 25 in Madrid for lack of stock, throughout the entire day", () => {
    const closure = getTemporaryClosure(new Date("2026-11-25T13:00:00Z"));
    expect(closure.closed).toBe(true);
    expect(closure.title).toBe("HOY ESTAMOS CERRADOS");
    expect(closure.detail).toContain("se nos ha agotado el género");
    expect(getTemporaryClosure(new Date("2026-11-24T22:59:59Z")).closed).toBe(true);
    expect(getTemporaryClosure(new Date("2026-11-25T22:59:59Z")).closed).toBe(true);
    expect(getTemporaryClosure(new Date("2026-11-26T13:00:00Z")).closed).toBe(false);
  });

  it("hides wings only on November 18, restoring them on November 19", () => {
    expect(isProductTemporarilyHidden("7 alitas", new Date("2026-11-18T14:39:00Z"))).toBe(true);
    expect(isProductTemporarilyHidden("Menú Alitas", new Date("2026-11-18T22:59:59Z"))).toBe(true);
    expect(isProductTemporarilyHidden("7 alitas", new Date("2026-11-18T23:00:00Z"))).toBe(false);
    expect(isProductTemporarilyHidden("Menú Kebab", new Date("2026-11-18T14:39:00Z"))).toBe(false);
  });
});
