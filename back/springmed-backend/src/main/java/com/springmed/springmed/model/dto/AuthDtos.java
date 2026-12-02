package com.springmed.springmed.model.dto;

import jakarta.validation.constraints.NotBlank;

public final class AuthDtos {

    private AuthDtos() {
    }

    public record Login(@NotBlank String email, @NotBlank String senha) {
    }

    public record UsuarioPublico(Long id, String nome, String perfil, Long medicoId, Long pacienteId) {
    }

    public record LoginResposta(String token, UsuarioPublico usuario) {
    }

    public record AlterarSenha(@NotBlank String senhaAtual, @NotBlank String novaSenha) {
    }
}
