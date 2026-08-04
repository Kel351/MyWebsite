import { NextResponse } from 'next/server';
import crypto from 'crypto';

export async function POST(req: Request) {
  try {
    const body = await req.text();
    const signature = req.headers.get('x-paystack-signature');

    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) {
      return NextResponse.json({ error: 'Paystack secret key missing' }, { status: 500 });
    }

    // Verify signature
    const hash = crypto.createHmac('sha512', secret).update(body).digest('hex');
    if (hash !== signature) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    const event = JSON.parse(body);

    // Event: Successful charge
    if (event.event === 'charge.success') {
      const data = event.data;
      const metadata = data.metadata || {};

      const customerName = metadata.customer_name;
      const customerEmail = data.customer.email;
      const customerPhone = metadata.customer_phone;
      const carName = metadata.car_name;
      const amountPaid = data.amount / 100; // Paystack amounts are in pesewas (GH₵ 1 = 100 pesewas)
      const reference = data.reference;

      console.log(`Payment confirmed: GH₵ ${amountPaid} for ${carName} by ${customerName}`);

      // --- SEND NOTIFICATIONS HERE ---
      // 1. Send Email / SMS to Customer (Customer confirmation)
      // 2. Send Email / SMS to Car Owner / Client (New booking alert)
      // (e.g. Using Resend, Nodemailer, Hubtel SMS, or Arkesel SMS)
    }

    return NextResponse.json({ status: 'success' }, { status: 200 });
  } catch (error: any) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 });
  }
}