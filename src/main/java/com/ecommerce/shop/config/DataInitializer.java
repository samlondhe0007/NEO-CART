package com.ecommerce.shop.config;

import com.ecommerce.shop.entity.*;
import com.ecommerce.shop.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        seedUsers();
        seedCategoriesAndProducts();
    }

    private void seedUsers() {
        if (userRepository.findByEmail("admin@shop.com").isEmpty()) {
            User admin = new User(
                    "System Admin",
                    "admin@shop.com",
                    passwordEncoder.encode("admin123"),
                    Role.ROLE_ADMIN
            );
            userRepository.save(admin);
            System.out.println(">>> Seeded Admin Account: admin@shop.com / admin123");
        }

        if (userRepository.findByEmail("user@shop.com").isEmpty()) {
            User customer = new User(
                    "John Doe",
                    "user@shop.com",
                    passwordEncoder.encode("user123"),
                    Role.ROLE_CUSTOMER
            );
            userRepository.save(customer);
            System.out.println(">>> Seeded Customer Account: user@shop.com / user123");
        }
    }

    private void seedCategoriesAndProducts() {
        if (categoryRepository.count() > 0) {
            return;
        }

        Category electronics = categoryRepository.save(new Category(
                "Electronics",
                "High-performance gadgets, smartphones, and accessories.",
                "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=600&q=80"
        ));

        Category fashion = categoryRepository.save(new Category(
                "Fashion & Apparel",
                "Trendy apparel, footwear, and designer accessories.",
                "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=600&q=80"
        ));

        Category home = categoryRepository.save(new Category(
                "Home & Living",
                "Modern furniture, decor, and smart kitchen appliances.",
                "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80"
        ));

        Category gaming = categoryRepository.save(new Category(
                "Gaming Gear",
                "Pro-tier gaming peripherals, gear, and audio.",
                "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=600&q=80"
        ));

        // Seed Products
        productRepository.save(new Product(
                "UltraBook Pro 15",
                "Thin & powerful laptop with M3 chip, 16GB RAM, 512GB SSD and 120Hz Retina Display.",
                new BigDecimal("1299.99"),
                25,
                "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80",
                electronics
        ));

        productRepository.save(new Product(
                "Wireless Noise-Canceling Headphones",
                "Premium over-ear headphones with 40-hour battery life and spatial audio.",
                new BigDecimal("249.50"),
                40,
                "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
                electronics
        ));

        productRepository.save(new Product(
                "Aura Smart Watch Series 7",
                "Fitness tracker, AMOLED display, ECG monitor, and water resistance up to 50m.",
                new BigDecimal("199.99"),
                30,
                "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
                electronics
        ));

        productRepository.save(new Product(
                "Minimalist Leather Jacket",
                "Handcrafted genuine lambskin leather jacket with premium metal zippers.",
                new BigDecimal("189.00"),
                15,
                "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80",
                fashion
        ));

        productRepository.save(new Product(
                "Urban Runner Sneakers",
                "Lightweight breathable mesh running shoes with responsive foam cushioning.",
                new BigDecimal("89.95"),
                50,
                "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
                fashion
        ));

        productRepository.save(new Product(
                "Barista Espresso Machine",
                "15-bar Italian pressure pump espresso maker with integrated milk frother.",
                new BigDecimal("299.00"),
                12,
                "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=800&q=80",
                home
        ));

        productRepository.save(new Product(
                "Mechanical RGB Gaming Keyboard",
                "Hot-swappable mechanical switches, custom keycaps, and customizable RGB backlight.",
                new BigDecimal("119.99"),
                35,
                "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80",
                gaming
        ));

        productRepository.save(new Product(
                "Ergonomic Gaming Mouse",
                "26,000 DPI optical sensor, ultra-lightweight design, and programmable macro buttons.",
                new BigDecimal("69.99"),
                45,
                "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=800&q=80",
                gaming
        ));
        productRepository.save(new Product(
                "shubham",
                 "free to sell",
                 new BigDecimal("50"),
                  50,
                  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRuB9EoI8Bxcz3pZ04JUYvnpeXYRJT3PYE7x7bgv8KNqw&s=10",
                   gaming));

        System.out.println(">>> Seeded 4 Categories and 8 Sample Products");
    }
}
