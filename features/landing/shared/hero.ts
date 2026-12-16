/**
 * Bingkai hero bersama untuk semua halaman landing.
 * Ubah angka `min-h` di bawah bila ingin hero lebih tinggi / lebih pendek.
 */
export const HERO_FRAME =
  "relative flex items-center overflow-hidden rounded-[1.75rem] bg-navy text-white sm:rounded-[2.5rem] min-h-[34rem] sm:min-h-[40rem] lg:min-h-[44rem]";

/** Wadah isi hero: lebar, padding, dan posisi yang seragam. */
export const HERO_INNER =
  "relative mx-auto w-full max-w-7xl px-4 pb-24 pt-32 sm:px-6 lg:pb-32 lg:pt-40";

/** Hero model "banner di atas, teks di bawah" (HP/tablet), latar penuh di desktop. */
export const HERO_FRAME_SPLIT = `${HERO_FRAME} flex-col lg:flex-row`;

export const HERO_MEDIA =
  "relative aspect-[4/3] w-full shrink-0 sm:aspect-[16/9] lg:absolute lg:inset-0 lg:aspect-auto";

/** Penahan agar logo dan menu Navbar tetap terbaca di atas gambar */
export const HERO_NAV_SHADE =
  "pointer-events-none absolute inset-x-0 top-0 h-28 bg-linear-to-b from-navy/70 to-transparent lg:h-32";

export const HERO_BODY =
  "relative mx-auto w-full max-w-7xl px-4 pb-10 pt-4 sm:px-6 sm:pb-12 lg:pb-32 lg:pt-40";