package com.lab;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.Cookie;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import java.io.IOException;
import java.io.PrintWriter;

@WebServlet("/user/*")
public class UserServlet extends HttpServlet {

    private void setCorsHeaders(HttpServletResponse response) {
        response.setHeader("Access-Control-Allow-Origin", "http://localhost:3000");
        response.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        response.setHeader("Access-Control-Allow-Headers", "Content-Type");
        response.setHeader("Access-Control-Allow-Credentials", "true");
    }

    @Override
    protected void doOptions(HttpServletRequest request, HttpServletResponse response) {
        setCorsHeaders(response);
        response.setStatus(HttpServletResponse.SC_OK);
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        setCorsHeaders(response);

        String jsonArray = DatabaseManager.getAllProductsAsJson();

        response.setCharacterEncoding("UTF-8");
        response.setContentType("application/json");

        PrintWriter out = response.getWriter();
        out.print(jsonArray);
        out.flush();
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        request.setCharacterEncoding("UTF-8");
        setCorsHeaders(response);

        // Витягуємо дані, які надіслав React
        String name = request.getParameter("name");
        String brand = request.getParameter("brand");
        String category = request.getParameter("category");
        String priceStr = request.getParameter("price");

        response.setCharacterEncoding("UTF-8");
        response.setContentType("application/json");
        java.io.PrintWriter out = response.getWriter();

        // Перевіряємо, чи всі поля заповнені
        if (name != null && brand != null && category != null && priceStr != null) {
            try {
                double price = Double.parseDouble(priceStr);
                boolean success = DatabaseManager.addProduct(name, brand, category, price);

                if (success) {
                    out.print("{\"status\":\"success\", \"message\":\"Товар успішно додано!\"}");
                } else {
                    out.print("{\"status\":\"error\", \"message\":\"Помилка збереження в базу\"}");
                }
            } catch (NumberFormatException e) {
                out.print("{\"status\":\"error\", \"message\":\"Ціна має бути числовим значенням!\"}");
            }
        } else {
            out.print("{\"status\":\"error\", \"message\":\"Заповніть всі поля!\"}");
        }
        out.flush();
    }
}