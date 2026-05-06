package com.mitra.datapribadi.entity;

public enum JenisKelamin {
    LAKI_LAKI("Laki-Laki"),
    PEREMPUAN("Perempuan");

    private final String label;

    JenisKelamin(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
