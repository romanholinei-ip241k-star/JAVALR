package com.lab;

import com.lab.Product;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.ArrayList;
import java.util.List;

@WebServlet("/user/*")
public class UserServlet extends HttpServlet {

    private final ProductDAO productDAO = new ProductDAO();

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
        response.setCharacterEncoding("UTF-8");
        response.setContentType("application/json");
        PrintWriter out = response.getWriter();

        String searchId = request.getParameter("id");
        List<String> jsonItems = new ArrayList<>();

        if (searchId != null && !searchId.trim().isEmpty()) {
            try {
                int id = Integer.parseInt(searchId);
                Product product = productDAO.getProductById(id);
                if (product != null) {
                    jsonItems.add(formatProductToJson(product));
                }
            } catch (NumberFormatException e) {
                // ігнорування некоректного ID
            }
        } else {
            List<Product> allProducts = productDAO.getAllProducts();
            for (Product p : allProducts) {
                jsonItems.add(formatProductToJson(p));
            }
        }

        String jsonArray = "[" + String.join(",", jsonItems) + "]";
        out.print(jsonArray);
        out.flush();
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        request.setCharacterEncoding("UTF-8");
        setCorsHeaders(response);
        response.setCharacterEncoding("UTF-8");
        response.setContentType("application/json");
        PrintWriter out = response.getWriter();

        String name = request.getParameter("name");
        String brand = request.getParameter("brand");
        String category = request.getParameter("category");
        String priceStr = request.getParameter("price");

        if (name != null && brand != null && category != null && priceStr != null) {
            try {
                double price = Double.parseDouble(priceStr);
                boolean success = productDAO.createProduct(name, brand, category, price);
                if (success) {
                    out.print("{\"status\":\"success\", \"message\":\"Товар успішно додано!\"}");
                } else {
                    out.print("{\"status\":\"error\", \"message\":\"Помилка збереження в базу\"}");
                }
            } catch (NumberFormatException e) {
                out.print("{\"status\":\"error\", \"message\":\"Ціна має бути числом!\"}");
            }
        } else {
            out.print("{\"status\":\"error\", \"message\":\"Заповніть всі поля!\"}");
        }
        out.flush();
    }

    @Override
    protected void doPut(HttpServletRequest request, HttpServletResponse response) throws IOException {
        request.setCharacterEncoding("UTF-8");
        setCorsHeaders(response);
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        String idStr = request.getParameter("id");
        String name = request.getParameter("name");
        String brand = request.getParameter("brand");
        String category = request.getParameter("category");
        String priceStr = request.getParameter("price");

        if (idStr != null && name != null && brand != null && category != null && priceStr != null) {
            try {
                int id = Integer.parseInt(idStr);
                double price = Double.parseDouble(priceStr);
                boolean success = productDAO.updateProduct(id, name, brand, category, price);
                if (success) {
                    out.print("{\"status\":\"success\", \"message\":\"Товар оновлено!\"}");
                } else {
                    out.print("{\"status\":\"error\", \"message\":\"Помилка оновлення в базі\"}");
                }
            } catch (NumberFormatException e) {
                out.print("{\"status\":\"error\", \"message\":\"Некоректні числові дані!\"}");
            }
        } else {
            out.print("{\"status\":\"error\", \"message\":\"Заповніть всі поля!\"}");
        }
        out.flush();
    }

    @Override
    protected void doDelete(HttpServletRequest request, HttpServletResponse response) throws IOException {
        setCorsHeaders(response);
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        String idStr = request.getParameter("id");
        if (idStr != null) {
            try {
                int id = Integer.parseInt(idStr);
                boolean success = productDAO.deleteProduct(id);
                if (success) {
                    out.print("{\"status\":\"success\", \"message\":\"Товар видалено!\"}");
                } else {
                    out.print("{\"status\":\"error\", \"message\":\"Помилка видалення в базі\"}");
                }
            } catch (NumberFormatException e) {
                out.print("{\"status\":\"error\", \"message\":\"Некоректний ID!\"}");
            }
        }
        out.flush();
    }

    private String formatProductToJson(Product p) {
        return String.format(
                "{\"id\":%d, \"name\":\"%s\", \"brand\":\"%s\", \"category\":\"%s\", \"price\":%.2f}",
                p.getId(), p.getName(), p.getBrand(), p.getCategory(), p.getPrice()
        );
    }
}