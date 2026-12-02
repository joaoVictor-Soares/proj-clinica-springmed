package com.springmed.springmed.repository;

import com.springmed.springmed.model.entity.Sessao;

import org.springframework.data.jpa.repository.JpaRepository;

public interface SessaoRepository extends JpaRepository<Sessao, String> {
}
