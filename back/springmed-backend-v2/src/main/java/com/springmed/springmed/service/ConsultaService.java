package com.springmed.springmed.service;

import com.springmed.springmed.exception.RegraNegocioException;
import com.springmed.springmed.model.dto.ConsultaDtos;
import com.springmed.springmed.model.entity.Consulta;
import com.springmed.springmed.model.entity.Horario;
import com.springmed.springmed.model.entity.Medico;
import com.springmed.springmed.model.entity.Paciente;
import com.springmed.springmed.model.entity.Usuario;
import com.springmed.springmed.repository.ConsultaRepository;
import com.springmed.springmed.repository.HorarioRepository;
import com.springmed.springmed.repository.MedicoRepository;
import com.springmed.springmed.repository.PacienteRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

/**
 * Consultas: agendar, remarcar, cancelar e listar, com as regras de agenda e as permissões por perfil.
 * Médico e paciente são travados (lock) antes de checar conflitos: dois agendamentos concorrentes não
 * conseguem o mesmo horário. A ordem de lock é sempre médico e depois paciente, para evitar deadlock.
 */
@Service
public class ConsultaService {

    private static final DateTimeFormatter HORA = DateTimeFormatter.ofPattern("HH:mm");

    private final ConsultaRepository consultas;
    private final MedicoRepository medicos;
    private final PacienteRepository pacientes;
    private final HorarioRepository horarios;

    public ConsultaService(ConsultaRepository consultas, MedicoRepository medicos,
                           PacienteRepository pacientes, HorarioRepository horarios) {
        this.consultas = consultas;
        this.medicos = medicos;
        this.pacientes = pacientes;
        this.horarios = horarios;
    }

    /** Recepção vê todas; médico vê as dele; paciente vê as próprias. */
    @Transactional(readOnly = true)
    public List<ConsultaDtos.Detalhe> listar(Usuario usuario) {
        List<Consulta> lista;
        if (Permissoes.ehRecepcao(usuario)) {
            lista = consultas.findAll();
        } else if ("medico".equals(usuario.getPerfil()) && usuario.getMedicoId() != null) {
            lista = consultas.findAllByMedicoId(usuario.getMedicoId());
        } else if ("paciente".equals(usuario.getPerfil()) && usuario.getPacienteId() != null) {
            lista = consultas.findAllByPacienteId(usuario.getPacienteId());
        } else {
            lista = List.of();
        }
        return lista.stream()
            .sorted(Comparator.comparing(Consulta::getData).thenComparing(Consulta::getHora))
            .map(this::detalhe)
            .toList();
    }

    @Transactional(readOnly = true)
    public ConsultaDtos.Detalhe buscar(Usuario usuario, Long id) {
        return detalhe(visivelOuErro(usuario, id));
    }

    /** Horários livres para um médico numa data. Paciente só consulta a própria disponibilidade. */
    @Transactional(readOnly = true)
    public List<String> horariosLivres(Usuario usuario, Long medicoId, Long pacienteId, String data, Long ignorarId) {
        if (medicoId == null || blank(data)) throw dadosIncompletos("Médico e data são obrigatórios.");
        Long alvoPaciente = pacienteId;
        if ("paciente".equals(usuario.getPerfil())) {
            if (alvoPaciente == null) alvoPaciente = usuario.getPacienteId();
            if (!Objects.equals(alvoPaciente, usuario.getPacienteId())) throw Permissoes.negado();
        }
        return AgendaRegras.horariosLivres(horarios.findAllByMedicoId(medicoId), consultas.findAll(),
            medicoId, alvoPaciente, dataValida(data), ignorarId, LocalDateTime.now());
    }

    @Transactional
    public ConsultaDtos.Detalhe agendar(Usuario usuario, ConsultaDtos.Agendamento dados) {
        if ("medico".equals(usuario.getPerfil())) throw Permissoes.negado();
        if (dados == null || dados.medicoId() == null || dados.pacienteId() == null || blank(dados.data()) || blank(dados.hora())) {
            throw dadosIncompletos("Campos obrigatórios ausentes: paciente, médico, data e hora.");
        }
        if ("paciente".equals(usuario.getPerfil()) && !dados.pacienteId().equals(usuario.getPacienteId())) {
            throw Permissoes.negado();
        }
        LocalDate data = dataValida(dados.data());
        LocalTime hora = horaValida(dados.hora());

        Medico medico = medicos.findByIdComLock(dados.medicoId()).filter(Medico::isAtivo)
            .orElseThrow(() -> CatalogoService.naoEncontrado("Médico não encontrado."));
        Paciente paciente = pacientes.findByIdComLock(dados.pacienteId()).filter(Paciente::isAtivo)
            .orElseThrow(() -> CatalogoService.naoEncontrado("Paciente não encontrado."));

        verificarAgenda(medico.getId(), data, hora);
        verificarConflitos(medico.getId(), paciente.getId(), data, hora, null);

        String motivo = dados.motivo() == null ? "" : dados.motivo().trim();
        Consulta nova = new Consulta(null, paciente.getId(), medico.getId(), data, hora, Consulta.AGENDADA, motivo);
        return detalhe(consultas.save(nova));
    }

    /** Remarcar só altera consulta agendada. A própria consulta não conta como conflito. */
    @Transactional
    public ConsultaDtos.Detalhe remarcar(Usuario usuario, Long id, ConsultaDtos.Remarcacao dados) {
        if ("medico".equals(usuario.getPerfil())) throw Permissoes.negado();
        Consulta consulta = visivelOuErro(usuario, id);
        if (!Consulta.AGENDADA.equals(consulta.getStatus())) {
            throw new RegraNegocioException(HttpStatus.CONFLICT, "STATUS_INVALIDO", "Só é possível remarcar consulta agendada.");
        }
        if (dados == null || blank(dados.data()) || blank(dados.hora())) {
            throw dadosIncompletos("Data e hora são obrigatórias para remarcar.");
        }
        LocalDate data = dataValida(dados.data());
        LocalTime hora = horaValida(dados.hora());

        medicos.findByIdComLock(consulta.getMedicoId());
        pacientes.findByIdComLock(consulta.getPacienteId());

        verificarAgenda(consulta.getMedicoId(), data, hora);
        verificarConflitos(consulta.getMedicoId(), consulta.getPacienteId(), data, hora, consulta.getId());

        consulta.setData(data);
        consulta.setHora(hora);
        if (dados.motivo() != null) consulta.setMotivo(dados.motivo().trim());
        return detalhe(consulta);
    }

    /** Exclusão lógica: a consulta continua no histórico com status "cancelada". */
    @Transactional
    public ConsultaDtos.Detalhe cancelar(Usuario usuario, Long id) {
        if ("medico".equals(usuario.getPerfil())) throw Permissoes.negado();
        Consulta consulta = visivelOuErro(usuario, id);
        if (!Consulta.AGENDADA.equals(consulta.getStatus())) {
            throw new RegraNegocioException(HttpStatus.CONFLICT, "STATUS_INVALIDO", "Só é possível cancelar consulta agendada.");
        }
        consulta.setStatus(Consulta.CANCELADA);
        return detalhe(consulta);
    }

    // ---------- regras ----------

    private void verificarAgenda(Long medicoId, LocalDate data, LocalTime hora) {
        List<Horario> disponibilidade = horarios.findAllByMedicoId(medicoId);
        if (!AgendaRegras.estaNaAgenda(disponibilidade, medicoId, data, hora)) {
            throw new RegraNegocioException(HttpStatus.BAD_REQUEST, "FORA_DA_AGENDA", "Este horário não faz parte da agenda do médico.");
        }
    }

    private void verificarConflitos(Long medicoId, Long pacienteId, LocalDate data, LocalTime hora, Long ignorarId) {
        Optional<AgendaRegras.Conflito> conflito = AgendaRegras.verificarConflito(
            consultas.findAllByStatus(Consulta.AGENDADA), medicoId, pacienteId, data, hora, ignorarId, LocalDateTime.now());
        conflito.ifPresent(c -> {
            HttpStatus status = c.codigo().startsWith("CONFLITO") ? HttpStatus.CONFLICT : HttpStatus.BAD_REQUEST;
            throw new RegraNegocioException(status, c.codigo(), c.mensagem());
        });
    }

    private Consulta visivelOuErro(Usuario usuario, Long id) {
        return consultas.findById(id).filter(c -> visivel(usuario, c))
            .orElseThrow(() -> CatalogoService.naoEncontrado("Consulta não encontrada."));
    }

    private static boolean visivel(Usuario usuario, Consulta c) {
        if (Permissoes.ehRecepcao(usuario)) return true;
        if ("medico".equals(usuario.getPerfil())) return Objects.equals(usuario.getMedicoId(), c.getMedicoId());
        if ("paciente".equals(usuario.getPerfil())) return Objects.equals(usuario.getPacienteId(), c.getPacienteId());
        return false;
    }

    private ConsultaDtos.Detalhe detalhe(Consulta c) {
        ConsultaDtos.ResumoMedico resumoMedico = medicos.findById(c.getMedicoId())
            .map(m -> new ConsultaDtos.ResumoMedico(m.getId(), m.getNome(), m.getEspecialidade(), m.getCrm()))
            .orElse(null);
        ConsultaDtos.ResumoPaciente resumoPaciente = pacientes.findById(c.getPacienteId())
            .map(p -> new ConsultaDtos.ResumoPaciente(p.getId(), p.getNome(), p.getTelefone(), p.getEmail(), p.getCpf()))
            .orElse(null);
        return new ConsultaDtos.Detalhe(c.getId(), c.getPacienteId(), c.getMedicoId(), c.getData().toString(),
            c.getHora().format(HORA), c.getStatus(), c.getMotivo(), resumoMedico, resumoPaciente);
    }

    private static LocalDate dataValida(String texto) {
        try {
            return LocalDate.parse(texto.trim());
        } catch (DateTimeParseException | NullPointerException e) {
            throw new RegraNegocioException(HttpStatus.BAD_REQUEST, "DATA_INVALIDA", "Data ou hora inválida.");
        }
    }

    private static LocalTime horaValida(String texto) {
        try {
            return LocalTime.parse(texto.trim(), HORA);
        } catch (DateTimeParseException | NullPointerException e) {
            throw new RegraNegocioException(HttpStatus.BAD_REQUEST, "DATA_INVALIDA", "Data ou hora inválida.");
        }
    }

    private static RegraNegocioException dadosIncompletos(String mensagem) {
        return new RegraNegocioException(HttpStatus.BAD_REQUEST, "DADOS_INCOMPLETOS", mensagem);
    }

    private static boolean blank(String texto) {
        return texto == null || texto.isBlank();
    }
}
