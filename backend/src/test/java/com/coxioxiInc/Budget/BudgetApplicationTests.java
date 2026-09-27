package com.coxioxiInc.Budget;

import com.coxioxiInc.Budget.controllers.CategoryController;
import com.coxioxiInc.Budget.services.CategoryService;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MockMvc;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvcBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

@WebMvcTest(CategoryController.class)
@SpringBootTest
class BudgetApplicationTests {

    @Autowired private MockMvc mockMvc;

    @BeforeEach
    void setup() {

    }

	@Test
	public void testCreateCategory() {


    }

}
