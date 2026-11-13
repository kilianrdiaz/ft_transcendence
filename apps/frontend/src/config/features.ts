/** Enable when the corresponding backend team has deployed and tested the endpoints. */
export const features = {
  notificationsApi: import.meta.env.VITE_NOTIFICATIONS_API === 'true',
  twoFactorApi: import.meta.env.VITE_2FA_API === 'true',
} as const
