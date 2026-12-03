create table especialidades(
    id bigint not null auto_increment,
    nome varchar(100) not null unique,
    primary key(id)
);

insert into especialidades (nome) values
('Cardiologia'), ('Pediatria'), ('Dermatologia'), ('Ginecologia'),
('Neurologia'), ('Oftalmologia'), ('Clínica Geral');
