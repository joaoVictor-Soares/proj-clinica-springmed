// src/screens/Medico/CadastroEdicaoMedicoScreen.js
// Liga o formulário de médico ao repositório. Sem parâmetro = cadastro novo; com `medico` = edição.
import React from 'react';
import { Alert } from 'react-native';
import MedicoForm from '../../components/MedicoForm';
import { medicosRepository } from '../../services/mocks/repositories/cadastros';

export default function CadastroEdicaoMedicoScreen({ route, navigation }) {
  const medico = route.params?.medico ?? null;

  const salvar = async (dados) => {
    if (medico) {
      await medicosRepository.atualizar(medico.id, dados);
      Alert.alert('Sucesso', 'Dados do médico atualizados.');
    } else {
      await medicosRepository.criar(dados);
      Alert.alert('Cadastro concluído', 'Novo médico cadastrado com sucesso.');
    }
    navigation.goBack();
  };

  return (
    <MedicoForm
      medico={medico}
      onSalvar={salvar}
      onCancelar={() => navigation.goBack()}
    />
  );
}
