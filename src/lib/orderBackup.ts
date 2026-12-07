import { supabase } from "@/integrations/supabase/client";
import { sendOrderCopy, type OrderEmailDetails } from "@/lib/orderEmail";

export async function saveOrderBackup(
  order: OrderEmailDetails,
  deliveryType: "domicilio" | "recogida",
): Promise<void> {
  try {
    await supabase.from("orders").insert({
      name: order.name,
      phone: order.phone,
      address: order.address,
      items: order.message,
      total: order.total,
      payment: order.payment,
      notes: order.notes,
      delivery_type: deliveryType,
    });
  } catch {
    // Backup failures must not prevent the customer's WhatsApp order.
  }
}

/** Run both copies together without delaying WhatsApp longer than three seconds. */
export async function sendOrderCopies(
  order: OrderEmailDetails,
  deliveryType: "domicilio" | "recogida",
): Promise<void> {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      Promise.allSettled([
        sendOrderCopy(order),
        saveOrderBackup(order, deliveryType),
      ]),
      new Promise<void>((resolve) => {
        timeout = setTimeout(resolve, 3000);
      }),
    ]);
  } finally {
    if (timeout !== undefined) clearTimeout(timeout);
  }
}
