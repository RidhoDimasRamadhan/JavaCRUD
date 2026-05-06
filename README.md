# Aplikasi Data Pribadi

Aplikasi CRUD sederhana untuk mengelola data pribadi (NIK, Nama, Jenis Kelamin, Tanggal Lahir, Alamat, Negara). Dibuat sebagai jawaban test I2C.

## Tech Stack

| Layer    | Technology                                  |
| -------- | ------------------------------------------- |
| Frontend | HTML, CSS, JavaScript (jQuery 3.7, Bootstrap 5.3) |
| Backend  | Java 17, Spring Boot 3.2, Spring Data JPA, Hibernate |
| Database | H2 in-memory (otomatis ter-seed saat startup) |
| Build    | Maven                                       |

## Arsitektur

Layered architecture yang umum di Spring Boot:

```
Controller  ──▶  Service  ──▶  Repository  ──▶  Entity (Hibernate)
   (REST)        (business)     (Spring Data)        (JPA)
                       │
                       ▼
                  DTO mapping (Request/Response)
```

- **DTO** memisahkan kontrak API dari bentuk entity di database (best practice).
- **Bean Validation** (`@NotBlank`, `@Pattern`, dst.) di DTO + `@Valid` di controller.
- **Global exception handler** (`@RestControllerAdvice`) menyeragamkan response error JSON.
- **`Umur`** dihitung di backend dari `tanggalLahir` (tidak disimpan di DB) — single source of truth.

## Cara Menjalankan

Prasyarat: **JDK 17+** dan **Maven 3.8+** terpasang.

```bash
# dari root folder project
mvn spring-boot:run
```

Lalu buka browser: <http://localhost:8080/>

H2 console (opsional, untuk lihat data langsung):
- URL: <http://localhost:8080/h2-console>
- JDBC URL: `jdbc:h2:mem:datapribadi`
- User: `sa`, Password: *(kosong)*

### Build JAR

```bash
mvn clean package
java -jar target/data-pribadi-1.0.0.jar
```

## Halaman

| Route                                | Deskripsi                            |
| ------------------------------------ | ------------------------------------ |
| `/index.html`                        | Monitoring (list + search + delete)  |
| `/form.html?mode=add`                | Tambah data baru                     |
| `/form.html?mode=edit&nik={nik}`     | Edit data (NIK readonly)             |
| `/form.html?mode=detail&nik={nik}`   | Detail (semua field readonly)        |

## REST API

| Method | Endpoint                                  | Deskripsi                              |
| ------ | ----------------------------------------- | -------------------------------------- |
| GET    | `/api/persons?nik=&nama=`                 | List + filter NIK/Nama (LIKE, partial) |
| GET    | `/api/persons/{nik}`                      | Detail by NIK                          |
| POST   | `/api/persons`                            | Tambah data                            |
| PUT    | `/api/persons/{nik}`                      | Update data                            |
| DELETE | `/api/persons/{nik}`                      | Hapus data                             |
| GET    | `/api/countries`                          | Daftar negara untuk dropdown           |

### Contoh Payload (POST/PUT)

```json
{
  "nik": "3370056987450010",
  "namaLengkap": "Budi Santoso",
  "jenisKelamin": "LAKI_LAKI",
  "tanggalLahir": "1990-08-17",
  "alamat": "Jl. Merdeka No. 1, Jakarta",
  "negara": "Indonesia"
}
```

### Contoh Response Error (validation)

```json
{
  "timestamp": "2026-05-06T10:00:00+07:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Data tidak valid",
  "details": {
    "nik": "NIK harus berupa angka",
    "namaLengkap": "Nama Lengkap wajib diisi"
  }
}
```

## Struktur Folder

```
src/main/java/com/mitra/datapribadi/
├── DataPribadiApplication.java      # Entry point Spring Boot
├── controller/                      # REST endpoints
│   ├── PersonController.java
│   └── CountryController.java
├── service/                         # Business logic + @Transactional
│   ├── PersonService.java
│   └── CountryService.java
├── repository/                      # Spring Data JPA
│   ├── PersonRepository.java
│   └── CountryRepository.java
├── entity/                          # Hibernate JPA entities
│   ├── Person.java
│   ├── Country.java
│   └── JenisKelamin.java
├── dto/                             # API contracts
│   ├── PersonRequest.java
│   └── PersonResponse.java
└── exception/                       # Custom exceptions + handler
    ├── GlobalExceptionHandler.java
    ├── ResourceNotFoundException.java
    └── DuplicateResourceException.java

src/main/resources/
├── application.properties           # Konfigurasi DB & Spring
├── data.sql                         # Seed data Negara + Person contoh
└── static/                          # Frontend (Bootstrap + jQuery)
    ├── index.html                   # Monitoring
    ├── form.html                    # Add / Edit / Detail
    ├── css/style.css
    └── js/
        ├── app.js                   # Utilitas bersama
        ├── index.js                 # Logic monitoring page
        └── form.js                  # Logic form page
```

## Catatan Implementasi

- **NIK** disimpan sebagai `String` (validasi numeric via `@Pattern`) — best practice
  untuk identifier yang panjangnya bisa melebihi `Long` (NIK Indonesia 16 digit aman, tapi
  ID number sebagai numeric type kerap memunculkan bug saat ada leading zero).
- **Search** menggunakan JPQL `LIKE` partial pada `nik` dan `namaLengkap` (case-insensitive
  untuk nama). Bila salah satu filter kosong, filter tersebut diabaikan.
- **Delete** menampilkan modal konfirmasi sesuai mockup.
- **Umur** dihitung server-side via `Period.between(tanggalLahir, today).getYears()`.
- **Static frontend** sengaja tidak pakai template engine (Thymeleaf/JSP) supaya jelas
  pemisahan antara frontend (HTML/jQuery) dan backend (REST) — sesuai stack yang diminta.
