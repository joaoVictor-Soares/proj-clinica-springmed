alter table pacientes modify cpf varchar(14) not null;
alter table pacientes add data_nascimento date;
alter table pacientes modify logradouro varchar(100);
alter table pacientes modify bairro varchar(100);
alter table pacientes modify cep varchar(9);
alter table pacientes modify uf char(2);
alter table pacientes modify cidade varchar(100);
