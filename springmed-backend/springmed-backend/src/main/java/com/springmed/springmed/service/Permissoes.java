package com.springmed.springmed.service;

import com.springmed.springmed.exception.RegraNegocioException;
import com.springmed.springmed.model.entity.Usuario;

import org.springframework.http.HttpStatus;

/** Quem pode o quê. Recepção administra o cadastro; médico e paciente só alteram o próprio registro. */
public final class Permissoes {

    private Permissoes() {
    }

    public static boolean ehRecepcao(Usuario u) {
        return "recepcao".equals(u.getPerfil());
    }

    public static void exigirRecepcao(Usuario u) {
        if (!ehRecepcao(u)) throw negado();
    }

    /** Recepção, ou o próprio médico/paciente dono do registro. */
    public static void exigirRecepcaoOuDono(Usuario u, String perfil, Long idRegistro) {
        if (ehRecepcao(u)) return;
        boolean dono = perfil.equals(u.getPerfil())
            && idRegistro != null
            && idRegistro.equals("medico".equals(perfil) ? u.getMedicoId() : u.getPacienteId());
        if (!dono) throw negado();
    }

    public static RegraNegocioException negado() {
        return new RegraNegocioException(HttpStatus.FORBIDDEN, "ACESSO_NEGADO", "Seu perfil não pode fazer esta ação.");
    }
}
