package com.springmed.springmed.service;

import com.springmed.springmed.exception.RegraNegocioException;
import com.springmed.springmed.model.dto.AuthDtos;
import com.springmed.springmed.model.entity.Sessao;
import com.springmed.springmed.model.entity.Usuario;
import com.springmed.springmed.repository.SessaoRepository;
import com.springmed.springmed.repository.UsuarioRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class AuthService {

    public static final int MINIMO_SENHA = 6;

    private final UsuarioRepository usuarios;
    private final SessaoRepository sessoes;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public AuthService(UsuarioRepository usuarios, SessaoRepository sessoes) {
        this.usuarios = usuarios;
        this.sessoes = sessoes;
    }

    public BCryptPasswordEncoder encoder() {
        return encoder;
    }

    @Transactional
    public AuthDtos.LoginResposta entrar(String email, String senha) {
        Usuario usuario = usuarios.findByEmailIgnoreCase(email == null ? "" : email.trim())
            .orElseThrow(AuthService::credenciaisInvalidas);
        if (senha == null || !encoder.matches(senha, usuario.getSenhaHash())) {
            throw credenciaisInvalidas();
        }
        String token = UUID.randomUUID().toString().replace("-", "") + UUID.randomUUID().toString().replace("-", "");
        sessoes.save(new Sessao(token, usuario.getId(), LocalDateTime.now()));
        return new AuthDtos.LoginResposta(token, publico(usuario));
    }

    /** Valida o header "Authorization: Bearer <token>" e devolve o usuário dono da sessão. */
    public Usuario exigirUsuario(String authorization) {
        if (authorization == null || !authorization.startsWith("Bearer ")) throw sessaoInvalida();
        String token = authorization.substring(7).trim();
        Sessao sessao = sessoes.findById(token).orElseThrow(AuthService::sessaoInvalida);
        return usuarios.findById(sessao.getUsuarioId()).orElseThrow(AuthService::sessaoInvalida);
    }

    @Transactional
    public void alterarSenha(Usuario usuario, String senhaAtual, String novaSenha) {
        if (senhaAtual == null || !encoder.matches(senhaAtual, usuario.getSenhaHash())) {
            throw new RegraNegocioException(HttpStatus.BAD_REQUEST, "SENHA_ATUAL_INCORRETA", "A senha atual está incorreta.");
        }
        if (novaSenha == null || novaSenha.length() < MINIMO_SENHA) {
            throw new RegraNegocioException(HttpStatus.BAD_REQUEST, "SENHA_CURTA",
                "A nova senha precisa ter pelo menos " + MINIMO_SENHA + " caracteres.");
        }
        if (novaSenha.equals(senhaAtual)) {
            throw new RegraNegocioException(HttpStatus.BAD_REQUEST, "SENHA_IGUAL", "A nova senha precisa ser diferente da atual.");
        }
        usuario.setSenhaHash(encoder.encode(novaSenha));
        usuarios.save(usuario);
    }

    public static AuthDtos.UsuarioPublico publico(Usuario u) {
        return new AuthDtos.UsuarioPublico(u.getId(), u.getNome(), u.getPerfil(), u.getMedicoId(), u.getPacienteId());
    }

    private static RegraNegocioException credenciaisInvalidas() {
        return new RegraNegocioException(HttpStatus.UNAUTHORIZED, "CREDENCIAIS_INVALIDAS", "E-mail ou senha inválidos");
    }

    private static RegraNegocioException sessaoInvalida() {
        return new RegraNegocioException(HttpStatus.UNAUTHORIZED, "SESSAO_INVALIDA", "Sua sessão expirou.");
    }
}
