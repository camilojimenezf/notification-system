import { Injectable } from '@nestjs/common';

@Injectable()
export class TestChannelProvider {
  constructor() {}

  async send(address: string, subject: string, body: string): Promise<string> {
    console.log('🧪 TestChannelProvider: sending...', {
      address,
      subject,
      body,
    });

    await new Promise((resolve) => {
      resolve(true);
    });

    // return a fake provider message id
    return `test-msg-${Date.now()}`;
  }
}
