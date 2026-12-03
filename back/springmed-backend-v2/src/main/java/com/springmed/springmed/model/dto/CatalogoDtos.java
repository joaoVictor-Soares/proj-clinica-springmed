package com.springmed.springmed.model.dto;

import jakarta.validation.constraints.NotBlank;

public final class CatalogoDtos {

    private CatalogoDtos() {
    }

    public record EspecialidadeDto(Long id, @NotBlank String nome) {
    }

    /** Horários no formato "HH:mm". */
    public record HorarioDto(Long id, Long medicoId, @NotBlank String diaSemana, @NotBlank String horaInicio, @NotBlank String horaFim) {
    }

    public record ClinicaDto(Long id, String nome, String logradouro, String numero, double latitude, double longitude) {
    }
}
