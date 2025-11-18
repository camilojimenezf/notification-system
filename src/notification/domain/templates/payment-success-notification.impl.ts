import { NotificationPayload } from '../interfaces/notification-payload.interface';
import { NotificationTemplate } from '../abstract/notification-template.abstract';

interface PaymentSuccessContext {
  amount: number;
  orderId: string;
}

export class PaymentSuccessNotification extends NotificationTemplate {
  readonly templateName = 'payment_success';

  buildPayload(context: PaymentSuccessContext): NotificationPayload {
    const amount = context?.amount ?? 0;
    return {
      title: 'Pago exitoso',
      body: `Tu pago por $${amount} ha sido procesado (orden ${context.orderId}).`,
    };
  }
}
