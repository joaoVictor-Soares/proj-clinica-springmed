package com.springmed.springmed.controller;

import com.springmed.springmed.model.dto.ConsultaDtos;
import com.springmed.springmed.service.AuthService;
import com.springmed.springmed.service.ConsultaService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/consultas")
public class ConsultaController {

    private final ConsultaService consultas;
    private final AuthService auth;

    public ConsultaController(ConsultaService consultas, AuthService auth) {
        this.consultas = consultas;
        this.auth = auth;
    }

    @GetMapping
    public List<ConsultaDtos.Detalhe> listar(@RequestHeader(value = "Authorization", required = false) String authorization) {
        return consultas.listar(auth.exigirUsuario(authorization));
    }

    /** Horários livres do médico numa data (AAAA-MM-DD), já descontando conflitos. */
    @GetMapping("/horarios-livres")
    public List<String> horariosLivres(@RequestHeader(value = "Authorization", required = false) String authorization,
                                       @RequestParam Long medicoId,
                                       @RequestParam(required = false) Long pacienteId,
                                       @RequestParam String data,
                                       @RequestParam(required = false) Long ignorarId) {
        return consultas.horariosLivres(auth.exigirUsuario(authorization), medicoId, pacienteId, data, ignorarId);
    }

    @GetMapping("/{id}")
    public ConsultaDtos.Detalhe buscar(@RequestHeader(value = "Authorization", required = false) String authorization, @PathVariable Long id) {
        return consultas.buscar(auth.exigirUsuario(authorization), id);
    }

    @PostMapping
    public ResponseEntity<ConsultaDtos.Detalhe> agendar(@RequestHeader(value = "Authorization", required = false) String authorization,
                                                        @RequestBody ConsultaDtos.Agendamento dados) {
        return ResponseEntity.status(HttpStatus.CREATED).body(consultas.agendar(auth.exigirUsuario(authorization), dados));
    }

    @PutMapping("/{id}")
    public ConsultaDtos.Detalhe remarcar(@RequestHeader(value = "Authorization", required = false) String authorization,
                                         @PathVariable Long id, @RequestBody ConsultaDtos.Remarcacao dados) {
        return consultas.remarcar(auth.exigirUsuario(authorization), id, dados);
    }

    @PatchMapping("/{id}/cancelamento")
    public ConsultaDtos.Detalhe cancelar(@RequestHeader(value = "Authorization", required = false) String authorization, @PathVariable Long id) {
        return consultas.cancelar(auth.exigirUsuario(authorization), id);
    }
}
