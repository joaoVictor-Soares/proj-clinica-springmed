package com.springmed.springmed;

import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@Disabled("Sobe o contexto completo e exige MySQL com DB_SENHA definida. Rode manualmente quando o banco estiver disponível.")
@SpringBootTest
class SpringmedApplicationTests {

	@Test
	void contextLoads() {
	}

}
