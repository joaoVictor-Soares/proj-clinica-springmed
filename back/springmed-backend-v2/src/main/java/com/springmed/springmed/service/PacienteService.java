package com.springmed.springmed.service;

import com.springmed.springmed.exception.RegraNegocioException;
import com.springmed.springmed.model.dto.DadosAtualizacaoPaciente;
import com.springmed.springmed.model.dto.DadosCadastroPaciente;
import com.springmed.springmed.model.dto.DadosPaciente;
import com.springmed.springmed.model.entity.Consulta;
import com.springmed.springmed.model.entity.Paciente;
import com.springmed.springmed.model.entity.Usuario;
import com.springmed.springmed.repository.ConsultaRepository;
import com.springmed.springmed.repository.PacienteRepository;
import com.springmed.springmed.util.Formatos;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class PacienteService {

    private final PacienteRepository pacientes;
    private final ConsultaRepository consultas;

    public PacienteService(PacienteRepository pacientes, ConsultaRepository consultas) {
        this.pacientes = pacientes;
        this.consultas = consultas;
    }

    /** Recepção: todos. Médico: só os que têm consulta com ele. Paciente: só o próprio registro. */
    @Transactional(readOnly = true)
    public List<DadosPaciente> listar(Usuario usuario) {
        if (Permissoes.ehRecepcao(usuario)) {
            return pacientes.findAllByAtivoTrueOrderByNomeAsc().stream().map(DadosPaciente::de).toList();
        }
        if ("medico".equals(usuario.getPerfil()) && usuario.getMedicoId() != null) {
            Set<Long> ids = consultas.findAllByMedicoId(usuario.getMedicoId()).stream()
                .map(Consulta::getPacienteId).collect(Collectors.toSet());
            return pacientes.findAllByAtivoTrueOrderByNomeAsc().stream()
                .filter(p -> ids.contains(p.getId()))
                .sorted(Comparator.comparing(Paciente::getNome))
                .map(DadosPaciente::de).toList();
        }
        if ("paciente".equals(usuario.getPerfil()) && usuario.getPacienteId() != null) {
            return pacientes.findById(usuario.getPacienteId()).filter(Paciente::isAtivo)
                .map(p -> List.of(DadosPaciente.de(p))).orElse(List.of());
        }
        return List.of();
    }

    @Transactional(readOnly = true)
    public DadosPaciente buscar(Usuario usuario, Long id) {
        Paciente p = ativo(id);
        if (!Permissoes.ehRecepcao(usuario) && !podeVer(usuario, id)) {
            throw new RegraNegocioException(HttpStatus.NOT_FOUND, "NAO_ENCONTRADO", "Paciente não encontrado.");
        }
        return DadosPaciente.de(p);
    }

    @Transactional
    public DadosPaciente criar(Usuario usuario, DadosCadastroPaciente dados) {
        Permissoes.exigirRecepcao(usuario);
        MedicoService.validarCpf(dados.cpf());
        MedicoService.validarDataNascimento(dados.dataNascimento());
        if (pacientes.existsByEmailIgnoreCase(dados.email().trim())) {
            throw new RegraNegocioException(HttpStatus.CONFLICT, "DADO_DUPLICADO", "Já existe um paciente com este e-mail.");
        }
        if (pacientes.existsByCpf(Formatos.cpf(dados.cpf()))) {
            throw new RegraNegocioException(HttpStatus.CONFLICT, "DADO_DUPLICADO", "Já existe um paciente com este CPF.");
        }
        return DadosPaciente.de(pacientes.save(new Paciente(dados)));
    }

    @Transactional
    public DadosPaciente atualizar(Usuario usuario, Long id, DadosAtualizacaoPaciente dados) {
        Permissoes.exigirRecepcaoOuDono(usuario, "paciente", id);
        Paciente p = ativo(id);
        if (dados.cpf() != null) MedicoService.validarCpf(dados.cpf());
        if (dados.dataNascimento() != null) MedicoService.validarDataNascimento(dados.dataNascimento());
        p.atualizarInformacoes(dados);
        return DadosPaciente.de(p);
    }

    @Transactional
    public void excluir(Usuario usuario, Long id) {
        Permissoes.exigirRecepcao(usuario);
        Paciente p = ativo(id);
        long agendadas = consultas.countByPacienteIdAndStatus(id, Consulta.AGENDADA);
        if (agendadas > 0) {
            throw new RegraNegocioException(HttpStatus.CONFLICT, "TEM_CONSULTAS",
                "Este paciente tem " + agendadas + " consulta(s) agendada(s). Cancele-as antes de excluir.");
        }
        p.excluir();
    }

    private boolean podeVer(Usuario usuario, Long pacienteId) {
        if ("paciente".equals(usuario.getPerfil())) return pacienteId.equals(usuario.getPacienteId());
        if ("medico".equals(usuario.getPerfil()) && usuario.getMedicoId() != null) {
            return consultas.findAllByMedicoId(usuario.getMedicoId()).stream()
                .anyMatch(c -> pacienteId.equals(c.getPacienteId()));
        }
        return false;
    }

    Paciente ativo(Long id) {
        return pacientes.findById(id).filter(Paciente::isAtivo)
            .orElseThrow(() -> new RegraNegocioException(HttpStatus.NOT_FOUND, "NAO_ENCONTRADO", "Paciente não encontrado."));
    }
}
