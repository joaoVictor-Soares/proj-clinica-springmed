package com.springmed.springmed.repository;

import com.springmed.springmed.model.entity.Horario;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HorarioRepository extends JpaRepository<Horario, Long> {

    List<Horario> findAllByMedicoId(Long medicoId);
}
