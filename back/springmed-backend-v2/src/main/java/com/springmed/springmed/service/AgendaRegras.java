package com.springmed.springmed.service;

import com.springmed.springmed.model.entity.Consulta;
import com.springmed.springmed.model.entity.Horario;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.TreeSet;

/**
 * Regras da agenda. Sem Spring e sem banco: testáveis isoladamente.
 * Espelha as regras do app (src/utils/agenda.js) para que as duas pontas se comportem igual.
 */
public final class AgendaRegras {

    public static final int DURACAO_MIN = 30;

    private static final DateTimeFormatter HORA = DateTimeFormatter.ofPattern("HH:mm");

    private AgendaRegras() {
    }

    /** Nome do dia no mesmo formato dos horários cadastrados ("Terça-feira", "Sábado"...). */
    public static String nomeDiaSemana(LocalDate data) {
        return switch (data.getDayOfWeek()) {
            case MONDAY -> "Segunda-feira";
            case TUESDAY -> "Terça-feira";
            case WEDNESDAY -> "Quarta-feira";
            case THURSDAY -> "Quinta-feira";
            case FRIDAY -> "Sexta-feira";
            case SATURDAY -> "Sábado";
            case SUNDAY -> "Domingo";
        };
    }

    /** Horários de início possíveis no dia, a partir da disponibilidade do médico naquele dia da semana. */
    public static List<LocalTime> horariosDoDia(List<Horario> horarios, Long medicoId, LocalDate data) {
        String dia = nomeDiaSemana(data);
        TreeSet<LocalTime> inicios = new TreeSet<>();
        for (Horario h : horarios) {
            if (!Objects.equals(h.getMedicoId(), medicoId) || !dia.equals(h.getDiaSemana())) continue;
            LocalTime t = h.getHoraInicio();
            while (!t.plusMinutes(DURACAO_MIN).isAfter(h.getHoraFim())) {
                inicios.add(t);
                t = t.plusMinutes(DURACAO_MIN);
            }
        }
        return new ArrayList<>(inicios);
    }

    public static boolean estaNaAgenda(List<Horario> horarios, Long medicoId, LocalDate data, LocalTime hora) {
        return horariosDoDia(horarios, medicoId, data).contains(hora);
    }

    public record Conflito(String codigo, String mensagem) {
    }

    /**
     * Verifica se um horário pode ser marcado. Ordem igual à do app: data no passado, depois conflito de médico,
     * depois conflito de paciente. Só consultas agendadas contam. {@code ignorarId} é a própria consulta (remarcação).
     */
    public static Optional<Conflito> verificarConflito(List<Consulta> consultas, Long medicoId, Long pacienteId,
                                                      LocalDate data, LocalTime hora, Long ignorarId,
                                                      LocalDateTime agora) {
        LocalDateTime inicio = LocalDateTime.of(data, hora);
        if (!inicio.isAfter(agora)) {
            return Optional.of(new Conflito("DATA_PASSADA", "Escolha uma data e hora no futuro."));
        }
        LocalDateTime fim = inicio.plusMinutes(DURACAO_MIN);
        for (Consulta c : consultas) {
            if (!Consulta.AGENDADA.equals(c.getStatus()) || Objects.equals(c.getId(), ignorarId)) continue;
            LocalDateTime ci = LocalDateTime.of(c.getData(), c.getHora());
            LocalDateTime cf = ci.plusMinutes(DURACAO_MIN);
            boolean sobrepoe = inicio.isBefore(cf) && ci.isBefore(fim);
            if (!sobrepoe) continue;
            if (Objects.equals(medicoId, c.getMedicoId())) {
                return Optional.of(new Conflito("CONFLITO_MEDICO", "Este médico já tem consulta nesse horário."));
            }
            if (pacienteId != null && pacienteId.equals(c.getPacienteId())) {
                return Optional.of(new Conflito("CONFLITO_PACIENTE", "O paciente já tem consulta nesse horário."));
            }
        }
        return Optional.empty();
    }

    /** Horários do dia que ainda podem ser marcados, no formato "HH:mm". */
    public static List<String> horariosLivres(List<Horario> horarios, List<Consulta> consultas, Long medicoId,
                                              Long pacienteId, LocalDate data, Long ignorarId, LocalDateTime agora) {
        List<String> livres = new ArrayList<>();
        for (LocalTime hora : horariosDoDia(horarios, medicoId, data)) {
            if (verificarConflito(consultas, medicoId, pacienteId, data, hora, ignorarId, agora).isEmpty()) {
                livres.add(hora.format(HORA));
            }
        }
        return livres;
    }

    public static String formatarHora(LocalTime hora) {
        return hora.format(HORA);
    }
}
