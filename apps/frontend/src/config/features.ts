export const features = {
  notificationsApi: import.meta.env.VITE_NOTIFICATIONS_API !== "false",
  twoFactorApi: import.meta.env.VITE_2FA_API === "true",
  advancedSearch: import.meta.env.VITE_ADVANCED_SEARCH_API === "true",
  healthApi: import.meta.env.VITE_HEALTH_API === "true",
  groupsApi: import.meta.env.VITE_GROUPS_API === "true",
  availabilityApi: import.meta.env.VITE_AVAILABILITY_API === "true",
  transferApi: import.meta.env.VITE_TRANSFER_API === "true",
  gdprApi: import.meta.env.VITE_GDPR_API === "true",
  i18nPreview: import.meta.env.VITE_I18N_PREVIEW === "true",
  advancedChat: import.meta.env.VITE_ADVANCED_CHAT_API === "true",
} as const;
