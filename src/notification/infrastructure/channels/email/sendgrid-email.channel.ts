import { Injectable, Logger } from '@nestjs/common';
import * as sgMail from '@sendgrid/mail';

export interface SendGridConfig {
  apiKey: string;
  from: string;
}

@Injectable()
export class SendGridEmailProvider {
  private readonly logger = new Logger(SendGridEmailProvider.name);

  constructor(private readonly config: SendGridConfig) {
    if (!config.apiKey) {
      throw new Error('Missing SendGrid API key');
    }
    if (!config.from) {
      throw new Error('Missing SendGrid "from" address');
    }

    sgMail.setApiKey(config.apiKey);
  }

  async send(email: string, subject: string, body: string): Promise<void> {
    const msg = {
      to: email,
      from: this.config.from,
      subject,
      text: body,
      html: this.convertTextToHtml(body),
    };

    try {
      await sgMail.send(msg);
      this.logger.log(`Email sent via SendGrid to ${email}`);
    } catch (error) {
      this.logger.error(
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        `SendGrid failed to send email to ${email}: ${error?.message}`,
      );
      throw error;
    }
  }

  private convertTextToHtml(text: string): string {
    // Replace newlines with <br>
    return text.replace(/\n/g, '<br>');
  }
}
