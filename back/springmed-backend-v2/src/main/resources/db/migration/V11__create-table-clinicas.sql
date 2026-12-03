create table clinicas(
    id bigint not null auto_increment,
    nome varchar(100) not null,
    logradouro varchar(100) not null,
    numero varchar(20),
    latitude double not null,
    longitude double not null,
    primary key(id)
);

insert into clinicas (nome, logradouro, numero, latitude, longitude) values
('Clinica X', 'Rua das Ruas', '7', -23.5560, -46.6400),
('Clinica Y', 'Rua das Outras Ruas', '55', -23.5210, -46.6100),
('Clinica XY', 'Avenida Modelo', '120', -23.5450, -46.6650);
