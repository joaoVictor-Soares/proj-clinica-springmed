package com.springmed.springmed.repository;

import com.springmed.springmed.model.entity.Clinica;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ClinicaRepository extends JpaRepository<Clinica, Long> {

    List<Clinica> findAllByOrderByIdAsc();
}
