export const features = {
  twoFactorApi: import.meta.env.VITE_2FA_API === "true",
  gdprApi: import.meta.env.VITE_GDPR_API === "true",
  i18nPreview: import.meta.env.VITE_I18N_PREVIEW === "true",
} as const;
