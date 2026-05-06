package com.mitra.datapribadi.repository;

import com.mitra.datapribadi.entity.Person;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PersonRepository extends JpaRepository<Person, String> {

    @Query("""
            SELECT p FROM Person p
            WHERE (:nik IS NULL OR :nik = '' OR p.nik LIKE CONCAT('%', :nik, '%'))
              AND (:nama IS NULL OR :nama = '' OR LOWER(p.namaLengkap) LIKE LOWER(CONCAT('%', :nama, '%')))
            ORDER BY p.namaLengkap ASC
            """)
    List<Person> search(@Param("nik") String nik, @Param("nama") String nama);
}
