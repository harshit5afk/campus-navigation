package com.campus.navigation.repository;

import com.campus.navigation.model.PathNode;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PathNodeRepository extends JpaRepository<PathNode, String> {
}
