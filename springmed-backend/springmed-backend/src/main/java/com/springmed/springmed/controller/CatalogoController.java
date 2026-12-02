package com.springmed.springmed.controller;

import com.springmed.springmed.model.dto.CatalogoDtos;
import com.springmed.springmed.service.AuthService;
import com.springmed.springmed.service.CatalogoService;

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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Especialidades, horários e clínicas. Leitura para qualquer usuário autenticado; escrita só da recepção. */
@RestController
@RequestMapping("/api")
public class CatalogoController {

    private final CatalogoService catalogo;
    private final AuthService auth;

    public CatalogoController(CatalogoService catalogo, AuthService auth) {
        this.catalogo = catalogo;
        this.auth = auth;
    }

    // ---------- especialidades ----------

    @GetMapping("/especialidades")
    public List<CatalogoDtos.EspecialidadeDto> especialidades(@RequestHeader(value = "Authorization", required = false) String authorization) {
        auth.exigirUsuario(authorization);
        return catalogo.listarEspecialidades();
    }

    @PostMapping("/especialidades")
    public ResponseEntity<CatalogoDtos.EspecialidadeDto> criarEspecialidade(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody CatalogoDtos.EspecialidadeDto dados) {
        return ResponseEntity.status(HttpStatus.CREATED).body(catalogo.criarEspecialidade(auth.exigirUsuario(authorization), dados.nome()));
    }

    @PutMapping("/especialidades/{id}")
    public CatalogoDtos.EspecialidadeDto atualizarEspecialidade(@RequestHeader(value = "Authorization", required = false) String authorization,
                                                                @PathVariable Long id, @RequestBody CatalogoDtos.EspecialidadeDto dados) {
        return catalogo.atualizarEspecialidade(auth.exigirUsuario(authorization), id, dados.nome());
    }

    @DeleteMapping("/especialidades/{id}")
    public ResponseEntity<Void> excluirEspecialidade(@RequestHeader(value = "Authorization", required = false) String authorization, @PathVariable Long id) {
        catalogo.excluirEspecialidade(auth.exigirUsuario(authorization), id);
        return ResponseEntity.noContent().build();
    }

    // ---------- horários ----------

    @GetMapping("/horarios")
    public List<CatalogoDtos.HorarioDto> horarios(@RequestHeader(value = "Authorization", required = false) String authorization,
                                                  @RequestParam(required = false) Long medicoId) {
        auth.exigirUsuario(authorization);
        return catalogo.listarHorarios(medicoId);
    }

    @PostMapping("/horarios")
    public ResponseEntity<CatalogoDtos.HorarioDto> criarHorario(@RequestHeader(value = "Authorization", required = false) String authorization,
                                                                @RequestBody CatalogoDtos.HorarioDto dados) {
        return ResponseEntity.status(HttpStatus.CREATED).body(catalogo.criarHorario(auth.exigirUsuario(authorization), dados));
    }

    @PutMapping("/horarios/{id}")
    public CatalogoDtos.HorarioDto atualizarHorario(@RequestHeader(value = "Authorization", required = false) String authorization,
                                                    @PathVariable Long id, @RequestBody CatalogoDtos.HorarioDto dados) {
        return catalogo.atualizarHorario(auth.exigirUsuario(authorization), id, dados);
    }

    @DeleteMapping("/horarios/{id}")
    public ResponseEntity<Void> excluirHorario(@RequestHeader(value = "Authorization", required = false) String authorization, @PathVariable Long id) {
        catalogo.excluirHorario(auth.exigirUsuario(authorization), id);
        return ResponseEntity.noContent().build();
    }

    // ---------- clínicas ----------

    @GetMapping("/clinicas")
    public List<CatalogoDtos.ClinicaDto> clinicas(@RequestHeader(value = "Authorization", required = false) String authorization) {
        auth.exigirUsuario(authorization);
        return catalogo.listarClinicas();
    }
}
