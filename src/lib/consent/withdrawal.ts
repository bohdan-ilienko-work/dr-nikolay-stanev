type WithdrawalAdapter = {
  readonly loaded: boolean;
  revoke(reload: boolean): void;
};

/** Journal availability must never delay withdrawal of an already loaded SDK. */
export function withdrawLoadedAnalytics({
  adapter,
  persistRefusal,
  logDecision,
  reloadDocument,
}: {
  adapter: WithdrawalAdapter;
  persistRefusal: () => boolean;
  logDecision: () => Promise<unknown>;
  reloadDocument: () => void;
}): boolean {
  adapter.revoke(false);
  // Reload only after verifying the refusal cookie, so the next document cannot
  // restore an earlier permission when browser cookie writes have failed.
  if (!persistRefusal()) return false;
  try {
    void logDecision().catch(() => {
      /* Withdrawal is independent of the journal. */
    });
  } catch {
    /* A synchronous journal failure also cannot prevent withdrawal. */
  }
  if (adapter.loaded) reloadDocument();
  return true;
}
