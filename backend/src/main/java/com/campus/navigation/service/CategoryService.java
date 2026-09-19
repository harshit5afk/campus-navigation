package com.campus.navigation.service;

import com.campus.navigation.dto.CategoryDTO;
import com.campus.navigation.model.Category;
import com.campus.navigation.repository.CategoryRepository;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public List<CategoryDTO> findAll() {
        return categoryRepository.findAll().stream()
                .sorted(Comparator.comparing(Category::getName))
                .map(CategoryDTO::from)
                .toList();
    }
}
