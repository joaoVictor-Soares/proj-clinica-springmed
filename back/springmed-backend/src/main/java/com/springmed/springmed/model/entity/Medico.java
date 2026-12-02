package com.springmed.springmed.model.entity;

import com.springmed.springmed.model.dto.DadosAtualizacaoMedico;
import com.springmed.springmed.model.dto.DadosCadastroMedico;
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
@Table(name = "medicos")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "id")
public class Medico {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nome;
    private String email;
    private String crm;
    private String cpf;
    private LocalDate dataNascimento;
    private String telefone;
    private String especialidade;
    private boolean ativo;

    @Embedded
    private Endereco endereco;

    public Medico(DadosCadastroMedico dados) {
        this.nome = dados.nome().trim();
        this.email = dados.email().trim().toLowerCase();
        this.crm = Formatos.crm(dados.crm());
        this.cpf = Formatos.cpf(dados.cpf());
        this.dataNascimento = dados.dataNascimento();
        this.telefone = dados.telefone().trim();
        this.especialidade = dados.especialidade().trim();
        this.endereco = new Endereco(dados.endereco());
        this.ativo = true;
    }

    public void atualizarInformacoes(DadosAtualizacaoMedico dados) {
        if (dados.nome() != null) this.nome = dados.nome().trim();
        if (dados.cpf() != null) this.cpf = Formatos.cpf(dados.cpf());
        if (dados.dataNascimento() != null) this.dataNascimento = dados.dataNascimento();
        if (dados.telefone() != null) this.telefone = dados.telefone().trim();
        if (dados.endereco() != null) this.endereco.atualizarInformacoes(dados.endereco());
    }

    /** Exclusão lógica: o registro continua no banco, mas deixa de aparecer nas listagens. */
    public void excluir() {
        this.ativo = false;
    }
}
