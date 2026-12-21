const KEY = "topshirdiDeviceId";

// Brauzerni sanash uchun bir marta yaratiladigan tasodifiy ID (shaxsiy ma'lumot emas).
// Brauzer ma'lumotlari tozalansa, yangisi yaratiladi.
export function getDeviceId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    let id = window.localStorage.getItem(KEY);
    if (!id) {
      id = Array.from(window.crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");
      window.localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return null;
  }
}
