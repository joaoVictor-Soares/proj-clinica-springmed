create table horarios(
    id bigint not null auto_increment,
    medico_id bigint not null,
    dia_semana varchar(20) not null,
    hora_inicio time not null,
    hora_fim time not null,
    primary key(id),
    constraint fk_horarios_medico foreign key(medico_id) references medicos(id)
);

