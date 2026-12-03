package com.springmed.springmed.model.dto;

/** Consultas no formato do app: data "AAAA-MM-DD", hora "HH:mm", com médico e paciente aninhados. */
public final class ConsultaDtos {

    private ConsultaDtos() {
    }

    public record ResumoMedico(Long id, String nome, String especialidade, String crm) {
    }

    public record ResumoPaciente(Long id, String nome, String telefone, String email, String cpf) {
    }

    public record Detalhe(Long id, Long pacienteId, Long medicoId, String data, String hora, String status,
                          String motivo, ResumoMedico medico, ResumoPaciente paciente) {
    }

    public record Agendamento(Long pacienteId, Long medicoId, String data, String hora, String motivo) {
    }

    public record Remarcacao(String data, String hora, String motivo) {
    }
}
