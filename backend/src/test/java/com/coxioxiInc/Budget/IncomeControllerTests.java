package com.coxioxiInc.Budget;

import com.coxioxiInc.Budget.config.SecurityConfig;
import com.coxioxiInc.Budget.controllers.IncomeController;
import com.coxioxiInc.Budget.services.IncomeService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;


@WebMvcTest(controllers = IncomeController.class)
@Import(SecurityConfig.class)
public class IncomeControllerTests {
    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private IncomeService service;

    private UUID USER_ID;
    private String JSON = """
            {
                "source": "Maker Space",
                "amount": 2000,
                "date": "2026-09-15T14:30:45"
            }
            """;

    @BeforeEach
    void generateUserId() {this.USER_ID = UUID.randomUUID();}

    @Test
    void createIncomeWithoutAuthentication () throws Exception{
        mockMvc.perform(
                post("/api/income")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(JSON)
        ).andExpect(status().isUnauthorized());
    }

    @Test
    void createIncomeWithAuthentication() throws Exception {
        mockMvc.perform(
                post("/api/income")
                        .with(user(USER_ID.toString()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(JSON)
        ).andExpect(status().isOk());
    }
}
