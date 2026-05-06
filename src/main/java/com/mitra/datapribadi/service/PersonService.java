package com.mitra.datapribadi.service;

import com.mitra.datapribadi.dto.PersonRequest;
import com.mitra.datapribadi.dto.PersonResponse;
import com.mitra.datapribadi.entity.Person;
import com.mitra.datapribadi.exception.DuplicateResourceException;
import com.mitra.datapribadi.exception.ResourceNotFoundException;
import com.mitra.datapribadi.repository.PersonRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class PersonService {

    private final PersonRepository personRepository;

    public PersonService(PersonRepository personRepository) {
        this.personRepository = personRepository;
    }

    @Transactional(readOnly = true)
    public List<PersonResponse> search(String nik, String nama) {
        return personRepository.search(nik, nama).stream()
                .map(PersonResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public PersonResponse findByNik(String nik) {
        Person p = personRepository.findById(nik)
                .orElseThrow(() -> new ResourceNotFoundException("Data dengan NIK " + nik + " tidak ditemukan"));
        return PersonResponse.fromEntity(p);
    }

    public PersonResponse create(PersonRequest req) {
        if (personRepository.existsById(req.getNik())) {
            throw new DuplicateResourceException("NIK " + req.getNik() + " sudah terdaftar");
        }
        Person p = new Person();
        applyRequest(p, req);
        return PersonResponse.fromEntity(personRepository.save(p));
    }

    public PersonResponse update(String nik, PersonRequest req) {
        Person p = personRepository.findById(nik)
                .orElseThrow(() -> new ResourceNotFoundException("Data dengan NIK " + nik + " tidak ditemukan"));
        // NIK is the primary key; we ignore any NIK change in request body
        applyRequest(p, req);
        return PersonResponse.fromEntity(personRepository.save(p));
    }

    public void delete(String nik) {
        if (!personRepository.existsById(nik)) {
            throw new ResourceNotFoundException("Data dengan NIK " + nik + " tidak ditemukan");
        }
        personRepository.deleteById(nik);
    }

    private void applyRequest(Person p, PersonRequest req) {
        if (p.getNik() == null) {
            p.setNik(req.getNik());
        }
        p.setNamaLengkap(req.getNamaLengkap());
        p.setJenisKelamin(req.getJenisKelamin());
        p.setTanggalLahir(req.getTanggalLahir());
        p.setAlamat(req.getAlamat());
        p.setNegara(req.getNegara());
    }
}
