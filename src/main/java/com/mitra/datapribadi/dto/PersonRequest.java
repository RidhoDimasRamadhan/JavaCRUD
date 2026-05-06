package com.mitra.datapribadi.dto;

import com.mitra.datapribadi.entity.JenisKelamin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public class PersonRequest {

    @NotBlank(message = "NIK wajib diisi")
    @Pattern(regexp = "\\d+", message = "NIK harus berupa angka")
    @Size(min = 1, max = 32, message = "NIK maksimal 32 digit")
    private String nik;

    @NotBlank(message = "Nama Lengkap wajib diisi")
    @Size(max = 150)
    private String namaLengkap;

    @NotNull(message = "Jenis Kelamin wajib dipilih")
    private JenisKelamin jenisKelamin;

    private LocalDate tanggalLahir;

    private String alamat;

    private String negara;

    public String getNik() {
        return nik;
    }

    public void setNik(String nik) {
        this.nik = nik;
    }

    public String getNamaLengkap() {
        return namaLengkap;
    }

    public void setNamaLengkap(String namaLengkap) {
        this.namaLengkap = namaLengkap;
    }

    public JenisKelamin getJenisKelamin() {
        return jenisKelamin;
    }

    public void setJenisKelamin(JenisKelamin jenisKelamin) {
        this.jenisKelamin = jenisKelamin;
    }

    public LocalDate getTanggalLahir() {
        return tanggalLahir;
    }

    public void setTanggalLahir(LocalDate tanggalLahir) {
        this.tanggalLahir = tanggalLahir;
    }

    public String getAlamat() {
        return alamat;
    }

    public void setAlamat(String alamat) {
        this.alamat = alamat;
    }

    public String getNegara() {
        return negara;
    }

    public void setNegara(String negara) {
        this.negara = negara;
    }
}
