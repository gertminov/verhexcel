/** Reads the server message from a $fetch error, falling back to the JS message. */
export function extractErrorMessage(e: unknown, fallback = "Fehlgeschlagen") {
  const err = e as { data?: { message?: string }; message?: string };
  return err.data?.message ?? err.message ?? fallback;
}
