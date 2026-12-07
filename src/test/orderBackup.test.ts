import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { saveOrderBackup, sendOrderCopies } from "@/lib/orderBackup";

const { sendOrderCopyMock, fromMock, insertMock } = vi.hoisted(() => ({
  sendOrderCopyMock: vi.fn(),
  fromMock: vi.fn(),
  insertMock: vi.fn(),
}));

vi.mock("@/lib/orderEmail", () => ({ sendOrderCopy: sendOrderCopyMock }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: fromMock },
}));

const order = {
  name: "Cliente de prueba",
  phone: "600000000",
  address: "Recogida en local",
  message: "1x Menú Kebab (Mixto) + Queso x2 🥤 Agua — 10.90€\nSin: Cebolla\nTotal: 10.90€",
  total: "10.90€",
  payment: "Tarjeta en domicilio (datáfono)",
  notes: "Pedido de prueba",
};

beforeEach(() => {
  vi.clearAllMocks();
  fromMock.mockReturnValue({ insert: insertMock });
  insertMock.mockResolvedValue({ error: null });
  sendOrderCopyMock.mockResolvedValue(undefined);
});

afterEach(() => {
  vi.useRealTimers();
});

describe("private order backup", () => {
  it("inserts the same order fields sent to WhatsApp and the email", async () => {
    await saveOrderBackup(order, "recogida");
    expect(fromMock).toHaveBeenCalledWith("orders");
    expect(insertMock).toHaveBeenCalledWith({
      name: order.name,
      phone: order.phone,
      address: order.address,
      items: order.message,
      total: order.total,
      payment: order.payment,
      notes: order.notes,
      delivery_type: "recogida",
    });
  });

  it("starts the database insert and FormSubmit copy in parallel", async () => {
    let resolveEmail: () => void = () => {};
    let resolveInsert: (value: { error: null }) => void = () => {};
    sendOrderCopyMock.mockReturnValue(new Promise<void>((resolve) => { resolveEmail = resolve; }));
    insertMock.mockReturnValue(new Promise<{ error: null }>((resolve) => { resolveInsert = resolve; }));

    const pending = sendOrderCopies(order, "domicilio");
    expect(sendOrderCopyMock).toHaveBeenCalledOnce();
    expect(insertMock).toHaveBeenCalledOnce();

    resolveEmail();
    resolveInsert({ error: null });
    await expect(pending).resolves.toBeUndefined();
  });

  it("continues after exactly 3000ms even if both copies never settle", async () => {
    vi.useFakeTimers();
    sendOrderCopyMock.mockReturnValue(new Promise<void>(() => {}));
    insertMock.mockReturnValue(new Promise(() => {}));
    const continueToWhatsApp = vi.fn();
    const pending = sendOrderCopies(order, "domicilio").then(continueToWhatsApp);

    await vi.advanceTimersByTimeAsync(2999);
    expect(continueToWhatsApp).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    await pending;
    expect(continueToWhatsApp).toHaveBeenCalledOnce();
  });

  it("never surfaces email or database failures to the customer", async () => {
    sendOrderCopyMock.mockRejectedValue(new Error("FormSubmit unavailable"));
    insertMock.mockRejectedValue(new Error("Database unavailable"));
    await expect(sendOrderCopies(order, "domicilio")).resolves.toBeUndefined();
  });
});
