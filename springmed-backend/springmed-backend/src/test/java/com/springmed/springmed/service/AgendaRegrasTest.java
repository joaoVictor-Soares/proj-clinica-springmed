package com.springmed.springmed.service;

import com.springmed.springmed.model.entity.Consulta;
import com.springmed.springmed.model.entity.Horario;

import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

/** Regras da agenda sem Spring e sem banco. Mesmos cenários que os testes do app. */
class AgendaRegrasTest {

    private static final LocalDate SEGUNDA = LocalDate.of(2099, 6, 15); // segunda-feira
    private static final LocalDateTime AGORA = LocalDateTime.of(2099, 1, 1, 0, 0);

    private static Horario manha(Long medico) {
        return new Horario(1L, medico, "Segunda-feira", LocalTime.of(8, 0), LocalTime.of(12, 0));
    }

    private static Consulta agendada(Long id, Long medico, Long paciente, LocalTime hora) {
        return new Consulta(id, paciente, medico, SEGUNDA, hora, Consulta.AGENDADA, "");
    }

    @Test
    void nomeDoDiaUsaOMesmoFormatoDosHorarios() {
        assertEquals("Segunda-feira", AgendaRegras.nomeDiaSemana(LocalDate.of(2024, 1, 1)));
        assertEquals("Domingo", AgendaRegras.nomeDiaSemana(LocalDate.of(2024, 1, 7)));
    }

    @Test
    void manhaDe8A12GeraOitoHorariosDeTrintaMinutos() {
        List<LocalTime> h = AgendaRegras.horariosDoDia(List.of(manha(1L)), 1L, SEGUNDA);
        assertEquals(8, h.size());
        assertEquals(LocalTime.of(8, 0), h.get(0));
        assertEquals(LocalTime.of(11, 30), h.get(7));
    }

    @Test
    void medicoSemAtendimentoNoDiaNaoTemHorario() {
        assertTrue(AgendaRegras.horariosDoDia(List.of(manha(1L)), 1L, LocalDate.of(2099, 6, 16)).isEmpty());
    }

    @Test
    void sobreposicaoParcialDoMedicoEConflito() {
        List<Consulta> c = List.of(agendada(10L, 1L, 7L, LocalTime.of(9, 0)));
        Optional<AgendaRegras.Conflito> r = AgendaRegras.verificarConflito(c, 1L, 8L, SEGUNDA, LocalTime.of(9, 15), null, AGORA);
        assertEquals("CONFLITO_MEDICO", r.orElseThrow().codigo());
    }

    @Test
    void horarioEncostadoNaoConflita() {
        List<Consulta> c = List.of(agendada(10L, 1L, 7L, LocalTime.of(9, 0)));
        assertFalse(AgendaRegras.verificarConflito(c, 1L, 8L, SEGUNDA, LocalTime.of(9, 30), null, AGORA).isPresent());
        assertFalse(AgendaRegras.verificarConflito(c, 1L, 8L, SEGUNDA, LocalTime.of(8, 30), null, AGORA).isPresent());
    }

    @Test
    void outroMedicoNoMesmoHorarioNaoConflitaComOMedico() {
        List<Consulta> c = List.of(agendada(10L, 1L, 7L, LocalTime.of(9, 0)));
        assertFalse(AgendaRegras.verificarConflito(c, 2L, 8L, SEGUNDA, LocalTime.of(9, 0), null, AGORA).isPresent());
    }

    @Test
    void mesmoPacienteComOutroMedicoNoMesmoHorarioConflitaComOPaciente() {
        List<Consulta> c = List.of(agendada(10L, 1L, 7L, LocalTime.of(9, 0)));
        Optional<AgendaRegras.Conflito> r = AgendaRegras.verificarConflito(c, 2L, 7L, SEGUNDA, LocalTime.of(9, 0), null, AGORA);
        assertEquals("CONFLITO_PACIENTE", r.orElseThrow().codigo());
    }

    @Test
    void remarcarIgnoraAPropriaConsulta() {
        List<Consulta> c = List.of(agendada(10L, 1L, 7L, LocalTime.of(9, 0)));
        assertFalse(AgendaRegras.verificarConflito(c, 1L, 7L, SEGUNDA, LocalTime.of(9, 0), 10L, AGORA).isPresent());
    }

    @Test
    void consultaCanceladaNaoOcupaHorario() {
        Consulta cancelada = agendada(10L, 1L, 7L, LocalTime.of(9, 0));
        cancelada.setStatus(Consulta.CANCELADA);
        assertFalse(AgendaRegras.verificarConflito(List.of(cancelada), 1L, 8L, SEGUNDA, LocalTime.of(9, 0), null, AGORA).isPresent());
    }

    @Test
    void dataNoPassadoEhRecusada() {
        Optional<AgendaRegras.Conflito> r = AgendaRegras.verificarConflito(List.of(), 1L, 7L,
            LocalDate.of(2000, 1, 3), LocalTime.of(9, 0), null, AGORA);
        assertEquals("DATA_PASSADA", r.orElseThrow().codigo());
    }

    @Test
    void horariosLivresExcluemOsOcupados() {
        List<Consulta> c = List.of(agendada(10L, 1L, 7L, LocalTime.of(9, 0)));
        List<String> livres = AgendaRegras.horariosLivres(List.of(manha(1L)), c, 1L, 8L, SEGUNDA, null, AGORA);
        assertFalse(livres.contains("09:00"));
        assertTrue(livres.contains("09:30"));
        assertEquals(7, livres.size());
    }
}
