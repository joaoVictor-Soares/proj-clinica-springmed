package com.springmed.springmed.model.dto;

import com.springmed.springmed.model.dto.DadosEndereco;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

import java.time.LocalDate;

public record DadosCadastroPaciente(
    @NotBlank String nome,
    @NotBlank @Email String email,
    @NotBlank @Pattern(regexp = "\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2}|\\d{11}", message = "CPF inválido") String cpf,
    @NotNull LocalDate dataNascimento,
    @NotBlank String telefone,
    @Valid DadosEndereco endereco
) {
}
