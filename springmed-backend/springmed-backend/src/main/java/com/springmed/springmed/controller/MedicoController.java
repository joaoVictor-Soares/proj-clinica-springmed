package com.springmed.springmed.controller;

import com.springmed.springmed.model.dto.DadosAtualizacaoMedico;
import com.springmed.springmed.model.dto.DadosCadastroMedico;
import com.springmed.springmed.model.dto.DadosMedico;
import com.springmed.springmed.service.AuthService;
import com.springmed.springmed.service.MedicoService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/medicos")
public class MedicoController {

    private final MedicoService medicos;
    private final AuthService auth;

    public MedicoController(MedicoService medicos, AuthService auth) {
        this.medicos = medicos;
        this.auth = auth;
    }

    @GetMapping
    public List<DadosMedico> listar(@RequestHeader(value = "Authorization", required = false) String authorization) {
        auth.exigirUsuario(authorization);
        return medicos.listar();
    }

    @GetMapping("/{id}")
    public DadosMedico buscar(@RequestHeader(value = "Authorization", required = false) String authorization, @PathVariable Long id) {
        auth.exigirUsuario(authorization);
        return medicos.buscar(id);
    }

    @PostMapping
    public ResponseEntity<DadosMedico> criar(@RequestHeader(value = "Authorization", required = false) String authorization,
                                             @RequestBody @Valid DadosCadastroMedico dados) {
        DadosMedico criado = medicos.criar(auth.exigirUsuario(authorization), dados);
        return ResponseEntity.status(HttpStatus.CREATED).body(criado);
    }

    @PutMapping("/{id}")
    public DadosMedico atualizar(@RequestHeader(value = "Authorization", required = false) String authorization,
                                 @PathVariable Long id, @RequestBody @Valid DadosAtualizacaoMedico dados) {
        return medicos.atualizar(auth.exigirUsuario(authorization), id, dados);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@RequestHeader(value = "Authorization", required = false) String authorization, @PathVariable Long id) {
        medicos.excluir(auth.exigirUsuario(authorization), id);
        return ResponseEntity.noContent().build();
    }
}
