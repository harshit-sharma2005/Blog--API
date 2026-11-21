package com.harshit.blogapi.config;

import com.harshit.blogapi.model.Category;
import com.harshit.blogapi.model.role.Role;
import com.harshit.blogapi.model.role.RoleName;
import com.harshit.blogapi.repository.CategoryRepository;
import com.harshit.blogapi.repository.RoleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class RoleSeeder implements CommandLineRunner {

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Override
    public void run(String... args) throws Exception {
        if (roleRepository.count() == 0) {
            roleRepository.save(new Role(RoleName.ROLE_ADMIN));
            roleRepository.save(new Role(RoleName.ROLE_USER));
        }

        if (categoryRepository.count() == 0) {
            categoryRepository.save(new Category("Technology"));
            categoryRepository.save(new Category("Design"));
            categoryRepository.save(new Category("Engineering"));
            categoryRepository.save(new Category("Culture"));
            categoryRepository.save(new Category("Lifestyle"));
        }
    }
}

