// src/screens/Paciente/CadastroEdicaoPacienteScreen.js
// Liga o formulário de paciente ao repositório. Sem parâmetro = cadastro novo; com `paciente` = edição.
import React from 'react';
import { Alert } from 'react-native';
import PacienteForm from '../../components/PacienteForm';
import { pacientesRepository } from '../../services/mocks/repositories/cadastros';

export default function CadastroEdicaoPacienteScreen({ route, navigation }) {
  const paciente = route.params?.paciente ?? null;

  const salvar = async (dados) => {
    if (paciente) {
      await pacientesRepository.atualizar(paciente.id, dados);
      Alert.alert('Sucesso', 'Dados do paciente atualizados.');
    } else {
      await pacientesRepository.criar(dados);
      Alert.alert('Cadastro concluído', 'Paciente cadastrado com sucesso.');
    }
    navigation.goBack();
  };

  return (
    <PacienteForm paciente={paciente} onSalvar={salvar} onCancelar={() => navigation.goBack()} />
  );
}
