"use client";

// Ubah gambar jadi WebP di browser sebelum di-upload (lebih kecil & cepat dimuat).
// - Sisi terpanjang dibatasi `maxSize` px (foto HP 4000px+ diperkecil).
// - SVG & GIF (animasi) dibiarkan apa adanya.
// - Kalau browser tidak bisa membuat WebP (Safari lama), file asli yang dipakai.
export async function toWebp(file, { maxSize = 1920, quality = 0.82 } = {}) {
  if (!file?.type?.startsWith("image/") || /svg|gif/.test(file.type)) return file;

  try {
    const bitmap = await loadImage(file);
    const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);

    const canvas = downscale(bitmap, w, h);
    bitmap.close?.();

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", quality));
    if (!blob || blob.type !== "image/webp") return file;

    const name = file.name.replace(/\.[^.]+$/, "") + ".webp";
    return new File([blob], name, { type: "image/webp" });
  } catch {
    return file;
  }
}

// Perkecil bertahap (setengah demi setengah) dengan smoothing kualitas tinggi.
// Mengecilkan langsung 4000px → 1920px dalam satu langkah membuat garis halus "pecah"/bergerigi.
function downscale(source, w, h) {
  let cur = source;
  let cw = source.width;
  let ch = source.height;
  while (cw / 2 >= w && ch / 2 >= h) {
    cw = Math.round(cw / 2);
    ch = Math.round(ch / 2);
    cur = draw(cur, cw, ch);
  }
  return draw(cur, w, h);
}

function draw(src, w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(src, 0, 0, w, h);
  return c;
}

async function loadImage(file) {
  // createImageBitmap juga membaca orientasi foto HP (EXIF) dengan benar
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {}
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}
