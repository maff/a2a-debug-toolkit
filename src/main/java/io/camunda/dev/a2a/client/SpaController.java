package io.camunda.dev.a2a.client;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaController {
    @GetMapping({"/", "/chat"})
    public String forward() {
        return "forward:/index.html";
    }
}
