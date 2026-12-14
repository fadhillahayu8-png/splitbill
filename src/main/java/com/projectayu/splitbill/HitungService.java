package com.projectayu.splitbill;

import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class HitungService {

    public Map<String, Long> hitung(Tagihan t) {
        cek(t.anggota.contains(t.pembayar), "Pembayar harus ada di daftar anggota");
        cek(!t.items.isEmpty(), "Item masih kosong");
        cek(t.pajak >= 0 && t.layanan >= 0, "Biaya tidak boleh minus");

        Map<String, Double> belanja = new LinkedHashMap<>();
        t.anggota.forEach(a -> belanja.put(a, 0.0));
        long subtotal = 0;

        for (Item i : t.items) {
            cek(i.harga > 0, "Harga harus lebih dari 0");
            cek(!i.pemesan.isEmpty(), "Setiap item harus punya pemesan");
            cek(t.anggota.containsAll(i.pemesan), "Pemesan tidak dikenal");
            subtotal += i.harga;
            for (String p : i.pemesan) {
                belanja.merge(p, (double) i.harga / i.pemesan.size(), (x, y) -> x + y);
            }
        }

        long total = subtotal + t.pajak + t.layanan;
        long sisa = total;
        Map<String, Long> hasil = new LinkedHashMap<>();

        for (String a : t.anggota) {
            if (a.equals(t.pembayar)) continue;
            long bayar = (long) Math.floor(belanja.get(a) * total / subtotal + 0.000001);
            hasil.put(a, bayar);
            sisa -= bayar;
        }
        hasil.put(t.pembayar, sisa);
        return hasil;
    }

    private void cek(boolean syarat, String pesan) {
        if (!syarat) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, pesan);
    }
}