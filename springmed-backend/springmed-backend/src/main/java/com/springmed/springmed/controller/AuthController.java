package com.springmed.springmed.controller;

import com.springmed.springmed.model.dto.AuthDtos;
import com.springmed.springmed.service.AuthService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService auth;

    public AuthController(AuthService auth) {
        this.auth = auth;
    }

    @PostMapping("/login")
    public AuthDtos.LoginResposta login(@RequestBody @Valid AuthDtos.Login dados) {
        return auth.entrar(dados.email(), dados.senha());
    }

    @GetMapping("/perfil")
    public AuthDtos.UsuarioPublico perfil(@RequestHeader(value = "Authorization", required = false) String authorization) {
        return AuthService.publico(auth.exigirUsuario(authorization));
    }

    @PutMapping("/senha")
    public ResponseEntity<Void> alterarSenha(@RequestHeader(value = "Authorization", required = false) String authorization,
                                             @RequestBody @Valid AuthDtos.AlterarSenha dados) {
        auth.alterarSenha(auth.exigirUsuario(authorization), dados.senhaAtual(), dados.novaSenha());
        return ResponseEntity.noContent().build();
    }
}
