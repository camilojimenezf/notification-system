import { Injectable } from '@nestjs/common';
import { NotificationService } from '../notification/notification.service';
import { PaymentSuccessNotification } from '../notification/domain/templates/payment-success-notification.impl';

@Injectable()
export class PaymentService {
  constructor(private readonly notificationService: NotificationService) {}

  async testPaymentNotification() {
    const userId = '4af0e87d-d165-4efc-90c3-d73d7046f55e';

    await this.notificationService.sendNotification(
      new PaymentSuccessNotification(),
      userId,
      {
        orderId: 'ORDER-ABC-123',
        amount: 45000,
        firstname: 'Camilo',
      },
    );

    return 'Test payment notification sent';
  }
}
