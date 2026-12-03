// Only reuse a recently verified session within this page, never browser storage.
let cachedAdminState: boolean | null = null;
let checkedAt = 0;
const cacheDuration = 30_000;
let pendingAdminCheck: Promise<boolean> | null = null;

export function getCachedAdminState() {
  return Date.now() - checkedAt < cacheDuration ? cachedAdminState : null;
}

export function setCachedAdminState(value: boolean) {
  cachedAdminState = value;
  checkedAt = Date.now();
}

export async function checkAdminSession({ force = false }: { force?: boolean } = {}) {
  if (!force && getCachedAdminState() === true) return true;
  if (!force && pendingAdminCheck) return pendingAdminCheck;

  pendingAdminCheck = fetch("/api/admin/check", { credentials: "include", cache: "no-store" })
    .then((response) => response.json())
    .then((data) => {
      const isAdmin = data.isAdmin === true;
      setCachedAdminState(isAdmin);
      return isAdmin;
    })
    .catch(() => {
      setCachedAdminState(false);
      return false;
    })
    .finally(() => {
      pendingAdminCheck = null;
    });

  return pendingAdminCheck;
}

export function clearAdminSessionCache() {
  setCachedAdminState(false);
}
