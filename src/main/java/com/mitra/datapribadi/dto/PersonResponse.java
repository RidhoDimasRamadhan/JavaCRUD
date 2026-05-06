package com.mitra.datapribadi.dto;

import com.mitra.datapribadi.entity.JenisKelamin;
import com.mitra.datapribadi.entity.Person;

import java.time.LocalDate;
import java.time.Period;

public class PersonResponse {

    private String nik;
    private String namaLengkap;
    private JenisKelamin jenisKelamin;
    private String jenisKelaminLabel;
    private LocalDate tanggalLahir;
    private Integer umur;
    private String alamat;
    private String negara;

    public static PersonResponse fromEntity(Person p) {
        PersonResponse r = new PersonResponse();
        r.nik = p.getNik();
        r.namaLengkap = p.getNamaLengkap();
        r.jenisKelamin = p.getJenisKelamin();
        r.jenisKelaminLabel = p.getJenisKelamin() != null ? p.getJenisKelamin().getLabel() : null;
        r.tanggalLahir = p.getTanggalLahir();
        r.umur = p.getTanggalLahir() != null
                ? Period.between(p.getTanggalLahir(), LocalDate.now()).getYears()
                : null;
        r.alamat = p.getAlamat();
        r.negara = p.getNegara();
        return r;
    }

    public String getNik() {
        return nik;
    }

    public String getNamaLengkap() {
        return namaLengkap;
    }

    public JenisKelamin getJenisKelamin() {
        return jenisKelamin;
    }

    public String getJenisKelaminLabel() {
        return jenisKelaminLabel;
    }

    public LocalDate getTanggalLahir() {
        return tanggalLahir;
    }

    public Integer getUmur() {
        return umur;
    }

    public String getAlamat() {
        return alamat;
    }

    public String getNegara() {
        return negara;
    }
}
