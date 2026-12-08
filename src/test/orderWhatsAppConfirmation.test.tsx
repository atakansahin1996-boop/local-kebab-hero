import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import OrderForm from "@/components/OrderForm";
import { sendOrderCopies } from "@/lib/orderBackup";

const { sendOrderCopiesMock } = vi.hoisted(() => ({
  sendOrderCopiesMock: vi.fn(),
}));

vi.mock("@/lib/orderBackup", () => ({ sendOrderCopies: sendOrderCopiesMock }));
vi.mock("@/hooks/useProductAvailability", () => ({
  useProductAvailability: () => ({ data: [] }),
  isProductAvailable: () => true,
}));
vi.mock("@/hooks/useTemporaryRestrictions", () => ({
  useTemporaryRestrictions: () => ({
    closure: { closed: false, title: "", detail: "" },
    orderNotice: null,
    isHidden: () => false,
  }),
}));

const CART_STORAGE_KEY = "almas-comilonas-cart";
let openedTabs: Array<{ closed: boolean; opener: unknown; location: { href: string } }>;
let openSpy: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  vi.useFakeTimers({
    now: new Date("2026-12-08T12:31:00Z"),
    shouldAdvanceTime: true,
  });
  localStorage.clear();
  sendOrderCopiesMock.mockReset().mockResolvedValue(undefined);
  openedTabs = [];
  openSpy = vi.spyOn(window, "open").mockImplementation(() => {
    const tab = { closed: false, opener: null, location: { href: "" } };
    openedTabs.push(tab);
    return tab as unknown as Window;
  });
});

afterEach(() => {
  cleanup();
  openSpy.mockRestore();
  vi.useRealTimers();
});

async function submitTestOrder() {
  render(<OrderForm />);

  for (let index = 0; index < 3; index += 1) {
    fireEvent.click(screen.getAllByRole("button", { name: "Añadir" })[0]);
    if (index < 2) fireEvent.click(screen.getByRole("button", { name: "← Añadir más" }));
  }

  fireEvent.click(screen.getByRole("button", { name: "Continuar con el pedido" }));
  fireEvent.click(screen.getByRole("button", { name: "🏪 Recoger en local" }));
  fireEvent.change(screen.getByPlaceholderText("Tu nombre"), { target: { value: "Rosa" } });
  fireEvent.change(screen.getByPlaceholderText("Teléfono de contacto"), { target: { value: "600000000" } });
  fireEvent.click(screen.getByRole("button", { name: "Exacto" }));

  expect(screen.getByRole("note")).toHaveTextContent(
    "Se abrirá WhatsApp con tu pedido ya escrito. Tienes que pulsar ENVIAR en WhatsApp para que nos llegue.",
  );
  const submitButton = screen.getByRole("button", { name: "Enviar pedido por WhatsApp" });
  expect(submitButton).toBeEnabled();
  fireEvent.click(submitButton);
  await screen.findByRole("alertdialog");
}

describe("WhatsApp final-send confirmation", () => {
  it("warns before submitting and keeps the cart when WhatsApp opens", async () => {
    await submitTestOrder();

    expect(screen.getByText("⚠️ Último paso: pulsa ENVIAR en WhatsApp")).toBeInTheDocument();
    expect(screen.getByText(/Tu pedido todavía NO está hecho\./)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "697 878 655" })).toHaveAttribute("href", "tel:+34697878655");
    expect(JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? "[]")).toHaveLength(3);
    expect(sendOrderCopies).toHaveBeenCalledOnce();
    expect(openedTabs[0].location.href).toMatch(/^https:\/\/wa\.me\/34697878655\?text=/);
  });

  it("reopens exactly the same WhatsApp link without sending another email or database row", async () => {
    await submitTestOrder();
    const originalUrl = openedTabs[0].location.href;

    fireEvent.click(screen.getByRole("button", { name: "Abrir WhatsApp otra vez" }));

    expect(openSpy).toHaveBeenNthCalledWith(2, originalUrl, "_blank");
    expect(openedTabs).toHaveLength(2);
    expect(sendOrderCopies).toHaveBeenCalledOnce();
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? "[]")).toHaveLength(3);
  });

  it("closes the panel and clears the cart only after the customer confirms sending", async () => {
    await submitTestOrder();

    fireEvent.click(screen.getByRole("button", { name: "Ya lo he enviado ✅" }));

    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(screen.getByRole("button", { name: "🛒 Carrito" })).toBeInTheDocument();
    await waitFor(() => {
      expect(JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? "[]")).toHaveLength(0);
    });
    expect(sendOrderCopies).toHaveBeenCalledOnce();
  });
});
