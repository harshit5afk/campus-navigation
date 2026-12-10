-- ============================================================
--  Campus Navigation System - reference schema
--
--  You do NOT need to run this file. Hibernate creates these
--  tables automatically (spring.jpa.hibernate.ddl-auto=update).
--  It is kept here for your project report and for anyone who
--  prefers to create the schema by hand.
-- ============================================================

CREATE DATABASE IF NOT EXISTS campus_navigation
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE campus_navigation;

-- ---------- Categories ----------
CREATE TABLE IF NOT EXISTS categories (
    id      BIGINT AUTO_INCREMENT PRIMARY KEY,
    name    VARCHAR(60) NOT NULL UNIQUE,
    colour  VARCHAR(16),
    icon    VARCHAR(16)
) ENGINE=InnoDB;

-- ---------- Facilities ----------
CREATE TABLE IF NOT EXISTS facilities (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    name           VARCHAR(120)  NOT NULL,
    description    VARCHAR(1000),
    category_id    BIGINT        NOT NULL,
    latitude       DOUBLE        NOT NULL,
    longitude      DOUBLE        NOT NULL,
    building       VARCHAR(120),
    contact        VARCHAR(120),
    opening_hours  VARCHAR(120),
    services       VARCHAR(500),
    created_at     DATETIME,
    updated_at     DATETIME,
    CONSTRAINT fk_facility_category
        FOREIGN KEY (category_id) REFERENCES categories (id),
    INDEX idx_facility_name (name),
    INDEX idx_facility_category (category_id)
) ENGINE=InnoDB;

-- ---------- Walkway graph used by the routing algorithm ----------
CREATE TABLE IF NOT EXISTS path_nodes (
    id         VARCHAR(40) PRIMARY KEY,
    latitude   DOUBLE NOT NULL,
    longitude  DOUBLE NOT NULL,
    label      VARCHAR(120)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS path_edges (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    from_node  VARCHAR(40) NOT NULL,
    to_node    VARCHAR(40) NOT NULL,
    path_name  VARCHAR(120),
    CONSTRAINT fk_edge_from FOREIGN KEY (from_node) REFERENCES path_nodes (id),
    CONSTRAINT fk_edge_to   FOREIGN KEY (to_node)   REFERENCES path_nodes (id)
) ENGINE=InnoDB;

-- ---------- Floor plans (indoor navigation) ----------
CREATE TABLE IF NOT EXISTS floors (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    facility_id    BIGINT        NOT NULL,
    floor_number   INT           NOT NULL,
    floor_name     VARCHAR(60),
    image_url      VARCHAR(255),
    image_width    INT,
    image_height   INT,
    CONSTRAINT fk_floor_facility FOREIGN KEY (facility_id) REFERENCES facilities (id),
    UNIQUE KEY uq_floor (facility_id, floor_number)
) ENGINE=InnoDB;

-- ---------- Points of interest on a floor ----------
CREATE TABLE IF NOT EXISTS pois (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    floor_id       BIGINT        NOT NULL,
    name           VARCHAR(120)  NOT NULL,
    poi_type       VARCHAR(30)   NOT NULL,
    x_pixel        INT           NOT NULL,
    y_pixel        INT           NOT NULL,
    description    VARCHAR(500),
    CONSTRAINT fk_poi_floor FOREIGN KEY (floor_id) REFERENCES floors (id)
) ENGINE=InnoDB;

-- ---------- Indoor walkway graph ----------
CREATE TABLE IF NOT EXISTS indoor_nodes (
    id               VARCHAR(40) PRIMARY KEY,
    floor_id         BIGINT NOT NULL,
    x_pixel          INT    NOT NULL,
    y_pixel          INT    NOT NULL,
    label            VARCHAR(120),
    is_connector     BOOLEAN NOT NULL DEFAULT FALSE,
    connects_to_node VARCHAR(40),
    CONSTRAINT fk_inode_floor FOREIGN KEY (floor_id) REFERENCES floors (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS indoor_edges (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    from_node  VARCHAR(40) NOT NULL,
    to_node    VARCHAR(40) NOT NULL,
    path_name  VARCHAR(120),
    CONSTRAINT fk_iedge_from FOREIGN KEY (from_node) REFERENCES indoor_nodes (id),
    CONSTRAINT fk_iedge_to   FOREIGN KEY (to_node)   REFERENCES indoor_nodes (id)
) ENGINE=InnoDB;

-- ---------- Users ----------
CREATE TABLE IF NOT EXISTS users (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    name           VARCHAR(100)  NOT NULL,
    email          VARCHAR(150)  NOT NULL UNIQUE,
    password_hash  VARCHAR(255)  NOT NULL,
    role           VARCHAR(20)   NOT NULL DEFAULT 'STUDENT',
    created_at     DATETIME
) ENGINE=InnoDB;

-- ---------- Emergency contacts ----------
CREATE TABLE IF NOT EXISTS contacts (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id        BIGINT        NOT NULL,
    name           VARCHAR(100)  NOT NULL,
    phone          VARCHAR(20)   NOT NULL,
    relationship   VARCHAR(60),
    CONSTRAINT fk_contact_user FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB;
