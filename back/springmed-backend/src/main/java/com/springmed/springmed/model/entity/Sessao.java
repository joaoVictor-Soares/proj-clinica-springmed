package com.springmed.springmed.model.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/** Token opaco de sessão. Não é JWT: é validado consultando esta tabela. */
@Entity
@Table(name = "sessoes")
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class Sessao {

    @Id
    private String token;

    private Long usuarioId;
    private LocalDateTime criadaEm;
}
