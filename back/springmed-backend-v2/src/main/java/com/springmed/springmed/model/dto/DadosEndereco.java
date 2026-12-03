package com.springmed.springmed.model.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

/** CEP aceito com ou sem hífen (o app envia com hífen). */
public record DadosEndereco(
    @NotBlank String logradouro,
    @NotBlank String bairro,
    @NotBlank @Pattern(regexp = "\\d{5}-?\\d{3}", message = "CEP deve ter 8 dígitos") String cep,
    @NotBlank String cidade,
    @NotBlank @Pattern(regexp = "[A-Za-z]{2}", message = "UF deve ter 2 letras") String uf,
    String numero,
    String complemento
) {
}
