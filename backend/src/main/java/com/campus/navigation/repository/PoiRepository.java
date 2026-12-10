package com.campus.navigation.repository;

import com.campus.navigation.model.Poi;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PoiRepository extends JpaRepository<Poi, Long> {

    List<Poi> findByFloor_IdOrderByNameAsc(Long floorId);
}
