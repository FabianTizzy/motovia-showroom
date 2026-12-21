export const SITE = {
  wa: "08xxxxxxxxxx",
  email: "info@motovia.id",
  jam: "Senin–Sabtu, 08.00–17.00 WIB",
  libur: "Minggu dan hari libur nasional",
};

// 08xx... menjadi https://wa.me/628xx...
export const waLink = (n) => {
  const d = n.replace(/\D/g, "");
  return "https://wa.me/" + (d.startsWith("0") ? "62" + d.slice(1) : d);
};