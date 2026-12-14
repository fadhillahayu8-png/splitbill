package com.projectayu.splitbill;

import jakarta.persistence.*;
import java.util.*;
import java.time.LocalDateTime;

@Entity
public class Tagihan {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    public String pembayar;
    public String judul;
    public long pajak;
    public long layanan;
    public LocalDateTime tanggal = LocalDateTime.now();

    @ElementCollection
    public Set<String> anggota = new LinkedHashSet<>();

    @OneToMany(cascade = CascadeType.ALL)
    @JoinColumn(name = "tagihan_id")
    public List<Item> items = new ArrayList<>();
}