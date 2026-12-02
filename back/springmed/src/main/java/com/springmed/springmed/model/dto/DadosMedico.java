package com.springmed.springmed.model.dto;

import com.springmed.springmed.model.entity.Endereco;
import com.springmed.springmed.model.entity.Medico;

import java.time.LocalDate;

/** Formato de saída de médico, igual ao registro usado pelo app (endereço achatado). */
public record DadosMedico(
    Long id, String nome, String email, String crm, String cpf, LocalDate dataNascimento,
    String telefone, String especialidade,
    String cep, String logradouro, String numero, String complemento, String bairro, String cidade, String uf
) {
    public static DadosMedico de(Medico m) {
        Endereco e = m.getEndereco();
        return new DadosMedico(m.getId(), m.getNome(), m.getEmail(), m.getCrm(), m.getCpf(), m.getDataNascimento(),
            m.getTelefone(), m.getEspecialidade(),
            e == null ? null : e.getCep(), e == null ? null : e.getLogradouro(), e == null ? null : e.getNumero(),
            e == null ? null : e.getComplemento(), e == null ? null : e.getBairro(), e == null ? null : e.getCidade(),
            e == null ? null : e.getUf());
    }
}
