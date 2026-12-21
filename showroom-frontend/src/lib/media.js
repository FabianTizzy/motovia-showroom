const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const motorImg = (merek, model) => `/motor/${slug(`${merek} ${model}`)}.webp`;
export const cabangImg = (nama) => `/cabang/${slug(nama)}.webp`;