package com.campus.navigation.config;

import com.campus.navigation.model.Category;
import com.campus.navigation.model.Facility;
import com.campus.navigation.model.PathEdge;
import com.campus.navigation.model.PathNode;
import com.campus.navigation.repository.CategoryRepository;
import com.campus.navigation.repository.FacilityRepository;
import com.campus.navigation.repository.PathEdgeRepository;
import com.campus.navigation.repository.PathNodeRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;

/**
 * Fills empty tables from src/main/resources/campus-data.json on startup.
 * Each table is seeded only when it is empty, so anything an admin adds or
 * edits later is never overwritten by a restart.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);
    private static final String DATA_FILE = "campus-data.json";

    private final CategoryRepository categoryRepository;
    private final FacilityRepository facilityRepository;
    private final PathNodeRepository nodeRepository;
    private final PathEdgeRepository edgeRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public DataSeeder(CategoryRepository categoryRepository,
                      FacilityRepository facilityRepository,
                      PathNodeRepository nodeRepository,
                      PathEdgeRepository edgeRepository) {
        this.categoryRepository = categoryRepository;
        this.facilityRepository = facilityRepository;
        this.nodeRepository = nodeRepository;
        this.edgeRepository = edgeRepository;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        JsonNode root;
        try (InputStream stream = new ClassPathResource(DATA_FILE).getInputStream()) {
            root = objectMapper.readTree(stream);
        } catch (Exception ex) {
            log.warn("Could not read {} - skipping seed. ({})", DATA_FILE, ex.getMessage());
            return;
        }

        seedCategories(root.path("categories"));
        seedFacilities(root.path("facilities"));
        seedGraph(root.path("pathNodes"), root.path("pathEdges"));
    }

    private void seedCategories(JsonNode categories) {
        if (categoryRepository.count() > 0 || !categories.isArray()) {
            return;
        }
        List<Category> rows = new ArrayList<>();
        for (JsonNode node : categories) {
            rows.add(new Category(
                    node.path("name").asText(),
                    node.path("colour").asText("#5A6672"),
                    node.path("icon").asText("\uD83D\uDCCD")));
        }
        categoryRepository.saveAll(rows);
        log.info("Seeded {} categories", rows.size());
    }

    private void seedFacilities(JsonNode facilities) {
        if (facilityRepository.count() > 0 || !facilities.isArray()) {
            return;
        }
        List<Facility> rows = new ArrayList<>();
        for (JsonNode node : facilities) {
            String categoryName = node.path("category").asText("Other");
            Category category = categoryRepository.findByNameIgnoreCase(categoryName).orElse(null);
            if (category == null) {
                log.warn("Skipping \"{}\" - unknown category \"{}\"",
                        node.path("name").asText(), categoryName);
                continue;
            }

            Facility facility = new Facility();
            facility.setName(node.path("name").asText());
            facility.setDescription(textOrNull(node, "description"));
            facility.setCategory(category);
            facility.setLatitude(node.path("latitude").asDouble());
            facility.setLongitude(node.path("longitude").asDouble());
            facility.setBuilding(textOrNull(node, "building"));
            facility.setContact(textOrNull(node, "contact"));
            facility.setOpeningHours(textOrNull(node, "openingHours"));
            facility.setServices(textOrNull(node, "services"));
            rows.add(facility);
        }
        facilityRepository.saveAll(rows);
        log.info("Seeded {} facilities", rows.size());
    }

    private void seedGraph(JsonNode pathNodes, JsonNode pathEdges) {
        if (nodeRepository.count() == 0 && pathNodes.isArray()) {
            List<PathNode> rows = new ArrayList<>();
            for (JsonNode node : pathNodes) {
                rows.add(new PathNode(
                        node.path("id").asText(),
                        node.path("latitude").asDouble(),
                        node.path("longitude").asDouble(),
                        node.path("label").asText(null)));
            }
            nodeRepository.saveAll(rows);
            log.info("Seeded {} walkway nodes", rows.size());
        }

        if (edgeRepository.count() == 0 && pathEdges.isArray()) {
            List<PathEdge> rows = new ArrayList<>();
            for (JsonNode node : pathEdges) {
                rows.add(new PathEdge(
                        node.path("from").asText(),
                        node.path("to").asText(),
                        node.path("pathName").asText(null)));
            }
            edgeRepository.saveAll(rows);
            log.info("Seeded {} walkway edges", rows.size());
        }
    }

    private String textOrNull(JsonNode node, String field) {
        JsonNode value = node.path(field);
        return (value.isMissingNode() || value.isNull() || value.asText().isBlank())
                ? null
                : value.asText();
    }
}
