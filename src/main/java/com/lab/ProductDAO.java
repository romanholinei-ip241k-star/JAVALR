package com.lab;

import com.lab.Product;
import javax.naming.InitialContext;
import javax.naming.NamingException;
import javax.sql.DataSource;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class ProductDAO {

    private DataSource getDataSource() throws NamingException {
        InitialContext ctx = new InitialContext();
        return (DataSource) ctx.lookup("java:comp/env/jdbc/UserDB");
    }

    // CREATE
    public boolean createProduct(String name, String brand, String category, double price) {
        String query = "INSERT INTO products (name, brand, category, price) VALUES (?, ?, ?, ?)";
        try (Connection conn = getDataSource().getConnection()) {
            conn.setAutoCommit(false);
            try (PreparedStatement ps = conn.prepareStatement(query)) {
                ps.setString(1, name);
                ps.setString(2, brand);
                ps.setString(3, category);
                ps.setDouble(4, price);
                int rowsAffected = ps.executeUpdate();
                conn.commit();
                return rowsAffected > 0;
            } catch (SQLException e) {
                conn.rollback();
                e.printStackTrace();
            }
        } catch (SQLException | NamingException e) {
            e.printStackTrace();
        }
        return false;
    }

    // READ SINGLE
    public Product getProductById(int id) {
        String query = "SELECT * FROM products WHERE id = ?";
        try (Connection conn = getDataSource().getConnection();
             PreparedStatement ps = conn.prepareStatement(query)) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return new Product(
                            rs.getInt("id"),
                            rs.getString("name"),
                            rs.getString("brand"),
                            rs.getString("category"),
                            rs.getDouble("price")
                    );
                }
            }
        } catch (SQLException | NamingException e) {
            e.printStackTrace();
        }
        return null;
    }

    // READ ALL
    public List<Product> getAllProducts() {
        List<Product> products = new ArrayList<>();
        String query = "SELECT * FROM products";
        try (Connection conn = getDataSource().getConnection();
             PreparedStatement ps = conn.prepareStatement(query);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                products.add(new Product(
                        rs.getInt("id"),
                        rs.getString("name"),
                        rs.getString("brand"),
                        rs.getString("category"),
                        rs.getDouble("price")
                ));
            }
        } catch (SQLException | NamingException e) {
            e.printStackTrace();
        }
        return products;
    }

    // UPDATE
    public boolean updateProduct(int id, String newName, String newBrand, String newCategory, double newPrice) {
        String query = "UPDATE products SET name = ?, brand = ?, category = ?, price = ? WHERE id = ?";
        try (Connection conn = getDataSource().getConnection()) {
            conn.setAutoCommit(false);
            try (PreparedStatement ps = conn.prepareStatement(query)) {
                ps.setString(1, newName);
                ps.setString(2, newBrand);
                ps.setString(3, newCategory);
                ps.setDouble(4, newPrice);
                ps.setInt(5, id);
                int rowsAffected = ps.executeUpdate();
                conn.commit();
                return rowsAffected > 0;
            } catch (SQLException e) {
                conn.rollback();
                e.printStackTrace();
            }
        } catch (SQLException | NamingException e) {
            e.printStackTrace();
        }
        return false;
    }

    // DELETE
    public boolean deleteProduct(int id) {
        String query = "DELETE FROM products WHERE id = ?";
        try (Connection conn = getDataSource().getConnection()) {
            conn.setAutoCommit(false);
            try (PreparedStatement ps = conn.prepareStatement(query)) {
                ps.setInt(1, id);
                int rowsAffected = ps.executeUpdate();
                conn.commit();
                return rowsAffected > 0;
            } catch (SQLException e) {
                conn.rollback();
                e.printStackTrace();
            }
        } catch (SQLException | NamingException e) {
            e.printStackTrace();
        }
        return false;
    }
}