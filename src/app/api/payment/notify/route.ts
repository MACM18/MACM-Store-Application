import { NextRequest, NextResponse } from "next/server";
import { payHereService } from "@/modules/payments/services/PayHereService";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const notification = Object.fromEntries(formData.entries()) as any;

    const result = await payHereService.processPaymentNotification({
      payment_id: String(notification.payment_id || ""),
      payhere_amount: Number(notification.payhere_amount || 0),
      payhere_currency: String(notification.payhere_currency || "LKR"),
      status_code: Number(notification.status_code || 0),
      md5sig: String(notification.md5sig || ""),
      custom_1: notification.custom_1
        ? String(notification.custom_1)
        : undefined,
      custom_2: notification.custom_2
        ? String(notification.custom_2)
        : undefined,
      method: String(notification.method || ""),
      status_message: String(notification.status_message || ""),
      card_holder_name: notification.card_holder_name
        ? String(notification.card_holder_name)
        : undefined,
      card_no: notification.card_no ? String(notification.card_no) : undefined,
    });

    if (!result.success) {
      return NextResponse.json({ success: false }, { status: 400 });
    }

    // TODO: persist payment and update subscription status
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PayHere notify error:", error);
    return NextResponse.json(
      { success: false, error: "Server error" },
      { status: 500 }
    );
  }
}
