package com.springmed.springmed.model.dto;

import com.springmed.springmed.model.dto.DadosEndereco;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Pattern;

import java.time.LocalDate;

/** Campos opcionais: só o que vier preenchido é alterado. E-mail, CRM e especialidade não mudam por aqui. */
public record DadosAtualizacaoMedico(
    String nome,
    @Pattern(regexp = "\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2}|\\d{11}", message = "CPF inválido") String cpf,
    LocalDate dataNascimento,
    String telefone,
    @Valid DadosEndereco endereco
) {
}
