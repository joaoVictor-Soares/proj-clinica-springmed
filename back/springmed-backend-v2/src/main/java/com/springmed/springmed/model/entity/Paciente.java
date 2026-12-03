package com.springmed.springmed.model.entity;

import com.springmed.springmed.model.dto.DadosAtualizacaoPaciente;
import com.springmed.springmed.model.dto.DadosCadastroPaciente;
import com.springmed.springmed.util.Formatos;

import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Entity
@Table(name = "pacientes")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "id")
public class Paciente {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nome;
    private String email;
    private String cpf;
    private LocalDate dataNascimento;
    private String telefone;
    private boolean ativo;

    /** Endereço é opcional no paciente (o app permite cadastrar sem endereço). */
    @Embedded
    private Endereco endereco;

    public Paciente(DadosCadastroPaciente dados) {
        this.nome = dados.nome().trim();
        this.email = dados.email().trim().toLowerCase();
        this.cpf = Formatos.cpf(dados.cpf());
        this.dataNascimento = dados.dataNascimento();
        this.telefone = dados.telefone().trim();
        this.endereco = dados.endereco() == null ? null : new Endereco(dados.endereco());
        this.ativo = true;
    }

    public void atualizarInformacoes(DadosAtualizacaoPaciente dados) {
        if (dados.nome() != null) this.nome = dados.nome().trim();
        if (dados.cpf() != null) this.cpf = Formatos.cpf(dados.cpf());
        if (dados.dataNascimento() != null) this.dataNascimento = dados.dataNascimento();
        if (dados.telefone() != null) this.telefone = dados.telefone().trim();
        if (dados.endereco() != null) {
            if (this.endereco == null) this.endereco = new Endereco(dados.endereco());
            else this.endereco.atualizarInformacoes(dados.endereco());
        }
    }

    public void excluir() {
        this.ativo = false;
    }
}
