package com.springmed.springmed.model.dto;

import com.springmed.springmed.model.dto.DadosEndereco;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

import java.time.LocalDate;

public record DadosCadastroMedico(
    @NotBlank String nome,
    @NotBlank @Email String email,
    @NotBlank @Pattern(regexp = "\\d{4,6}/[A-Za-z]{2}", message = "CRM deve ser no formato 12345/SP") String crm,
    @NotBlank @Pattern(regexp = "\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2}|\\d{11}", message = "CPF inválido") String cpf,
    @NotNull LocalDate dataNascimento,
    @NotBlank String telefone,
    @NotBlank String especialidade,
    @NotNull @Valid DadosEndereco endereco
) {
}
