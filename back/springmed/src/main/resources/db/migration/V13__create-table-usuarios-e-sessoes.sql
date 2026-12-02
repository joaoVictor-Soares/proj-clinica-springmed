create table usuarios(
    id bigint not null auto_increment,
    nome varchar(100) not null,
    email varchar(100) not null unique,
    senha_hash varchar(100) not null,
    perfil varchar(20) not null,
    medico_id bigint,
    paciente_id bigint,
    primary key(id),
    constraint fk_usuarios_medico foreign key(medico_id) references medicos(id),
    constraint fk_usuarios_paciente foreign key(paciente_id) references pacientes(id)
);

create table sessoes(
    token varchar(64) not null,
    usuario_id bigint not null,
    criada_em datetime not null,
    primary key(token),
    constraint fk_sessoes_usuario foreign key(usuario_id) references usuarios(id)
);
