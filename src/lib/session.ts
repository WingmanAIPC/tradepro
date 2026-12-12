"use client";

/**
 * Sign out of the shared-password session. A full page load (rather than a
 * client-side navigation) clears every cached route and in-memory state.
 */
export async function lockApp() {
  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } finally {
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- intentional hard reload after sign-out
    window.location.assign("/login");
  }
}
