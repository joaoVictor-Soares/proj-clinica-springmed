package com.springmed.springmed.controller;

import com.springmed.springmed.model.dto.DadosAtualizacaoPaciente;
import com.springmed.springmed.model.dto.DadosCadastroPaciente;
import com.springmed.springmed.model.dto.DadosPaciente;
import com.springmed.springmed.service.AuthService;
import com.springmed.springmed.service.PacienteService;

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
@RequestMapping("/api/pacientes")
public class PacienteController {

    private final PacienteService pacientes;
    private final AuthService auth;

    public PacienteController(PacienteService pacientes, AuthService auth) {
        this.pacientes = pacientes;
        this.auth = auth;
    }

    @GetMapping
    public List<DadosPaciente> listar(@RequestHeader(value = "Authorization", required = false) String authorization) {
        return pacientes.listar(auth.exigirUsuario(authorization));
    }

    @GetMapping("/{id}")
    public DadosPaciente buscar(@RequestHeader(value = "Authorization", required = false) String authorization, @PathVariable Long id) {
        return pacientes.buscar(auth.exigirUsuario(authorization), id);
    }

    @PostMapping
    public ResponseEntity<DadosPaciente> criar(@RequestHeader(value = "Authorization", required = false) String authorization,
                                               @RequestBody @Valid DadosCadastroPaciente dados) {
        DadosPaciente criado = pacientes.criar(auth.exigirUsuario(authorization), dados);
        return ResponseEntity.status(HttpStatus.CREATED).body(criado);
    }

    @PutMapping("/{id}")
    public DadosPaciente atualizar(@RequestHeader(value = "Authorization", required = false) String authorization,
                                   @PathVariable Long id, @RequestBody @Valid DadosAtualizacaoPaciente dados) {
        return pacientes.atualizar(auth.exigirUsuario(authorization), id, dados);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@RequestHeader(value = "Authorization", required = false) String authorization, @PathVariable Long id) {
        pacientes.excluir(auth.exigirUsuario(authorization), id);
        return ResponseEntity.noContent().build();
    }
}
