const API = `http://${location.hostname}:8080/api/tagihan`;
const el = (id) => document.getElementById(id);
const rupiah = (n) => "Rp" + n.toLocaleString("id-ID");

let anggota = [];
let teksHasil = "";

function renderAnggota() {
  el("chips").replaceChildren(...anggota.map(nama => {
    const chip = document.createElement("span");
    chip.className = "chip";
    chip.textContent = nama;
    const x = document.createElement("button");
    x.type = "button";
    x.textContent = "×";
    x.addEventListener("click", () => {
      anggota = anggota.filter(n => n !== nama);
      renderAnggota();
    });
    chip.append(x);
    return chip;
  }));

  const dipilih = el("pembayar").value;
  el("pembayar").replaceChildren(...anggota.map(n => new Option(n, n)));
  if (anggota.includes(dipilih)) el("pembayar").value = dipilih;

  document.querySelectorAll(".item").forEach(isiPemesan);
}

function isiPemesan(baris) {
  const lama = new Map(
    [...baris.querySelectorAll("input[type=checkbox]")].map(c => [c.value, c.checked])
  );
  baris.querySelector(".pemesan").replaceChildren(...anggota.map(nama => {
    const label = document.createElement("label");
    const cek = document.createElement("input");
    cek.type = "checkbox";
    cek.value = nama;
    cek.checked = lama.has(nama) ? lama.get(nama) : true;
    label.append(cek, " " + nama);
    return label;
  }));
}

function tambahItem() {
  const baris = document.createElement("div");
  baris.className = "item";
  baris.innerHTML = `<input class="nama" placeholder="Nama item">
    <input class="harga" type="number" min="1" placeholder="Harga (Rp)">
    <button type="button" class="hapus">Hapus</button>
    <div class="pemesan"></div>`;
  baris.querySelector(".hapus").addEventListener("click", () => baris.remove());
  isiPemesan(baris);
  el("items").appendChild(baris);
}

function subtotal() {
  return [...document.querySelectorAll(".item .harga")]
    .reduce((jumlah, i) => jumlah + Number(i.value || 0), 0);
}

el("form-anggota").addEventListener("submit", (e) => {
  e.preventDefault();
  const nama = el("nama-baru").value.trim();
  const sudahAda = anggota.some(n => n.toLowerCase() === nama.toLowerCase());
  if (nama && !sudahAda) {
    anggota.push(nama);
    renderAnggota();
  }
  el("nama-baru").value = "";
  el("nama-baru").focus();
});

el("tambah").addEventListener("click", tambahItem);

document.querySelectorAll("[data-persen]").forEach(tombol => {
  tombol.addEventListener("click", () => {
    el(tombol.dataset.target).value =
      Math.round(subtotal() * Number(tombol.dataset.persen) / 100);
  });
});

function tampilkanHasil(hasil, pembayar, judul) {
  const kalimat = Object.entries(hasil).map(([nama, rp]) => {
    if (nama === pembayar) return `${nama} (pembayar), bagiannya ${rupiah(rp)}`;
    if (rp === 0) return `${nama} tidak perlu transfer`;
    return `${nama} transfer ${rupiah(rp)} ke ${pembayar}`;
  });

  el("hasil").replaceChildren(...kalimat.map(k => {
    const li = document.createElement("li");
    li.textContent = k;
    return li;
  }));

  teksHasil = `Patungan ${judul}\n` + kalimat.join("\n");
  el("bagian-hasil").hidden = false;
  el("bagian-hasil").scrollIntoView({ behavior: "smooth" });
}

el("hitung").addEventListener("click", async () => {
  const items = [...document.querySelectorAll(".item")]
    .map(b => ({
      nama: b.querySelector(".nama").value.trim(),
      harga: Number(b.querySelector(".harga").value),
      pemesan: [...b.querySelectorAll("input[type=checkbox]:checked")].map(c => c.value)
    }))
    .filter(i => i.nama || i.harga);

  const masalah = [];
  if (anggota.length < 2) masalah.push("Tambahkan minimal 2 anggota");
  if (items.length === 0) masalah.push("Isi minimal satu item");
  items.forEach((i, n) => {
    if (!i.nama) masalah.push(`Item ${n + 1}: nama belum diisi`);
    if (!(i.harga > 0)) masalah.push(`Item ${n + 1}: harga belum diisi`);
    if (i.pemesan.length === 0) masalah.push(`Item ${n + 1}: pilih minimal satu pemesan`);
  });
  if (masalah.length > 0) {
    el("status").textContent = masalah.join(". ") + ".";
    return;
  }

  const data = {
    judul: el("judul").value.trim() || "Makan bareng",
    pembayar: el("pembayar").value,
    pajak: Number(el("pajak").value),
    layanan: Number(el("layanan").value),
    anggota: anggota,
    items: items
  };

  try {
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || "Data belum lengkap");
    }
    const hasil = await res.json();
    tampilkanHasil(hasil, data.pembayar, data.judul);
    el("status").textContent = "";
    muatRiwayat();
  } catch (err) {
    el("status").textContent = err instanceof TypeError
      ? "Backend belum jalan. Jalankan SplitbillApplication dulu."
      : err.message;
  }
});

el("salin").addEventListener("click", async () => {
  await navigator.clipboard.writeText(teksHasil);
  el("salin").textContent = "Tersalin ✓";
  setTimeout(() => { el("salin").textContent = "Salin untuk WhatsApp"; }, 2000);
});

async function muatRiwayat() {
  try {
    const res = await fetch(API);
    if (!res.ok) throw new Error("Gagal memuat");
    const daftar = await res.json();

    if (daftar.length === 0) {
      const kosong = document.createElement("li");
      kosong.textContent = "Belum ada tagihan tersimpan.";
      el("riwayat").replaceChildren(kosong);
      return;
    }

    el("riwayat").replaceChildren(...daftar.reverse().map(t => {
      const total = t.items.reduce((jumlah, i) => jumlah + i.harga, 0) + t.pajak + t.layanan;
      const tgl = t.tanggal ? new Date(t.tanggal).toLocaleDateString("id-ID") : "";
      const li = document.createElement("li");
      li.className = "riwayat-item";

      const info = document.createElement("span");
      info.textContent = `${t.judul || "Tanpa judul"} ${tgl}: ${rupiah(total)}, dibayar ${t.pembayar} (${t.anggota.length} orang)`;

      const hapus = document.createElement("button");
      hapus.className = "hapus";
      hapus.textContent = "Hapus";
      hapus.addEventListener("click", async () => {
        await fetch(`${API}/${t.id}`, { method: "DELETE" });
        muatRiwayat();
      });

      li.append(info, hapus);
      return li;
    }));
  } catch (err) {
    el("riwayat").textContent = "Riwayat belum bisa dimuat. Cek apakah backend jalan.";
  }
}

tambahItem();
muatRiwayat();