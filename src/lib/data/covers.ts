// Optimized local versions of current Cloudinary covers. Use a new upload
// immediately when the editor changes it. Keep the original gallery URLs.
const covers: Record<string, string> = {
  "02-landing-mobile-1795691669727.png.png": "/film/acadegrade-v2-phone.webp",
  "06-landing-phone-1795750023691.png.png": "/film/accompadi-phone.webp",
  "08-hero-phone-1795749781517.png.png": "/film/reelnix-player-phone.webp",
  "01-landing-desktop-1795691675181.png.png": "/studio/acadegrade-v2.webp",
  "13-telegram-and-dev-mode-1795690045707.png.png": "/studio/josh-assistant.webp",
  "01-landing-desktop-1-1795750024325.png.png": "/studio/accompadi.webp",
  "01-hero-desktop-1795749775987.png.png": "/studio/reelnix-player.webp",
};

export function previewUrl(url: string) {
  const local = covers[url.split("/").pop() ?? ""];
  return (
    local ??
    url.replace(/(res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?=v\d+\/)/, "$1f_auto,q_auto,w_1280,c_limit/")
  );
}

export function coverOrder(images: string[]) {
  const start = images.findIndex((url) => /\/(?:01-landing|01-hero)-desktop/.test(url));
  return start > 0 ? [images[start], ...images.slice(0, start), ...images.slice(start + 1)] : images;
}
