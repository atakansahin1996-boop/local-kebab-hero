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

  const submitButton = screen.getByRole("button", { name: "Enviar pedido por WhatsApp" });
  expect(submitButton).toBeEnabled();
  fireEvent.click(submitButton);
  await waitFor(() =>
    expect(openedTabs[0]?.location.href).toMatch(/^https:\/\/wa\.me\/34697878655\?text=/),
  );
}

describe("WhatsApp order submission", () => {
  it("opens WhatsApp with the written order and clears the cart without any confirmation panel", async () => {
    await submitTestOrder();

    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(screen.queryByText("⚠️ Último paso: pulsa ENVIAR en WhatsApp")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Abrir WhatsApp otra vez" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Ya lo he enviado ✅" })).not.toBeInTheDocument();
    expect(sendOrderCopies).toHaveBeenCalledOnce();
    await waitFor(() => {
      expect(JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? "[]")).toHaveLength(0);
    });
  });

  it("cannot send the same order twice because the cart is emptied on submit", async () => {
    await submitTestOrder();

    const submitButton = screen.getByRole("button", { name: "Enviar pedido por WhatsApp" });
    expect(submitButton).toBeDisabled();

    fireEvent.click(submitButton);

    expect(openedTabs).toHaveLength(1);
    expect(sendOrderCopies).toHaveBeenCalledOnce();
  });
});
