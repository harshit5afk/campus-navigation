package com.campus.navigation.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Serves floor plan images from the frontend assets directory.
 * URLs like /floor-plans/block-a-ground.svg will resolve to the static files.
 */
@Configuration
public class StaticResourceConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/floor-plans/**")
                .addResourceLocations("classpath:/static/floor-plans/",
                        "file:../frontend/assets/floor-plans/");
    }
}
