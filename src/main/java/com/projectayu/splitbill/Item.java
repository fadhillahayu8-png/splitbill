package com.projectayu.splitbill;

import jakarta.persistence.*;
import java.util.*;

@Entity
public class Item {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    public String nama;
    public long harga;

    @ElementCollection
    public Set<String> pemesan = new LinkedHashSet<>();
}