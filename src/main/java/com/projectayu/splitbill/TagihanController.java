package com.projectayu.splitbill;

import java.util.*;
import org.springframework.web.bind.annotation.*;

@CrossOrigin
@RestController
@RequestMapping("/api/tagihan")
public class TagihanController {
    private final TagihanRepository repo;
    private final HitungService service;

    public TagihanController(TagihanRepository repo, HitungService service) {
        this.repo = repo;
        this.service = service;
    }

    @PostMapping
    public Map<String, Long> simpan(@RequestBody Tagihan t) {
        Map<String, Long> hasil = service.hitung(t);
        repo.save(t);
        return hasil;
    }

    @GetMapping
    public List<Tagihan> semua() {
        return repo.findAll();
    }
    @DeleteMapping("/{id}")
    public void hapus(@PathVariable Long id) {
        repo.deleteById(id);
    }
}