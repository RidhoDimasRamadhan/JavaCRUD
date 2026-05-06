package com.mitra.datapribadi.controller;

import com.mitra.datapribadi.dto.PersonRequest;
import com.mitra.datapribadi.dto.PersonResponse;
import com.mitra.datapribadi.service.PersonService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/persons")
public class PersonController {

    private final PersonService personService;

    public PersonController(PersonService personService) {
        this.personService = personService;
    }

    @GetMapping
    public List<PersonResponse> list(
            @RequestParam(value = "nik", required = false) String nik,
            @RequestParam(value = "nama", required = false) String nama) {
        return personService.search(nik, nama);
    }

    @GetMapping("/{nik}")
    public PersonResponse get(@PathVariable String nik) {
        return personService.findByNik(nik);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PersonResponse create(@Valid @RequestBody PersonRequest request) {
        return personService.create(request);
    }

    @PutMapping("/{nik}")
    public PersonResponse update(@PathVariable String nik, @Valid @RequestBody PersonRequest request) {
        return personService.update(nik, request);
    }

    @DeleteMapping("/{nik}")
    public ResponseEntity<Void> delete(@PathVariable String nik) {
        personService.delete(nik);
        return ResponseEntity.noContent().build();
    }
}
