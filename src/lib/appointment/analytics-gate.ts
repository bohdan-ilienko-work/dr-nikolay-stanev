type ModalAnalyticsAdapter = { readonly loaded: boolean; suspend(): void };

/** Block both application events and an already-loaded SDK while private fields are visible. */
export function pauseAppointmentAnalytics(
  adapter: ModalAnalyticsAdapter,
  measurementId?: string,
  target?: Record<string, unknown>,
): void {
  adapter.suspend();
  if (
    adapter.loaded &&
    measurementId &&
    /^G-[A-Z\d]{4,20}$/.test(measurementId) &&
    target
  )
    target[`ga-disable-${measurementId}`] = true;
}
