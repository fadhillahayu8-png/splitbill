const WARNA = ["pink", "kuning", "mint", "biru", "ungu"];

const buat = (tag, kelas, teks) => {
  const e = document.createElement(tag);
  if (kelas) e.className = kelas;
  if (teks !== undefined) e.textContent = teks;
  return e;
};

function hitungBagian(t) {
  const belanja = {};
  t.anggota.forEach(a => { belanja[a] = 0; });
  let sub = 0;
  t.items.forEach(i => {
    sub += i.harga;
    i.pemesan.forEach(p => {
      belanja[p] = (belanja[p] || 0) + i.harga / i.pemesan.length;
    });
  });
  const total = sub + t.pajak + t.layanan;
  if (sub === 0) return { total, bagian: {} };

  let sisa = total;
  const bagian = {};
  t.anggota.forEach(a => {
    if (a === t.pembayar) return;
    const bayar = Math.floor(belanja[a] * total / sub + 0.000001);
    bagian[a] = bayar;
    sisa -= bayar;
  });
  bagian[t.pembayar] = sisa;
  return { total, bagian };
}

function kartuRiwayat(t, idx) {
  const { total, bagian } = hitungBagian(t);
  const tgl = t.tanggal
    ? new Date(t.tanggal).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
    : "";

  const kartu = buat("article", "kartu-riwayat warna-" + WARNA[idx % WARNA.length]);

  const atas = buat("div", "atas");
  atas.append(buat("h3", "", t.judul || "Tanpa judul"));
  if (tgl) atas.append(buat("span", "tgl", tgl));

  const rincian = buat("ul", "rincian");
  rincian.hidden = true;
  Object.entries(bagian).forEach(([nama, rp]) => {
    rincian.append(buat("li", "", nama === t.pembayar
      ? `${nama} (pembayar): ${rupiah(rp)}`
      : `${nama} transfer ${rupiah(rp)}`));
  });

  const aksi = buat("div", "aksi");
  const btnRinci = buat("button", "btn kecil putih", "Rincian");
  btnRinci.type = "button";
  btnRinci.addEventListener("click", () => {
    rincian.hidden = !rincian.hidden;
    btnRinci.textContent = rincian.hidden ? "Rincian" : "Tutup";
  });

  const btnHapus = buat("button", "btn kecil merah", "Hapus");
  btnHapus.type = "button";
  btnHapus.addEventListener("click", async () => {
    if (!confirm("Hapus riwayat ini?")) return;
    await fetch(`${API}/${t.id}`, { method: "DELETE" });
    muatRiwayat();
  });
  aksi.append(btnRinci, btnHapus);

  kartu.append(
    atas,
    buat("p", "total", rupiah(total)),
    buat("p", "info", `Dibayar ${t.pembayar} · ${t.anggota.length} orang`),
    rincian,
    aksi
  );
  return kartu;
}

async function muatRiwayat() {
  try {
    const res = await fetch(API);
    if (!res.ok) throw new Error("Gagal memuat");
    const daftar = await res.json();

    const totalUang = daftar.reduce((jumlah, t) => jumlah + hitungBagian(t).total, 0);
    el("stat-jumlah").textContent = daftar.length;
    el("stat-total").textContent = rupiah(totalUang);

    if (daftar.length === 0) {
      el("riwayat").replaceChildren(
        buat("p", "kosong", "Belum ada riwayat. Yuk split bill pertamamu 🍜")
      );
    } else {
      el("riwayat").replaceChildren(...daftar.reverse().map(kartuRiwayat));
    }
    el("status").textContent = "";
  } catch (err) {
    el("status").textContent = "Riwayat belum bisa dimuat. Cek apakah backend sudah jalan.";
  }
}

muatRiwayat();