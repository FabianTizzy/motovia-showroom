// Data tiruan dengan format sama seperti kontrak API. Dipakai selama backend belum siap.
const wait = (v, ms = 250) => new Promise((r) => setTimeout(() => r(v), ms));
const session = () => { try { return JSON.parse(localStorage.getItem("motovia-session")); } catch { return null; } };
const M = 1e6;
const rupiah = (n) => new Intl.NumberFormat("id-ID").format(n);

const USERS = {
  admin: { password: "admin123", user: { id_user: "U001", nama: "Heri", role: "admin" } },
  andi: { password: "kasir123", user: { id_user: "U011", nama: "Andi", role: "kasir", id_karyawan: 1001 } },
  budiono: { password: "pengguna123", user: { id_user: "U016", nama: "Budiono", role: "pengguna", email_pembeli: "budiono@mail.com" } },
};

const SALES = {
  "7d": { labels: ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"], sekarang: [42, 55, 48, 71, 63, 92, 80], sebelumnya: [38, 44, 52, 49, 58, 61, 70] },
  "30d": { labels: ["1", "5", "10", "15", "20", "25", "30"], sekarang: [210, 260, 240, 310, 290, 350, 380], sebelumnya: [190, 230, 250, 260, 280, 300, 310] },
  "12m": { labels: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"], sekarang: [820, 760, 910, 880, 990, 940, 1020, 1100, 1040, 1180, 1120, 1290], sebelumnya: [700, 690, 780, 810, 850, 880, 900, 940, 960, 1000, 1030, 1080] },
};

// ---------- Data pemesanan ----------
const KASIR = {
  1001: { nama_kasir: "Andi", cabang_showroom: "Surabaya Barat" },
  1002: { nama_kasir: "Sari", cabang_showroom: "Sidoarjo Kota" },
  1003: { nama_kasir: "Rudi", cabang_showroom: "Surabaya Utara" },
  1004: { nama_kasir: "Dewi", cabang_showroom: "Gresik Kota" },
  1005: { nama_kasir: "Bayu", cabang_showroom: "Surabaya Timur" },
};
const MOTOR = { "Supra X": ["Honda", 11 * M], Vario: ["Honda", 30 * M], Nmax: ["Yamaha", 40 * M], Mio: ["Yamaha", 15 * M], ZX25: ["Kawasaki", 110 * M] };
const item = (model, jumlah = 1) => ({ merek: MOTOR[model][0], model, jumlah, harga_satuan: MOTOR[model][1] });
const pay = (id, tgl, nominal, metode) => ({ id_pembayaran: id, tanggal_pembayaran: tgl, nominal_pembayaran: nominal, metode_pembayaran: metode });
const order = (id, tgl, nama, kasir, jenis, items, pembayaran) =>
  ({ id_pemesanan: id, tanggal_pemesanan: tgl, nama_pembeli: nama, email_pembeli: `${nama.toLowerCase()}@mail.com`, id_karyawan: kasir, jenis_pembayaran: jenis, items, pembayaran });

const CABANG_ALAMAT = {
  "Surabaya Barat": "Jl. Mayjend Sungkono 45, Surabaya",
  "Gresik Kota": "Jl. Veteran 12, Gresik",
  "Sidoarjo Kota": "Jl. Pahlawan 30, Sidoarjo",
  "Surabaya Timur": "Jl. Raya Kenjeran 88, Surabaya",
  "Surabaya Utara": "Jl. Tambak Osowilangun 5, Surabaya",
};
const SUPPLIERS = [
  { id_supplier: "SUP001", nama_supplier: "PT Astra Motor Jatim", merek: "Honda", alamat_supplier: "Jl. Raya Darmo 10, Surabaya", no_telepon: "031555123" },
  { id_supplier: "SUP002", nama_supplier: "PT Yamaha Indonesia Motor", merek: "Yamaha", alamat_supplier: "Jl. Ahmad Yani 55, Surabaya", no_telepon: "031555456" },
  { id_supplier: "SUP003", nama_supplier: "PT Kawasaki Motor Indonesia", merek: "Kawasaki", alamat_supplier: "Jl. Rungkut Industri 8, Surabaya", no_telepon: "031555789" },
];
const staffOnly = () => { if (!["admin", "kasir"].includes(session()?.user.role)) throw new Error("Tidak punya izin untuk mengubah data ini"); };
const byId = (id) => Object.entries(USERS).find(([, x]) => x.user.id_user === id);


const BUYERS = [
  ["Budiono", "Surabaya"], ["Siregar", "Sidoarjo"], ["Titut", "Gresik"], ["Reza", "Waru"], ["Aceng", "Surabaya"],
  ["Evan", "Sidoarjo"], ["Ringgo", "Gresik"], ["Azis", "Surabaya"], ["Fabian", "Waru"], ["Mutia", "Gresik"],
].map(([nama, alamat]) => ({ email_pembeli: `${nama.toLowerCase()}@mail.com`, nama_pembeli: nama, alamat_pembeli: alamat }));

const DB = [
  order(101, "2026-11-03", "Budiono", 1001, "DP", [item("Supra X")], [pay("PB001", "2026-11-03", 5 * M, "Tunai"), pay("PB002", "2026-11-10", 3 * M, "Transfer"), pay("PB003", "2026-11-17", 3 * M, "Transfer")]),
  order(102, "2026-11-05", "Siregar", 1002, "LUNAS", [item("Vario")], [pay("PB004", "2026-11-05", 30 * M, "Transfer")]),
  order(103, "2026-11-08", "Titut", 1003, "DP", [item("Nmax")], [pay("PB005", "2026-11-08", 10 * M, "Tunai"), pay("PB006", "2026-11-15", 30 * M, "Transfer")]),
  order(104, "2026-11-12", "Reza", 1004, "LUNAS", [item("ZX25")], [pay("PB007", "2026-11-12", 110 * M, "Transfer")]),
  order(105, "2026-11-15", "Aceng", 1005, "DP", [item("Mio")], [pay("PB008", "2026-11-15", 7.5 * M, "Tunai"), pay("PB009", "2026-11-22", 7.5 * M, "Tunai")]),
  order(106, "2026-11-20", "Evan", 1001, "DP", [item("Vario")], [pay("PB010", "2026-11-20", 15 * M, "Transfer")]),
  order(107, "2026-11-25", "Ringgo", 1002, "DP", [item("Supra X")], []),
  order(108, "2026-12-02", "Azis", 1003, "DP", [item("ZX25")], [pay("PB011", "2026-12-02", 60 * M, "Transfer"), pay("PB012", "2026-12-09", 25 * M, "Transfer")]),
  order(109, "2026-12-08", "Fabian", 1004, "DP", [item("Nmax")], [pay("PB013", "2026-12-08", 35 * M, "Tunai"), pay("PB014", "2026-12-12", 5 * M, "Tunai")]),
  order(110, "2026-12-12", "Mutia", 1005, "DP", [item("Mio"), item("Supra X")], [pay("PB015", "2026-12-12", 8 * M, "Transfer")]),
];

const total = (o) => o.items.reduce((a, i) => a + i.jumlah * i.harga_satuan, 0);
const dibayar = (o) => o.pembayaran.reduce((a, p) => a + p.nominal_pembayaran, 0);
// Status dihitung dari nominal, tidak disimpan.
const statusOf = (o) => { const d = dibayar(o); return d === 0 ? "Belum Bayar" : d < total(o) ? "Cicilan" : "Lunas"; };
const toList = (o) => ({
  id_pemesanan: o.id_pemesanan, tanggal_pemesanan: o.tanggal_pemesanan,
  nama_pembeli: o.nama_pembeli, email_pembeli: o.email_pembeli,
  id_karyawan: o.id_karyawan, nama_kasir: KASIR[o.id_karyawan].nama_kasir, cabang_showroom: KASIR[o.id_karyawan].cabang_showroom,
  ringkasan_motor: `${o.items[0].merek} ${o.items[0].model}` + (o.items.length > 1 ? ` +${o.items.length - 1} lainnya` : ""),
  jenis_pembayaran: o.jenis_pembayaran, total: total(o), total_dibayar: dibayar(o), status: statusOf(o),
});
// Backend yang sebenarnya membatasi ini dari token. Di sini ditiru untuk demo.
const visible = () => {
  const u = session()?.user;
  if (u?.role === "kasir") return DB.filter((o) => o.id_karyawan === u.id_karyawan);
  if (u?.role === "pengguna") return DB.filter((o) => o.email_pembeli === u.email_pembeli);
  return DB;
};
const findOrder = (id) => { const o = visible().find((x) => x.id_pemesanan === id); if (!o) throw new Error("Pesanan tidak ditemukan"); return o; };

export default {
  async login(username, password) {
    const u = USERS[username.trim().toLowerCase()];
    if (!u || u.password !== password) throw new Error("Username atau password salah");
    return wait({ token: "mock-token", user: u.user });
  },

    async register(v) {
    const email = (v.email_pembeli || "").trim().toLowerCase();
    const username = (v.username || "").trim().toLowerCase();
    const nama = (v.nama_pembeli || "").trim();
    if (!nama || !email || !username) throw new Error("Nama, email, dan username wajib diisi");
    if ((v.password || "").length < 6) throw new Error("Password minimal 6 karakter");
    if (USERS[username]) throw new Error("Username sudah dipakai");
    if (BUYERS.some((b) => b.email_pembeli === email)) {
      throw new Error("Email sudah terdaftar. Jika pernah membeli di showroom, minta kasir membuatkan akunmu.");
    }
    BUYERS.push({ email_pembeli: email, nama_pembeli: nama, alamat_pembeli: (v.alamat_pembeli || "").trim() });
    const user = { id_user: `U${200 + Object.keys(USERS).length}`, nama, role: "pengguna", email_pembeli: email };
    USERS[username] = { password: v.password, user };
    return wait({ token: "mock-token", user });
  },

  async summary() {
    const isKasir = session()?.user.role === "kasir";
    return wait({
      pendapatan: isKasir ? null : { nilai: 1290 * M, delta_persen: 8.4 },
      unit_terjual: { nilai: 78, delta_persen: 5.1 },
      pesanan_diproses: { nilai: 14, delta_persen: -2.3 },
      pembeli_baru: { nilai: 9, delta_persen: 12.5 },
    });
  },
  async sales(period) {
    const d = SALES[period];
    return wait({ labels: d.labels, sekarang: d.sekarang.map((v) => v * M), sebelumnya: d.sebelumnya.map((v) => v * M) });
  },
  async salesByCabang() {
    return wait([
      { cabang_showroom: "Surabaya Barat", unit: 24, pendapatan: 410 * M },
      { cabang_showroom: "Sidoarjo Kota", unit: 18, pendapatan: 330 * M },
      { cabang_showroom: "Surabaya Utara", unit: 14, pendapatan: 290 * M },
      { cabang_showroom: "Gresik Kota", unit: 12, pendapatan: 150 * M },
      { cabang_showroom: "Surabaya Timur", unit: 10, pendapatan: 110 * M },
    ]);
  },
  async topProducts() {
    return wait([
      { merek: "Honda", model: "Vario", terjual: 24 },
      { merek: "Honda", model: "Supra X", terjual: 19 },
      { merek: "Yamaha", model: "Nmax", terjual: 15 },
      { merek: "Yamaha", model: "Mio", terjual: 11 },
    ]);
  },
  async recentOrders() {
    const rows = visible().map(toList).sort((a, b) => b.id_pemesanan - a.id_pemesanan).slice(0, 5);
    return wait(rows.map((o) => ({ id_pemesanan: o.id_pemesanan, pembeli: o.nama_pembeli, motor: o.ringkasan_motor, cabang: o.cabang_showroom, total: o.total, status: o.status })));
  },

  // ---------- Pemesanan dan pembayaran ----------
  async orders({ status, q } = {}) {
    const t = (q || "").trim().toLowerCase();
    const rows = visible().map(toList)
      .filter((o) => (!status || o.status === status) && (!t || `${o.nama_pembeli} ${o.ringkasan_motor} po-${o.id_pemesanan}`.toLowerCase().includes(t)))
      .sort((a, b) => b.id_pemesanan - a.id_pemesanan);
    return wait(rows);
  },
  async order(id) {
    const o = findOrder(id);
    return wait({ ...toList(o), items: o.items, pembayaran: [...o.pembayaran] });
  },
  async addPayment({ id_pemesanan, tanggal_pembayaran, nominal_pembayaran, metode_pembayaran }) {
    staffOnly();
    const o = findOrder(id_pemesanan);
    const sisa = total(o) - dibayar(o);
    if (!(nominal_pembayaran > 0)) throw new Error("Nominal harus lebih dari 0");
    if (sisa <= 0) throw new Error("Pesanan ini sudah lunas");
    if (nominal_pembayaran > sisa) throw new Error(`Nominal melebihi sisa tagihan (Rp${rupiah(sisa)})`);
    const n = DB.reduce((a, x) => a + x.pembayaran.length, 0) + 1;
    const p = pay(`PB${String(n).padStart(3, "0")}`, tanggal_pembayaran, nominal_pembayaran, metode_pembayaran);
    o.pembayaran.push(p);
    return wait({ ...p, id_pemesanan, status: statusOf(o) });
  },

    // ---------- Pesanan baru ----------
  async motors() {
    return wait(Object.entries(MOTOR).map(([model, [merek, harga_satuan]]) => ({ merek, model, harga_satuan })));
  },
  async buyers() {
    return wait([...BUYERS]);
  },
  async addBuyer(b) {
    const email = (b.email_pembeli || "").trim().toLowerCase();
    if (BUYERS.some((x) => x.email_pembeli === email)) throw new Error("Email sudah terdaftar");
    const nb = { email_pembeli: email, nama_pembeli: b.nama_pembeli.trim(), alamat_pembeli: (b.alamat_pembeli || "").trim() };
    BUYERS.push(nb);
    return wait(nb);
  },
  async cashiers() {
    return wait(Object.entries(KASIR).map(([id, k]) => ({ id_karyawan: Number(id), ...k })));
  },
  async createOrder({ email_pembeli, jenis_pembayaran, id_karyawan, items }) {
    staffOnly();
    const u = session()?.user;
    const kasir = u?.role === "kasir" ? u.id_karyawan : id_karyawan; // backend mengambil dari token untuk kasir
    const buyer = BUYERS.find((b) => b.email_pembeli === email_pembeli);
    if (!buyer) throw new Error("Pembeli tidak ditemukan");
    if (!KASIR[kasir]) throw new Error("Pilih kasir yang melayani");
    if (!items.length) throw new Error("Tambahkan minimal satu motor");
    const models = items.map((i) => i.model);
    if (new Set(models).size !== models.length) throw new Error("Motor yang sama tidak boleh dipilih dua kali");
    const rows = items.map((i) => {
      if (!MOTOR[i.model] || !(i.jumlah >= 1)) throw new Error("Data motor tidak valid");
      return item(i.model, i.jumlah); // harga disalin dari data motor
    });
    const id = Math.max(...DB.map((o) => o.id_pemesanan)) + 1;
    const o = order(id, new Date().toISOString().slice(0, 10), buyer.nama_pembeli, kasir, jenis_pembayaran, rows, []);
    o.email_pembeli = buyer.email_pembeli;
    DB.push(o);
    return wait({ id_pemesanan: id });
  },
    async deleteOrder(id) {
    if (session()?.user.role !== "admin") throw new Error("Hanya Admin yang boleh menghapus pesanan");
    const i = DB.findIndex((o) => o.id_pemesanan === id);
    if (i < 0) throw new Error("Pesanan tidak ditemukan");
    if (DB[i].pembayaran.length) throw new Error("Pesanan yang sudah ada pembayaran tidak bisa dihapus");
    DB.splice(i, 1);
    return wait(null);
  },
     async payments() {
    const rows = visible().flatMap((o) => {
      const l = toList(o);
      return o.pembayaran.map((p) => ({
        ...p, id_pemesanan: o.id_pemesanan, nama_pembeli: o.nama_pembeli,
        ringkasan_motor: l.ringkasan_motor, cabang_showroom: l.cabang_showroom,
      }));
    });
    return wait(rows.sort((a, b) => b.tanggal_pembayaran.localeCompare(a.tanggal_pembayaran)));
  },

    // ---------- Data motor ----------
  async branches() {
    return wait([...CABANG]);
  },
  async saveMotor(v, row) {
    adminOnly();
    const harga = Number(v.harga_satuan);
    if (!(harga > 0)) throw new Error("Harga harus lebih dari 0");
    if (row) { MOTOR[row.model][1] = harga; return wait(null); } // pesanan lama tetap memakai harga saat dipesan
    const merek = (v.merek || "").trim(), model = (v.model || "").trim();
    if (!merek || !model) throw new Error("Merek dan model wajib diisi");
    if (!SUPPLIERS.some((s) => s.merek === merek)) throw new Error("Merek ini belum terdaftar di Supplier");
    if (MOTOR[model]) throw new Error("Model ini sudah ada");
    MOTOR[model] = [merek, harga];
    return wait(null);
  },
  async deleteMotor(row) {
    adminOnly();
    if (DB.some((o) => o.items.some((i) => i.model === row.model))) throw new Error("Motor ini sudah dipakai di pemesanan, tidak bisa dihapus");
    delete MOTOR[row.model];
    return wait(null);
  },

  // ---------- Data kasir ----------
  async saveKasir(v, row) {
    adminOnly();
    const nama = (v.nama_kasir || "").trim();
    if (!nama) throw new Error("Nama kasir wajib diisi");
    if (!CABANG.includes(v.cabang_showroom)) throw new Error("Pilih cabang");
    if (row) { KASIR[row.id_karyawan] = { nama_kasir: nama, cabang_showroom: v.cabang_showroom }; return wait(null); }
    const username = (v.username || "").trim().toLowerCase();
    if (!username || !v.password) throw new Error("Username dan password wajib diisi");
    if (USERS[username]) throw new Error("Username sudah dipakai");
    const id = Math.max(...Object.keys(KASIR).map(Number)) + 1;
    KASIR[id] = { nama_kasir: nama, cabang_showroom: v.cabang_showroom };
    // Backend membuat akun login bersamaan dengan kasirnya (lihat kontrak API)
    USERS[username] = { password: v.password, user: { id_user: `U${100 + id}`, nama, role: "kasir", id_karyawan: id } };
    return wait(null);
  },
  async deleteKasir(row) {
    adminOnly();
    if (DB.some((o) => o.id_karyawan === row.id_karyawan)) throw new Error("Kasir ini punya pemesanan, tidak bisa dihapus");
    delete KASIR[row.id_karyawan];
    for (const [u, x] of Object.entries(USERS)) if (x.user.id_karyawan === row.id_karyawan) delete USERS[u];
    return wait(null);
  },
    // ---------- Pembeli ----------
  async savePembeli(v, row) {
    staffOnly();
    const nama = (v.nama_pembeli || "").trim();
    if (!nama) throw new Error("Nama pembeli wajib diisi");
    const alamat = (v.alamat_pembeli || "").trim();
    if (row) {
      const b = BUYERS.find((x) => x.email_pembeli === row.email_pembeli);
      b.nama_pembeli = nama; b.alamat_pembeli = alamat;
      DB.forEach((o) => { if (o.email_pembeli === b.email_pembeli) o.nama_pembeli = nama; });
      return wait(null);
    }
    const email = (v.email_pembeli || "").trim().toLowerCase();
    if (!email) throw new Error("Email wajib diisi");
    if (BUYERS.some((x) => x.email_pembeli === email)) throw new Error("Email sudah terdaftar");
    BUYERS.push({ email_pembeli: email, nama_pembeli: nama, alamat_pembeli: alamat });
    return wait(null);
  },
  async deletePembeli(row) {
    staffOnly();
    if (DB.some((o) => o.email_pembeli === row.email_pembeli)) throw new Error("Pembeli ini punya pemesanan, tidak bisa dihapus");
    BUYERS.splice(BUYERS.findIndex((x) => x.email_pembeli === row.email_pembeli), 1);
    return wait(null);
  },

  // ---------- Supplier ----------
  async suppliers() {
    return wait(SUPPLIERS.map((s) => ({ ...s })));
  },
  async saveSupplier(v, row) {
    adminOnly();
    const nama = (v.nama_supplier || "").trim();
    if (!nama) throw new Error("Nama supplier wajib diisi");
    const data = { nama_supplier: nama, alamat_supplier: (v.alamat_supplier || "").trim(), no_telepon: (v.no_telepon || "").trim() };
    if (row) { Object.assign(SUPPLIERS.find((s) => s.id_supplier === row.id_supplier), data); return wait(null); }
    const merek = (v.merek || "").trim();
    if (!merek) throw new Error("Merek wajib diisi");
    if (SUPPLIERS.some((s) => s.merek.toLowerCase() === merek.toLowerCase())) throw new Error("Merek ini sudah punya supplier");
    const n = Math.max(0, ...SUPPLIERS.map((s) => Number(s.id_supplier.slice(3)))) + 1;
    SUPPLIERS.push({ id_supplier: `SUP${String(n).padStart(3, "0")}`, merek, ...data });
    return wait(null);
  },
  async deleteSupplier(row) {
    adminOnly();
    if (Object.values(MOTOR).some(([merek]) => merek === row.merek)) throw new Error("Masih ada motor dengan merek ini, tidak bisa dihapus");
    SUPPLIERS.splice(SUPPLIERS.findIndex((s) => s.id_supplier === row.id_supplier), 1);
    return wait(null);
  },

  // ---------- Cabang ----------
  async cabangList() {
    return wait(Object.entries(CABANG_ALAMAT).map(([cabang_showroom, alamat_showroom]) => ({ cabang_showroom, alamat_showroom })));
  },
  async saveCabang(v, row) {
    adminOnly();
    const alamat = (v.alamat_showroom || "").trim();
    if (!alamat) throw new Error("Alamat wajib diisi");
    if (row) { CABANG_ALAMAT[row.cabang_showroom] = alamat; return wait(null); }
    const nama = (v.cabang_showroom || "").trim();
    if (!nama) throw new Error("Nama cabang wajib diisi");
    if (Object.hasOwn(CABANG_ALAMAT, nama)) throw new Error("Cabang ini sudah ada");
    CABANG_ALAMAT[nama] = alamat;
    return wait(null);
  },
  async deleteCabang(row) {
    adminOnly();
    if (Object.values(KASIR).some((k) => k.cabang_showroom === row.cabang_showroom)) throw new Error("Masih ada kasir di cabang ini, tidak bisa dihapus");
    delete CABANG_ALAMAT[row.cabang_showroom];
    return wait(null);
  },
    // ---------- Halaman publik (tanpa login) ----------
  async publicMotors() {
    return wait(Object.entries(MOTOR).map(([model, [merek, harga_satuan]]) => ({ merek, model, harga_satuan })));
  },
  async publicCabang() {
    return wait(Object.entries(CABANG_ALAMAT).map(([cabang_showroom, alamat_showroom]) => ({ cabang_showroom, alamat_showroom })));
  },

  // ---------- Akun ----------
  async accounts() {
    return wait(Object.entries(USERS).map(([username, { user }]) => ({
      id_user: user.id_user, username, nama: user.nama, role: user.role,
      tertaut: user.role === "pengguna" ? user.email_pembeli : user.role === "kasir" ? `Kasir #${user.id_karyawan}` : "Admin",
    })));
  },
  async accountBuyers() {
    const used = new Set(Object.values(USERS).map((x) => x.user.email_pembeli).filter(Boolean));
    return wait(BUYERS.filter((b) => !used.has(b.email_pembeli)).map((b) => b.email_pembeli));
  },
  async saveAkun(v, row) {
    adminOnly();
    if (row) {
      if ((v.password_baru || "").length < 6) throw new Error("Password minimal 6 karakter");
      byId(row.id_user)[1].password = v.password_baru;
      return wait(null);
    }
    const username = (v.username || "").trim().toLowerCase();
    if (!username) throw new Error("Username wajib diisi");
    if (USERS[username]) throw new Error("Username sudah dipakai");
    if ((v.password || "").length < 6) throw new Error("Password minimal 6 karakter");
    const b = BUYERS.find((x) => x.email_pembeli === v.email_pembeli);
    if (!b) throw new Error("Pilih pembeli");
    if (Object.values(USERS).some((x) => x.user.email_pembeli === b.email_pembeli)) throw new Error("Pembeli ini sudah punya akun");
    USERS[username] = {
      password: v.password,
      user: { id_user: `U${200 + Object.keys(USERS).length}`, nama: b.nama_pembeli, role: "pengguna", email_pembeli: b.email_pembeli },
    };
    return wait(null);
  },
  async deleteAkun(row) {
    adminOnly();
    const [username, target] = byId(row.id_user);
    if (target.user.id_user === session()?.user.id_user) throw new Error("Tidak bisa menghapus akunmu sendiri");
    if (target.user.role === "admin" && Object.values(USERS).filter((x) => x.user.role === "admin").length === 1) {
      throw new Error("Harus ada minimal satu Admin");
    }
    delete USERS[username];
    return wait(null);
  },

};