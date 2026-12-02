package com.springmed.springmed.repository;

import com.springmed.springmed.model.entity.Especialidade;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EspecialidadeRepository extends JpaRepository<Especialidade, Long> {

    List<Especialidade> findAllByOrderByNomeAsc();

    Optional<Especialidade> findByNome(String nome);
}
