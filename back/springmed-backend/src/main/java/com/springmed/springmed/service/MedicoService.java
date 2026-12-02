package com.springmed.springmed.service;

import com.springmed.springmed.exception.RegraNegocioException;
import com.springmed.springmed.model.dto.DadosAtualizacaoMedico;
import com.springmed.springmed.model.dto.DadosCadastroMedico;
import com.springmed.springmed.model.dto.DadosMedico;
import com.springmed.springmed.model.entity.Medico;
import com.springmed.springmed.model.entity.Usuario;
import com.springmed.springmed.repository.ConsultaRepository;
import com.springmed.springmed.repository.EspecialidadeRepository;
import com.springmed.springmed.repository.MedicoRepository;
import com.springmed.springmed.util.Formatos;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class MedicoService {

    private final MedicoRepository medicos;
    private final EspecialidadeRepository especialidades;
    private final ConsultaRepository consultas;

    public MedicoService(MedicoRepository medicos, EspecialidadeRepository especialidades, ConsultaRepository consultas) {
        this.medicos = medicos;
        this.especialidades = especialidades;
        this.consultas = consultas;
    }

    @Transactional(readOnly = true)
    public List<DadosMedico> listar() {
        return medicos.findAllByAtivoTrueOrderByNomeAsc().stream().map(DadosMedico::de).toList();
    }

    @Transactional(readOnly = true)
    public DadosMedico buscar(Long id) {
        return DadosMedico.de(ativo(id));
    }

    @Transactional
    public DadosMedico criar(Usuario usuario, DadosCadastroMedico dados) {
        Permissoes.exigirRecepcao(usuario);
        validarCpf(dados.cpf());
        validarDataNascimento(dados.dataNascimento());
        if (especialidades.findByNome(dados.especialidade().trim()).isEmpty()) {
            throw new RegraNegocioException(HttpStatus.BAD_REQUEST, "ESPECIALIDADE_INVALIDA", "Especialidade não cadastrada.");
        }
        if (medicos.existsByEmailIgnoreCase(dados.email().trim())) {
            throw new RegraNegocioException(HttpStatus.CONFLICT, "DADO_DUPLICADO", "Já existe um médico com este e-mail.");
        }
        if (medicos.existsByCrm(Formatos.crm(dados.crm()))) {
            throw new RegraNegocioException(HttpStatus.CONFLICT, "DADO_DUPLICADO", "Já existe um médico com este CRM.");
        }
        return DadosMedico.de(medicos.save(new Medico(dados)));
    }

    @Transactional
    public DadosMedico atualizar(Usuario usuario, Long id, DadosAtualizacaoMedico dados) {
        Permissoes.exigirRecepcaoOuDono(usuario, "medico", id);
        Medico medico = ativo(id);
        if (dados.cpf() != null) validarCpf(dados.cpf());
        if (dados.dataNascimento() != null) validarDataNascimento(dados.dataNascimento());
        medico.atualizarInformacoes(dados);
        return DadosMedico.de(medico);
    }

    /** Exclusão lógica. Não é permitida enquanto houver consulta agendada com o médico. */
    @Transactional
    public void excluir(Usuario usuario, Long id) {
        Permissoes.exigirRecepcao(usuario);
        Medico medico = ativo(id);
        long agendadas = consultas.countByMedicoIdAndStatus(id, com.springmed.springmed.model.entity.Consulta.AGENDADA);
        if (agendadas > 0) {
            throw new RegraNegocioException(HttpStatus.CONFLICT, "TEM_CONSULTAS",
                "Este médico tem " + agendadas + " consulta(s) agendada(s). Cancele-as antes de excluir.");
        }
        medico.excluir();
    }

    Medico ativo(Long id) {
        return medicos.findById(id).filter(Medico::isAtivo)
            .orElseThrow(() -> new RegraNegocioException(HttpStatus.NOT_FOUND, "NAO_ENCONTRADO", "Médico não encontrado."));
    }

    static void validarCpf(String cpf) {
        if (!Formatos.cpfValido(cpf)) {
            throw new RegraNegocioException(HttpStatus.BAD_REQUEST, "DADOS_INVALIDOS", "CPF inválido.");
        }
    }

    static void validarDataNascimento(LocalDate data) {
        if (data.isAfter(LocalDate.now()) || data.getYear() < 1900) {
            throw new RegraNegocioException(HttpStatus.BAD_REQUEST, "DADOS_INVALIDOS", "Data de nascimento inválida.");
        }
    }
}
