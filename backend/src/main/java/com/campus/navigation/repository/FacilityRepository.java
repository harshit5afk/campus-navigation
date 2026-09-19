package com.campus.navigation.repository;

import com.campus.navigation.model.Facility;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface FacilityRepository extends JpaRepository<Facility, Long> {

    List<Facility> findByCategory_NameIgnoreCaseOrderByNameAsc(String categoryName);

    /** Free text search across name, description, building and category name. */
    @Query("""
           SELECT f FROM Facility f
           WHERE LOWER(f.name)           LIKE LOWER(CONCAT('%', :q, '%'))
              OR LOWER(f.description)    LIKE LOWER(CONCAT('%', :q, '%'))
              OR LOWER(f.building)       LIKE LOWER(CONCAT('%', :q, '%'))
              OR LOWER(f.category.name)  LIKE LOWER(CONCAT('%', :q, '%'))
           ORDER BY f.name ASC
           """)
    List<Facility> search(@Param("q") String query);

    boolean existsByNameIgnoreCase(String name);
}
