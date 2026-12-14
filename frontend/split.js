const WARNA = ["pink", "kuning", "mint", "biru", "ungu"];

let orang = [];   // { nama, pesanan: [{ nama, harga }] }
let bareng = [];  // { nama, harga, ikut: [nama, ...] }
let langkah = 1;
let barisBaru = null;
let teksHasil = "";

const terisi = (p) => p.nama.trim() !== "" || String(p.harga).trim() !== "";

function tombol(teks, kelas, aksi) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = kelas;
  b.textContent = teks;
  b.addEventListener("click", aksi);
  return b;
}

function hitungSubtotal() {
  const semua = [...orang.flatMap(o => o.pesanan), ...bareng];
  return semua.reduce((jumlah, p) => jumlah + (Number(p.harga) || 0), 0);
}

function perbaruiRingkas() {
  const teks = "Subtotal sementara: " + rupiah(hitungSubtotal());
  el("ringkas").textContent = teks;
  el("sub-biaya").textContent = teks;
}

function buatBaris(p, daftar) {
  const baris = document.createElement("div");
  baris.className = "pesanan";

  const nama = document.createElement("input");
  nama.className = "nama";
  nama.placeholder = "Pesanan";
  nama.value = p.nama;
  nama.addEventListener("input", () => { p.nama = nama.value; });
  if (p === barisBaru) nama.dataset.fokus = "1";

   const harga = document.createElement("input");
  harga.className = "harga";
  harga.type = "text";
  harga.inputMode = "numeric";
  harga.placeholder = "Rp0";
  isiRupiah(harga, p.harga);
  pasangRupiah(harga, (angka) => {
    p.harga = angka;
    perbaruiRingkas();
  });

  const hapus = tombol("×", "btn kecil putih", () => {
    daftar.splice(daftar.indexOf(p), 1);
    gambar();
  });

  baris.append(nama, harga, hapus);
  return baris;
}

function kartuOrang(o, idx) {
  const kartu = document.createElement("article");
  kartu.className = "orang warna-" + WARNA[idx % WARNA.length];

  const atas = document.createElement("div");
  atas.className = "orang-atas";
  const judul = document.createElement("h3");
  judul.textContent = o.nama;
  const x = tombol("×", "btn kecil putih", () => {
    orang = orang.filter(a => a !== o);
    bareng.forEach(b => { b.ikut = b.ikut.filter(n => n !== o.nama); });
    gambar();
  });
  atas.append(judul, x);

  const list = document.createElement("div");
  o.pesanan.forEach(p => list.append(buatBaris(p, o.pesanan)));

  const tambah = tombol("+ Pesanan", "btn kecil", () => {
    const p = { nama: "", harga: "" };
    o.pesanan.push(p);
    barisBaru = p;
    gambar();
  });

  kartu.append(atas, list, tambah);
  return kartu;
}

function renderBareng() {
  el("daftar-bareng").replaceChildren(...bareng.map(b => {
    const kotak = document.createElement("div");
    kotak.className = "bareng-item";
    kotak.append(buatBaris(b, bareng));

    const pilih = document.createElement("div");
    pilih.className = "pilih-baris";
    orang.forEach(o => {
      const t = tombol(o.nama, "pilih" + (b.ikut.includes(o.nama) ? " aktif" : ""), () => {
        b.ikut = b.ikut.includes(o.nama)
          ? b.ikut.filter(n => n !== o.nama)
          : [...b.ikut, o.nama];
        t.classList.toggle("aktif");
      });
      pilih.append(t);
    });
    kotak.append(pilih);
    return kotak;
  }));
}

function renderPembayar() {
  const lama = el("pembayar").value;
  el("pembayar").replaceChildren(...orang.map(o => new Option(o.nama, o.nama)));
  if (orang.some(o => o.nama === lama)) el("pembayar").value = lama;
}

function gambar() {
  el("kosong").hidden = orang.length > 0;
  el("kartu-bareng").hidden = orang.length === 0;
  el("ringkas").hidden = orang.length === 0;
  el("daftar-orang").replaceChildren(...orang.map(kartuOrang));
  renderBareng();
  renderPembayar();
  perbaruiRingkas();

  const target = document.querySelector("[data-fokus]");
  if (target) {
    target.focus();
    delete target.dataset.fokus;
  }
  barisBaru = null;
}

el("form-orang").addEventListener("submit", (e) => {
  e.preventDefault();
  const nama = el("nama-baru").value.trim();
  if (!nama) return;
  if (orang.some(o => o.nama.toLowerCase() === nama.toLowerCase())) {
    el("status").textContent = `${nama} sudah ada di daftar.`;
    return;
  }
  el("status").textContent = "";
  const p = { nama: "", harga: "" };
  orang.push({ nama, pesanan: [p] });
  bareng.forEach(b => b.ikut.push(nama));
  barisBaru = p;
  el("nama-baru").value = "";
  gambar();
});

el("tambah-bareng").addEventListener("click", () => {
  const p = { nama: "", harga: "", ikut: orang.map(o => o.nama) };
  bareng.push(p);
  barisBaru = p;
  gambar();
});

document.querySelectorAll("[data-persen]").forEach(btn => {
  btn.addEventListener("click", () => {
    isiRupiah(el(btn.dataset.target),
    Math.round(hitungSubtotal() * Number(btn.dataset.persen) / 100));
  });
});

function kumpulkan() {
  const masalah = [];
  const items = [];

  if (orang.length < 2) masalah.push("Tambahkan minimal 2 orang");

  orang.forEach(o => {
    o.pesanan.filter(terisi).forEach((p, n) => {
      const label = `${o.nama}, pesanan ${n + 1}`;
      if (!p.nama.trim()) masalah.push(`${label}: nama pesanan kosong`);
      if (!(Number(p.harga) > 0)) masalah.push(`${label}: harga belum diisi`);
      items.push({ nama: p.nama.trim(), harga: Number(p.harga), pemesan: [o.nama] });
    });
  });

  bareng.filter(terisi).forEach((b, n) => {
    const label = `Pesanan bareng ${n + 1}`;
    if (!b.nama.trim()) masalah.push(`${label}: nama pesanan kosong`);
    if (!(Number(b.harga) > 0)) masalah.push(`${label}: harga belum diisi`);
    if (b.ikut.length === 0) masalah.push(`${label}: pilih minimal satu orang`);
    items.push({ nama: b.nama.trim(), harga: Number(b.harga), pemesan: b.ikut });
  });

  if (items.length === 0) masalah.push("Isi minimal satu pesanan");
  return { items, masalah };
}

function tampilLangkah(n) {
  langkah = n;
  [1, 2, 3].forEach(i => {
    el("langkah-" + i).hidden = i !== n;
    el("p" + i).classList.toggle("aktif", i === n);
  });
  el("navigasi").hidden = n === 3;
  el("mundur").hidden = n !== 2;
  el("maju").textContent = n === 1 ? "Lanjut →" : "Hitung 🔥";
  el("status").textContent = "";
  perbaruiRingkas();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function tampilkanHasil(hasil, data) {
  const subtotal = data.items.reduce((jumlah, i) => jumlah + i.harga, 0);
  const total = subtotal + data.pajak + data.layanan;

  el("judul-hasil").textContent = data.judul;
  el("total-hasil").textContent = rupiah(total);

  const kalimat = [];
  el("hasil").replaceChildren(...Object.entries(hasil).map(([nama, rp], idx) => {
    const li = document.createElement("li");
    li.className = "warna-" + WARNA[idx % WARNA.length];

    const kiri = document.createElement("span");
    const kanan = document.createElement("span");
    kanan.className = "nominal";

    if (nama === data.pembayar) {
      kiri.textContent = `${nama} (pembayar)`;
      kanan.textContent = `bagiannya ${rupiah(rp)}`;
      kalimat.push(`${nama} (pembayar), bagiannya ${rupiah(rp)}`);
    } else if (rp === 0) {
      kiri.textContent = nama;
      kanan.textContent = "tidak perlu transfer";
      kalimat.push(`${nama} tidak perlu transfer`);
    } else {
      kiri.textContent = nama;
      kanan.textContent = `transfer ${rupiah(rp)}`;
      kalimat.push(`${nama} transfer ${rupiah(rp)} ke ${data.pembayar}`);
    }
    li.append(kiri, kanan);
    return li;
  }));

  teksHasil = `Patungan ${data.judul} (total ${rupiah(total)})\n` + kalimat.join("\n");
}

async function hitung() {
  const { items } = kumpulkan();
  const data = {
    judul: el("judul").value.trim() || "Makan bareng",
    pembayar: el("pembayar").value,
    pajak: Number(angkaSaja(el("pajak").value)) || 0,
    layanan: Number(angkaSaja(el("layanan").value)) || 0,
    anggota: orang.map(o => o.nama),
    items: items
  };

  el("maju").disabled = true;
  try {
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      let pesan = "Data belum lengkap";
      try { pesan = (await res.json()).message || pesan; } catch (e) {}
      throw new Error(pesan);
    }
    const hasil = await res.json();
    tampilkanHasil(hasil, data);
    tampilLangkah(3);
  } catch (err) {
    el("status").textContent = err instanceof TypeError
      ? "Backend belum jalan. Jalankan SplitbillApplication dulu."
      : err.message;
  } finally {
    el("maju").disabled = false;
  }
}

el("maju").addEventListener("click", () => {
  if (langkah === 1) {
    const { masalah } = kumpulkan();
    if (masalah.length > 0) {
      el("status").textContent = masalah.join(". ") + ".";
      return;
    }
    tampilLangkah(2);
  } else if (langkah === 2) {
    hitung();
  }
});

el("mundur").addEventListener("click", () => tampilLangkah(langkah - 1));

el("salin").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(teksHasil);
    el("salin").textContent = "Tersalin ✓";
  } catch (err) {
    el("salin").textContent = "Gagal menyalin";
  }
  setTimeout(() => { el("salin").textContent = "Salin buat WhatsApp 📋"; }, 2000);
});

pasangRupiah(el("pajak"));
pasangRupiah(el("layanan"));
gambar();
tampilLangkah(1);