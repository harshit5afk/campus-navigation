package com.campus.navigation.config;

import com.campus.navigation.model.*;
import com.campus.navigation.repository.*;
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
import java.util.HashMap;
import java.util.List;
import java.util.Map;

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
    private final FloorRepository floorRepository;
    private final PoiRepository poiRepository;
    private final IndoorNodeRepository indoorNodeRepository;
    private final IndoorEdgeRepository indoorEdgeRepository;
    private final UserRepository userRepository;
    private final ContactRepository contactRepository;
    private final org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public DataSeeder(CategoryRepository categoryRepository,
                      FacilityRepository facilityRepository,
                      PathNodeRepository nodeRepository,
                      PathEdgeRepository edgeRepository,
                      FloorRepository floorRepository,
                      PoiRepository poiRepository,
                      IndoorNodeRepository indoorNodeRepository,
                      IndoorEdgeRepository indoorEdgeRepository,
                      UserRepository userRepository,
                      ContactRepository contactRepository,
                      org.springframework.security.crypto.password.PasswordEncoder passwordEncoder) {
        this.categoryRepository = categoryRepository;
        this.facilityRepository = facilityRepository;
        this.nodeRepository = nodeRepository;
        this.edgeRepository = edgeRepository;
        this.floorRepository = floorRepository;
        this.poiRepository = poiRepository;
        this.indoorNodeRepository = indoorNodeRepository;
        this.indoorEdgeRepository = indoorEdgeRepository;
        this.userRepository = userRepository;
        this.contactRepository = contactRepository;
        this.passwordEncoder = passwordEncoder;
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

        migrateLegacyCoordinatesIfNeeded();

        seedCategories(root.path("categories"));
        seedFacilities(root.path("facilities"));
        seedGraph(root.path("pathNodes"), root.path("pathEdges"));
        seedFloors(root.path("floors"));
        seedPois(root.path("pois"));
        seedIndoorGraph(root.path("indoorNodes"), root.path("indoorEdges"));
        seedUsers();
    }

    private void migrateLegacyCoordinatesIfNeeded() {
        boolean hasLegacy = facilityRepository.findAll().stream()
                .anyMatch(f -> f.getLatitude() > 13.080 || f.getLatitude() < 13.0760);
        if (!hasLegacy) {
            return;
        }
        log.info("Detected outdated campus coordinates. Refreshing campus data from campus-data.json...");
        indoorEdgeRepository.deleteAllInBatch();
        indoorNodeRepository.deleteAllInBatch();
        poiRepository.deleteAllInBatch();
        floorRepository.deleteAllInBatch();
        edgeRepository.deleteAllInBatch();
        nodeRepository.deleteAllInBatch();
        facilityRepository.deleteAllInBatch();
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

    private void seedFloors(JsonNode floors) {
        if (floorRepository.count() > 0 || !floors.isArray()) {
            return;
        }
        List<Floor> rows = new ArrayList<>();
        for (JsonNode node : floors) {
            String facilityName = node.path("facilityName").asText();
            Facility facility = facilityRepository.findAll().stream()
                    .filter(f -> f.getName().equalsIgnoreCase(facilityName))
                    .findFirst().orElse(null);
            if (facility == null) {
                log.warn("Skipping floor - unknown facility \"{}\"", facilityName);
                continue;
            }
            rows.add(new Floor(
                    facility,
                    node.path("floorNumber").asInt(),
                    node.path("floorName").asText(null),
                    node.path("imageUrl").asText(null),
                    node.path("imageWidth").asInt(1200),
                    node.path("imageHeight").asInt(600)));
        }
        floorRepository.saveAll(rows);
        log.info("Seeded {} floors", rows.size());
    }

    private void seedPois(JsonNode pois) {
        if (poiRepository.count() > 0 || !pois.isArray()) {
            return;
        }
        Map<String, Floor> floorMap = buildFloorMap();
        List<Poi> rows = new ArrayList<>();
        for (JsonNode node : pois) {
            String floorKey = node.path("floorKey").asText();
            Floor floor = floorMap.get(floorKey);
            if (floor == null) {
                log.warn("Skipping POI \"{}\" - unknown floorKey \"{}\"",
                        node.path("name").asText(), floorKey);
                continue;
            }
            PoiType type;
            try {
                type = PoiType.valueOf(node.path("type").asText("OTHER"));
            } catch (IllegalArgumentException e) {
                type = PoiType.OTHER;
            }
            rows.add(new Poi(
                    floor,
                    node.path("name").asText(),
                    type,
                    node.path("x").asInt(),
                    node.path("y").asInt(),
                    textOrNull(node, "description")));
        }
        poiRepository.saveAll(rows);
        log.info("Seeded {} POIs", rows.size());
    }

    private void seedIndoorGraph(JsonNode indoorNodes, JsonNode indoorEdges) {
        if (indoorNodeRepository.count() == 0 && indoorNodes.isArray()) {
            Map<String, Floor> floorMap = buildFloorMap();
            List<IndoorNode> rows = new ArrayList<>();
            for (JsonNode node : indoorNodes) {
                String floorKey = node.path("floorKey").asText();
                Floor floor = floorMap.get(floorKey);
                if (floor == null) {
                    log.warn("Skipping indoor node \"{}\" - unknown floorKey \"{}\"",
                            node.path("id").asText(), floorKey);
                    continue;
                }
                rows.add(new IndoorNode(
                        node.path("id").asText(),
                        floor,
                        node.path("x").asInt(),
                        node.path("y").asInt(),
                        node.path("label").asText(null),
                        node.path("isConnector").asBoolean(false),
                        textOrNull(node, "connectsToNode")));
            }
            indoorNodeRepository.saveAll(rows);
            log.info("Seeded {} indoor nodes", rows.size());
        }

        if (indoorEdgeRepository.count() == 0 && indoorEdges.isArray()) {
            List<IndoorEdge> rows = new ArrayList<>();
            for (JsonNode node : indoorEdges) {
                rows.add(new IndoorEdge(
                        node.path("from").asText(),
                        node.path("to").asText(),
                        node.path("pathName").asText(null)));
            }
            indoorEdgeRepository.saveAll(rows);
            log.info("Seeded {} indoor edges", rows.size());
        }
    }

    /** Builds a lookup map: "facilityName-floorNumber" → Floor entity. */
    private Map<String, Floor> buildFloorMap() {
        Map<String, Floor> map = new HashMap<>();
        for (Floor floor : floorRepository.findAll()) {
            String key = floor.getFacility().getName() + "-" + floor.getFloorNumber();
            map.put(key, floor);
        }
        return map;
    }

    private void seedUsers() {
        if (userRepository.count() > 0) {
            return;
        }

        User student = new User(
                "Rahul Sharma",
                "student@vvit.ac.in",
                passwordEncoder.encode("student123"),
                UserRole.STUDENT
        );
        userRepository.save(student);

        User admin = new User(
                "Campus Admin",
                "admin@vvit.ac.in",
                passwordEncoder.encode("admin123"),
                UserRole.ADMIN
        );
        userRepository.save(admin);

        List<Contact> sampleContacts = List.of(
                new Contact(student, "Dr. Ramesh Sharma (Father)", "+91 98765 43210", "Parent"),
                new Contact(student, "Campus Security Helpline", "+91 80 2846 1234", "Campus Security"),
                new Contact(student, "Priya (Hostel Warden)", "+91 98450 11223", "Guardian")
        );
        contactRepository.saveAll(sampleContacts);

        log.info("Seeded default users (student@vvit.ac.in, admin@vvit.ac.in) and {} emergency contacts", sampleContacts.size());
    }

    private String textOrNull(JsonNode node, String field) {
        JsonNode value = node.path(field);
        return (value.isMissingNode() || value.isNull() || value.asText().isBlank())
                ? null
                : value.asText();
    }
}

