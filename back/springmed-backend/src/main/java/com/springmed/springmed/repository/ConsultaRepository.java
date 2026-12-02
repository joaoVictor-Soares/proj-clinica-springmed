package com.springmed.springmed.repository;

import com.springmed.springmed.model.entity.Consulta;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ConsultaRepository extends JpaRepository<Consulta, Long> {

    List<Consulta> findAllByStatus(String status);

    List<Consulta> findAllByMedicoId(Long medicoId);

    List<Consulta> findAllByPacienteId(Long pacienteId);

    long countByMedicoIdAndStatus(Long medicoId, String status);

    long countByPacienteIdAndStatus(Long pacienteId, String status);
}
