package com.campus.navigation.repository;

import com.campus.navigation.model.Floor;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FloorRepository extends JpaRepository<Floor, Long> {

    List<Floor> findByFacility_IdOrderByFloorNumberAsc(Long facilityId);
}
