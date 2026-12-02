# 003 - Serviço de consulta de CEP (ViaCEP)

| Campo | Preenchimento |
|---|---|
| Situação | Aceita |
| Squad | Alice Prado e Silva, João Victor da Silva Neves Soares |
| Data | 25/11/2026 |
| Responsável pelo registro | a preencher |

## Contexto

O cadastro de paciente pede CEP e preenche logradouro, bairro, cidade e UF automaticamente.
Montar uma base de CEPs própria não faz sentido para o desafio da clínica, então é preciso um serviço
de terceiros. Esta decisão é uma **exceção** à regra do guia mobile de não criar chamadas HTTP: a
integração é de um serviço público, separada em um único arquivo.

## Opções consideradas

| Opção | Exige chave? | Cota gratuita / limites | Termos relevantes |
|---|---|---|---|
| ViaCEP (`viacep.com.br/ws/{cep}/json/`) | Não | Serviço público e gratuito | Uso livre; a resposta de CEP inexistente vem com `erro: true` |
| BrasilAPI (`brasilapi.com.br`) | Não | Serviço público e gratuito | Também aceita consulta por CEP, com resposta em outro formato |

## Decisão

Opção escolhida: **ViaCEP**. Critérios: já está implementado e testado no `app_base`, não exige chave,
e o formato de resposta já é traduzido para o vocabulário do app em `src/services/viacep.js`.

## Consequências

- **Fica mais fácil:** o cadastro preenche o endereço sem digitação e sem manter uma base de CEPs.
- **Fica mais arriscado:** a busca depende de internet. Sem conexão, o formulário mostra a falha e
  permite preencher o endereço à mão.
- **Precisa ser providenciado:** nada além de conexão. Não há chave a guardar.
- **Responsável:** a preencher.

## Plano B

Sem resposta do ViaCEP, o formulário continua funcionando com preenchimento manual. Trocar de
fornecedor exige alterar só `src/services/viacep.js`, já que as telas consomem a função `consultarCep`.

## Como saberemos que deu errado

- Respostas de limite excedido (HTTP 429) ou tempo esgotado com frequência.
- Mudança no formato da resposta, que quebraria a tradução dos campos.
