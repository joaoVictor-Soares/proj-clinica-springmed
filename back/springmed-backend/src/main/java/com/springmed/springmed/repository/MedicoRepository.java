package com.springmed.springmed.repository;

import com.springmed.springmed.model.entity.Medico;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface MedicoRepository extends JpaRepository<Medico, Long> {

    List<Medico> findAllByAtivoTrueOrderByNomeAsc();

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByCrm(String crm);

    /** Trava a linha do médico até o fim da transação: agendamentos concorrentes para ele entram em fila. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select m from Medico m where m.id = :id")
    Optional<Medico> findByIdComLock(@Param("id") Long id);
}
