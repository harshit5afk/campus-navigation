package com.campus.navigation.config;

import com.campus.navigation.exception.UnauthorizedException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

/**
 * Guards the write endpoints. The admin page sends the key it was given at
 * login in an X-Admin-Key header; read endpoints stay open to everyone.
 */
@Component
public class AdminKeyInterceptor implements HandlerInterceptor {

    @Value("${app.admin.key}")
    private String adminKey;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        String method = request.getMethod();

        boolean isWrite = "POST".equals(method) || "PUT".equals(method) || "DELETE".equals(method);
        if (!isWrite) {
            return true;
        }

        String provided = request.getHeader("X-Admin-Key");
        if (provided == null || !provided.equals(adminKey)) {
            throw new UnauthorizedException("Admin key missing or incorrect");
        }
        return true;
    }
}
