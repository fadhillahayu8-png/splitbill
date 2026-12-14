const API = "http://localhost:8080/api/tagihan";
const el = (id) => document.getElementById(id);
const rupiah = (n) => "Rp" + n.toLocaleString("id-ID");
const angkaSaja = (teks) => String(teks).replace(/\D/g, "");

function isiRupiah(input, nilai) {
  const angka = angkaSaja(nilai).slice(0, 12);
  input.value = angka ? "Rp" + Number(angka).toLocaleString("id-ID") : "";
}

function pasangRupiah(input, saatUbah) {
  input.addEventListener("input", () => {
    const digitSebelum = angkaSaja(input.value.slice(0, input.selectionStart)).length;
    const angka = angkaSaja(input.value).slice(0, 12).replace(/^0+(?=\d)/, "");
    isiRupiah(input, angka);

    let pos = 0, hitung = 0;
    while (pos < input.value.length && hitung < digitSebelum) {
      if (/\d/.test(input.value[pos])) hitung++;
      pos++;
    }
    if (input.value) pos = Math.max(pos, 2);
    input.setSelectionRange(pos, pos);

    if (saatUbah) saatUbah(angka);
  });
}