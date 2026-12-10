package com.campus.navigation.repository;

import com.campus.navigation.model.IndoorNode;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface IndoorNodeRepository extends JpaRepository<IndoorNode, String> {

    List<IndoorNode> findByFloor_Id(Long floorId);
}
