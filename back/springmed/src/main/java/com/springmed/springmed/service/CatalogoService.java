package com.springmed.springmed.service;

import com.springmed.springmed.exception.RegraNegocioException;
import com.springmed.springmed.model.dto.CatalogoDtos;
import com.springmed.springmed.model.entity.Clinica;
import com.springmed.springmed.model.entity.Especialidade;
import com.springmed.springmed.model.entity.Horario;
import com.springmed.springmed.model.entity.Medico;
import com.springmed.springmed.model.entity.Usuario;
import com.springmed.springmed.repository.ClinicaRepository;
import com.springmed.springmed.repository.EspecialidadeRepository;
import com.springmed.springmed.repository.HorarioRepository;
import com.springmed.springmed.repository.MedicoRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.List;

/** Especialidades, horários de atendimento e clínicas. Escrita restrita à recepção. */
@Service
public class CatalogoService {

    private static final DateTimeFormatter HORA = DateTimeFormatter.ofPattern("HH:mm");

    private final EspecialidadeRepository especialidades;
    private final HorarioRepository horarios;
    private final ClinicaRepository clinicas;
    private final MedicoRepository medicos;

    public CatalogoService(EspecialidadeRepository especialidades, HorarioRepository horarios,
                           ClinicaRepository clinicas, MedicoRepository medicos) {
        this.especialidades = especialidades;
        this.horarios = horarios;
        this.clinicas = clinicas;
        this.medicos = medicos;
    }

    // ---------- especialidades ----------

    @Transactional(readOnly = true)
    public List<CatalogoDtos.EspecialidadeDto> listarEspecialidades() {
        return especialidades.findAllByOrderByNomeAsc().stream()
            .map(e -> new CatalogoDtos.EspecialidadeDto(e.getId(), e.getNome())).toList();
    }

    @Transactional
    public CatalogoDtos.EspecialidadeDto criarEspecialidade(Usuario u, String nome) {
        Permissoes.exigirRecepcao(u);
        String limpo = nome == null ? "" : nome.trim();
        if (limpo.isEmpty()) throw dadosInvalidos("Nome da especialidade é obrigatório.");
        if (especialidades.findByNome(limpo).isPresent()) {
            throw new RegraNegocioException(HttpStatus.CONFLICT, "DADO_DUPLICADO", "Esta especialidade já existe.");
        }
        Especialidade e = especialidades.save(new Especialidade(null, limpo));
        return new CatalogoDtos.EspecialidadeDto(e.getId(), e.getNome());
    }

    @Transactional
    public CatalogoDtos.EspecialidadeDto atualizarEspecialidade(Usuario u, Long id, String nome) {
        Permissoes.exigirRecepcao(u);
        Especialidade e = especialidades.findById(id).orElseThrow(() -> naoEncontrado("Especialidade não encontrada."));
        String limpo = nome == null ? "" : nome.trim();
        if (limpo.isEmpty()) throw dadosInvalidos("Nome da especialidade é obrigatório.");
        e.setNome(limpo);
        return new CatalogoDtos.EspecialidadeDto(e.getId(), e.getNome());
    }

    @Transactional
    public void excluirEspecialidade(Usuario u, Long id) {
        Permissoes.exigirRecepcao(u);
        Especialidade e = especialidades.findById(id).orElseThrow(() -> naoEncontrado("Especialidade não encontrada."));
        boolean emUso = medicos.findAll().stream().map(Medico::getEspecialidade).anyMatch(e.getNome()::equals);
        if (emUso) {
            throw new RegraNegocioException(HttpStatus.CONFLICT, "EM_USO", "Esta especialidade está em uso por médicos.");
        }
        especialidades.delete(e);
    }

    // ---------- horários ----------

    @Transactional(readOnly = true)
    public List<CatalogoDtos.HorarioDto> listarHorarios(Long medicoId) {
        List<Horario> lista = medicoId == null ? horarios.findAll() : horarios.findAllByMedicoId(medicoId);
        return lista.stream().map(this::paraDto).toList();
    }

    @Transactional
    public CatalogoDtos.HorarioDto criarHorario(Usuario u, CatalogoDtos.HorarioDto dados) {
        Permissoes.exigirRecepcao(u);
        Horario h = new Horario();
        preencher(h, dados);
        return paraDto(horarios.save(h));
    }

    @Transactional
    public CatalogoDtos.HorarioDto atualizarHorario(Usuario u, Long id, CatalogoDtos.HorarioDto dados) {
        Permissoes.exigirRecepcao(u);
        Horario h = horarios.findById(id).orElseThrow(() -> naoEncontrado("Horário não encontrado."));
        preencher(h, dados);
        return paraDto(h);
    }

    @Transactional
    public void excluirHorario(Usuario u, Long id) {
        Permissoes.exigirRecepcao(u);
        Horario h = horarios.findById(id).orElseThrow(() -> naoEncontrado("Horário não encontrado."));
        horarios.delete(h);
    }

    private void preencher(Horario h, CatalogoDtos.HorarioDto dados) {
        if (dados.medicoId() == null || medicos.findById(dados.medicoId()).isEmpty()) {
            throw naoEncontrado("Médico não encontrado.");
        }
        LocalTime inicio = hora(dados.horaInicio());
        LocalTime fim = hora(dados.horaFim());
        if (!inicio.isBefore(fim)) throw dadosInvalidos("A hora de início precisa ser anterior à hora de fim.");
        h.setMedicoId(dados.medicoId());
        h.setDiaSemana(dados.diaSemana().trim());
        h.setHoraInicio(inicio);
        h.setHoraFim(fim);
    }

    private CatalogoDtos.HorarioDto paraDto(Horario h) {
        return new CatalogoDtos.HorarioDto(h.getId(), h.getMedicoId(), h.getDiaSemana(),
            h.getHoraInicio().format(HORA), h.getHoraFim().format(HORA));
    }

    // ---------- clínicas ----------

    @Transactional(readOnly = true)
    public List<CatalogoDtos.ClinicaDto> listarClinicas() {
        return clinicas.findAllByOrderByIdAsc().stream()
            .map(c -> new CatalogoDtos.ClinicaDto(c.getId(), c.getNome(), c.getLogradouro(), c.getNumero(),
                c.getLatitude(), c.getLongitude()))
            .toList();
    }

    static LocalTime hora(String texto) {
        try {
            return LocalTime.parse(texto == null ? "" : texto.trim(), HORA);
        } catch (DateTimeParseException | NullPointerException e) {
            throw dadosInvalidos("Hora inválida (use HH:mm).");
        }
    }

    static RegraNegocioException dadosInvalidos(String mensagem) {
        return new RegraNegocioException(HttpStatus.BAD_REQUEST, "DADOS_INVALIDOS", mensagem);
    }

    static RegraNegocioException naoEncontrado(String mensagem) {
        return new RegraNegocioException(HttpStatus.NOT_FOUND, "NAO_ENCONTRADO", mensagem);
    }
}
