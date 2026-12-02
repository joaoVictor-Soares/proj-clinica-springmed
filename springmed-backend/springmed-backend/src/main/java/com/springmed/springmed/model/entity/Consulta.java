package com.springmed.springmed.model.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalTime;

/** Consulta. Status: "agendada", "realizada" ou "cancelada" (exclusão lógica, o registro fica no histórico). */
@Entity
@Table(name = "consultas")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Consulta {

    public static final String AGENDADA = "agendada";
    public static final String REALIZADA = "realizada";
    public static final String CANCELADA = "cancelada";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long pacienteId;
    private Long medicoId;
    private LocalDate data;
    private LocalTime hora;
    private String status;
    private String motivo;
}
