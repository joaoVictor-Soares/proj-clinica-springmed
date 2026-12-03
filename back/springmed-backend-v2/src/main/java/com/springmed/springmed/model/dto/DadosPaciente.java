package com.springmed.springmed.model.dto;

import com.springmed.springmed.model.entity.Endereco;
import com.springmed.springmed.model.entity.Paciente;

import java.time.LocalDate;

public record DadosPaciente(
    Long id, String nome, String email, String cpf, LocalDate dataNascimento, String telefone,
    String cep, String logradouro, String numero, String complemento, String bairro, String cidade, String uf
) {
    public static DadosPaciente de(Paciente p) {
        Endereco e = p.getEndereco();
        return new DadosPaciente(p.getId(), p.getNome(), p.getEmail(), p.getCpf(), p.getDataNascimento(), p.getTelefone(),
            e == null ? null : e.getCep(), e == null ? null : e.getLogradouro(), e == null ? null : e.getNumero(),
            e == null ? null : e.getComplemento(), e == null ? null : e.getBairro(), e == null ? null : e.getCidade(),
            e == null ? null : e.getUf());
    }
}
