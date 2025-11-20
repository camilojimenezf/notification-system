import { NotificationPayload } from '../interfaces/notification-payload.interface';
import { NotificationTemplate } from '../abstract/notification-template.abstract';

interface PaymentSuccessContext {
  amount: number;
  orderId: string;
  firstname: string;
}

export class PaymentSuccessNotification extends NotificationTemplate {
  readonly templateName = 'payment_success'; // This name should be user in DB (notification_template) to customize template
  readonly defaultTitle = 'Pago exitoso';
  readonly defaultMessage = '';

  buildVariables(ctx: PaymentSuccessContext) {
    return {
      firstname: ctx.firstname,
      orderId: ctx.orderId,
      amount: ctx.amount,
    };
  }

  buildPayload(context: PaymentSuccessContext): NotificationPayload {
    const amount = context?.amount ?? 0;
    return {
      title: 'Pago exitoso',
      body: `Tu pago por $${amount} ha sido procesado (orden ${context.orderId}).`,
    };
  }
}
