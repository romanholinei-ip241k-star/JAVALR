package com.lab;

public class DatabaseManager {

    private static final String URL = "jdbc:mysql://localhost:3306/ProductDB?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true";
    private static final String USER = "root";
    private static final String PASSWORD = "Root_Pass123!";

    static {
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
        } catch (ClassNotFoundException e) {
            e.printStackTrace();
        }
    }

    public static String getAllProductsAsJson() {
        String query = "SELECT * FROM products";
        java.util.List<String> jsonItems = new java.util.ArrayList<>();

        try (java.sql.Connection conn = java.sql.DriverManager.getConnection(URL, USER, PASSWORD);
             java.sql.PreparedStatement ps = conn.prepareStatement(query);
             java.sql.ResultSet rs = ps.executeQuery()) {

            while (rs.next()) {
                int id = rs.getInt("id");
                String name = rs.getString("name");
                String brand = rs.getString("brand");
                String category = rs.getString("category");
                double price = rs.getDouble("price");

                String jsonObject = String.format(
                        "{\"id\":%d, \"name\":\"%s\", \"brand\":\"%s\", \"category\":\"%s\", \"price\":%.2f}",
                        id, name, brand, category, price
                );
                jsonItems.add(jsonObject);
            }
        } catch (java.sql.SQLException e) {
            e.printStackTrace();
            return "[]";
        }

        return "[" + String.join(",", jsonItems) + "]";
    }

    public static boolean addProduct(String name, String brand, String category, double price) {
        String query = "INSERT INTO products (name, brand, category, price) VALUES (?, ?, ?, ?)";

        try (java.sql.Connection conn = java.sql.DriverManager.getConnection(URL, USER, PASSWORD);
             java.sql.PreparedStatement ps = conn.prepareStatement(query)) {

            ps.setString(1, name);
            ps.setString(2, brand);
            ps.setString(3, category);
            ps.setDouble(4, price);

            int rowsAffected = ps.executeUpdate();
            return rowsAffected > 0;

        } catch (java.sql.SQLException e) {
            e.printStackTrace();
            return false;
        }
    }
}
