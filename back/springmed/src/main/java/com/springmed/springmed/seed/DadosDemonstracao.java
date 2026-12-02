package com.springmed.springmed.seed;

import com.springmed.springmed.model.entity.Consulta;
import com.springmed.springmed.model.entity.Horario;
import com.springmed.springmed.model.entity.Medico;
import com.springmed.springmed.model.entity.Paciente;
import com.springmed.springmed.model.entity.Usuario;
import com.springmed.springmed.model.dto.DadosCadastroPaciente;
import com.springmed.springmed.model.dto.DadosCadastroMedico;
import com.springmed.springmed.repository.ConsultaRepository;
import com.springmed.springmed.repository.HorarioRepository;
import com.springmed.springmed.repository.MedicoRepository;
import com.springmed.springmed.repository.PacienteRepository;
import com.springmed.springmed.repository.UsuarioRepository;
import com.springmed.springmed.service.AuthService;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

/**
 * Dados FICTÍCIOS de demonstração, iguais aos do app (src/services/mocks/data/seed.js).
 * Só carrega com springmed.seed.ativo=true e quando não há médicos cadastrados.
 * Não use em produção.
 */
@Component
public class DadosDemonstracao implements CommandLineRunner {

    private final MedicoRepository medicos;
    private final PacienteRepository pacientes;
    private final HorarioRepository horarios;
    private final ConsultaRepository consultas;
    private final UsuarioRepository usuarios;
    private final AuthService auth;
    private final boolean ativo;

    public DadosDemonstracao(MedicoRepository medicos, PacienteRepository pacientes, HorarioRepository horarios,
                             ConsultaRepository consultas, UsuarioRepository usuarios, AuthService auth,
                             @Value("${springmed.seed.ativo:false}") boolean ativo) {
        this.medicos = medicos;
        this.pacientes = pacientes;
        this.horarios = horarios;
        this.consultas = consultas;
        this.usuarios = usuarios;
        this.auth = auth;
        this.ativo = ativo;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!ativo || medicos.count() > 0) return;

        List<Medico> medicosSeed = List.of(
            medico("Helena Duarte", "helena@exemplo.com", "00001/SP", "123.456.789-09", LocalDate.of(1975, 3, 14), "(11) 90000-0001", "Cardiologia", "100"),
            medico("Marcos Ribeiro", "marcos@exemplo.com", "00002/SP", "987.654.321-00", LocalDate.of(1980, 7, 22), "(11) 90000-0002", "Pediatria", "200"),
            medico("Lívia Andrade", "livia@exemplo.com", "00003/SP", "111.222.333-96", LocalDate.of(1983, 11, 5), "(11) 90000-0003", "Dermatologia", "300"),
            medico("Beatriz Nogueira", "beatriz@exemplo.com", "00004/SP", "555.666.777-20", LocalDate.of(1978, 1, 30), "(11) 90000-0004", "Ginecologia", "400"),
            medico("Renato Prado", "renato@exemplo.com", "00005/SP", "444.555.666-19", LocalDate.of(1970, 9, 18), "(11) 90000-0005", "Neurologia", "500"));
        Medico helena = medicosSeed.get(0);
        Medico marcos = medicosSeed.get(1);
        Medico livia = medicosSeed.get(2);
        Medico renato = medicosSeed.get(4);

        Paciente ana = paciente("Ana Clara Mendes", "paciente@exemplo.com", "222.333.444-05", LocalDate.of(1990, 4, 12), "(11) 90000-0101");
        Paciente bruno = paciente("Bruno Teixeira", "bruno@exemplo.com", "777.888.999-41", LocalDate.of(1985, 9, 3), "(11) 90000-0102");
        Paciente carla = paciente("Carla Rocha", "carla@exemplo.com", "100.200.300-88", LocalDate.of(2001, 1, 27), "(11) 90000-0103");

        horarios.save(new Horario(null, helena.getId(), "Segunda-feira", LocalTime.of(8, 0), LocalTime.of(12, 0)));
        horarios.save(new Horario(null, helena.getId(), "Quarta-feira", LocalTime.of(14, 0), LocalTime.of(18, 0)));
        horarios.save(new Horario(null, marcos.getId(), "Terça-feira", LocalTime.of(9, 0), LocalTime.of(13, 0)));
        horarios.save(new Horario(null, livia.getId(), "Quinta-feira", LocalTime.of(13, 0), LocalTime.of(17, 0)));

        consultas.save(new Consulta(null, ana.getId(), helena.getId(), LocalDate.now().plusDays(3), LocalTime.of(9, 0), Consulta.AGENDADA, "Consulta de rotina"));
        consultas.save(new Consulta(null, bruno.getId(), livia.getId(), LocalDate.now().plusDays(5), LocalTime.of(14, 30), Consulta.AGENDADA, "Avaliação dermatológica"));
        consultas.save(new Consulta(null, ana.getId(), renato.getId(), LocalDate.now().plusDays(10), LocalTime.of(8, 30), Consulta.AGENDADA, "Dores de cabeça frequentes"));
        consultas.save(new Consulta(null, carla.getId(), marcos.getId(), LocalDate.now().minusDays(7), LocalTime.of(10, 0), Consulta.REALIZADA, "Acompanhamento"));

        usuario("Recepção Demonstração", "recepcao@exemplo.com", "recepcao123", "recepcao", null, null);
        usuario("Dra. Helena Duarte", "medico@exemplo.com", "medico123", "medico", helena.getId(), null);
        usuario("Ana Clara Mendes", "paciente@exemplo.com", "paciente123", "paciente", null, ana.getId());
    }

    private Medico medico(String nome, String email, String crm, String cpf, LocalDate nascimento, String telefone,
                          String especialidade, String numero) {
        DadosEndereco endereco = new DadosEndereco("Rua Exemplo", "Centro", "11111-111", "Cidade Demonstração", "SP", numero, "");
        return medicos.save(new Medico(new DadosCadastroMedico(nome, email, crm, cpf, nascimento, telefone, especialidade, endereco)));
    }

    private Paciente paciente(String nome, String email, String cpf, LocalDate nascimento, String telefone) {
        return pacientes.save(new Paciente(new DadosCadastroPaciente(nome, email, cpf, nascimento, telefone, null)));
    }

    private void usuario(String nome, String email, String senha, String perfil, Long medicoId, Long pacienteId) {
        Usuario u = new Usuario();
        u.setNome(nome);
        u.setEmail(email);
        u.setSenhaHash(auth.encoder().encode(senha));
        u.setPerfil(perfil);
        u.setMedicoId(medicoId);
        u.setPacienteId(pacienteId);
        usuarios.save(u);
    }
}
