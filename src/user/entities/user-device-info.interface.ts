export interface UserDeviceInfo {
  id: string;
  userId: string;
  deviceId: string;
  platform: 'ios' | 'android' | 'web';
  pushToken: string;
  status?: 'active' | 'inactive' | 'invalid_token';
}
