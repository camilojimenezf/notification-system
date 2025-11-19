import { ChannelType } from '../../notification/domain/enums/channel.enum';

export interface IChannelSeed {
  id: string;
  name: string;
  type: ChannelType;
  active: boolean;
}

export interface INotificationTemplateSeed {
  id: string;
  name: string;
  title: string;
  message: string;
  userId: string;
  active: boolean;
}

export interface INotificationTemplateChannelSeed {
  id: string;
  templateId: string;
  channelId: string;
  enabled: boolean;
}

export interface IUserContactInfoSeed {
  id: string;
  userId: string;
  email: string;
  firstname: string;
  lastname: string;
  phone?: string;
}

export interface IUserDeviceInfoSeed {
  id: string;
  userId: string;
  deviceId: string;
  pushToken: string;
  platform: 'ios' | 'android';
}

export const USER_IDS = {
  CAMILO: '4af0e87d-d165-4efc-90c3-d73d7046f55e',
  KANT: 'ab522912-847d-4a7f-8fa1-ec712418db11',
};

/* -------------------------------------------------------------------------- */
/*                                   SEEDS                                    */
/* -------------------------------------------------------------------------- */

/* ------------------------------- CHANNELS --------------------------------- */

export const SEED_CHANNELS: IChannelSeed[] = [
  {
    id: 'd1f84cd1-77b0-49df-9eac-b3c904e1bc10',
    name: 'Email',
    type: ChannelType.EMAIL,
    active: true,
  },
  {
    id: '5b46071a-1862-4a25-b40a-1613f6bf7289',
    name: 'Push APNS',
    type: ChannelType.PUSH_APNS,
    active: true,
  },
  {
    id: '7ac72e6d-5035-4e24-b44f-b02d3fdc7a72',
    name: 'Push FCM',
    type: ChannelType.PUSH_FCM,
    active: true,
  },
  {
    id: '4b69d79f-7ac6-4ae8-9fe4-42bb08d74c8c',
    name: 'SMS',
    type: ChannelType.SMS,
    active: false,
  },
];

/* ---------------------------- NOTIFICATION TEMPLATES ---------------------- */

export const SEED_NOTIFICATION_TEMPLATES: INotificationTemplateSeed[] = [
  {
    id: 'bd015091-76b4-44eb-bf17-9cc3214a9bb1',
    name: 'PaymentSuccessNotification',
    title: 'Your payment {{orderId}} was successful',
    message:
      'Hi {{firstname}}, we received your payment of ${{amount}}. Thank you!',
    userId: USER_IDS.CAMILO, // default template
    active: true,
  },
  {
    id: '1b54126f-98ac-4e90-bf95-62a64e12412a',
    name: 'WelcomeNotification',
    title: 'Welcome, {{firstname}}!',
    message: 'Your account was successfully created.',
    userId: USER_IDS.CAMILO,
    active: true,
  },
];

/* ----------------------- TEMPLATE <-> CHANNEL RELATIONS ------------------- */

export const SEED_NOTIFICATION_TEMPLATE_CHANNELS: INotificationTemplateChannelSeed[] =
  [
    // PaymentSuccessNotification → Email + FCM + APNS
    {
      id: 'f3fcd186-e5ea-41db-a6ff-bfb1bb044d3d',
      templateId: 'bd015091-76b4-44eb-bf17-9cc3214a9bb1',
      channelId: 'd1f84cd1-77b0-49df-9eac-b3c904e1bc10', // email
      enabled: true,
    },
    {
      id: '711afeab-f9a5-4a9e-a8fe-516153b2e0cc',
      templateId: 'bd015091-76b4-44eb-bf17-9cc3214a9bb1',
      channelId: '7ac72e6d-5035-4e24-b44f-b02d3fdc7a72', // fcm
      enabled: true,
    },
    {
      id: '67f3c607-5a7a-476c-96be-facb1f4cf4eb',
      templateId: 'bd015091-76b4-44eb-bf17-9cc3214a9bb1',
      channelId: '5b46071a-1862-4a25-b40a-1613f6bf7289', // apns
      enabled: true,
    },

    // WelcomeNotification → Email only
    {
      id: 'a57e2b43-d911-4f43-ba6c-63ed7aefdf29',
      templateId: '1b54126f-98ac-4e90-bf95-62a64e12412a',
      channelId: 'd1f84cd1-77b0-49df-9eac-b3c904e1bc10',
      enabled: true,
    },
  ];

/* ---------------------------- USER CONTACT INFO --------------------------- */

export const SEED_USER_CONTACT_INFO: IUserContactInfoSeed[] = [
  {
    id: '4af0e87d-d165-4efc-90c3-d73d7046f55e',
    userId: USER_IDS.CAMILO,
    email: 'camilob270@gmail.com',
    firstname: 'Camilo',
    lastname: 'Jiménez',
    phone: '+56911111111',
  },
];

/* ----------------------------- USER DEVICES ------------------------------- */

export const SEED_USER_DEVICE_INFO: IUserDeviceInfoSeed[] = [
  {
    id: '864ee53c-a3d4-4f20-b40b-0fdc7f9720f2',
    userId: USER_IDS.KANT,
    deviceId: 'device-ios-001',
    pushToken: 'apns-token-123',
    platform: 'ios',
  },
  {
    id: '72ce7998-67cb-47b8-ae60-ecf6d68c15ba',
    userId: USER_IDS.CAMILO,
    deviceId: 'device-android-222',
    pushToken: 'fcm-token-999',
    platform: 'android',
  },
];
