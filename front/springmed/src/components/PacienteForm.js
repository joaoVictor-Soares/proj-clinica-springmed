// src/components/PacienteForm.js
// Formulário de paciente (criar e editar), usado pela recepção. Valida formatos, aplica máscaras,
// busca o CEP e impede envio duplicado. Quem salva é a tela que usa o formulário, via onSalvar.
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert } from 'react-native';
import CampoFormulario from './CampoFormulario';
import FotoPerfil from './FotoPerfil';
import { BotaoPrimario, BotaoSecundario } from './Botoes';
import { useBuscaCep } from '../hooks/useBuscaCep';
import { validarFormularioPaciente } from '../utils/validacao';
import { mascaraCpf, mascaraTelefone, mascaraCep, mascaraData, mascaraUf, isoParaBr } from '../utils/mascaras';
import { dataBrParaIso } from '../utils/validacao';
import { cores, espacamento } from '../theme';

const MASCARAS = { cpf: mascaraCpf, telefone: mascaraTelefone, cep: mascaraCep, dataNascimento: mascaraData, uf: mascaraUf };

const formularioVazio = {
  nome: '', cpf: '', dataNascimento: '', email: '', telefone: '',
  cep: '', logradouro: '', numero: '', complemento: '', bairro: '', cidade: '', uf: '', fotoUri: null,
};

// Dados guardados: data em ISO (AAAA-MM-DD), textos sem espaços extras.
const normalizar = (f) => ({
  ...f,
  nome: f.nome.trim(),
  email: f.email.trim().toLowerCase(),
  dataNascimento: dataBrParaIso(f.dataNascimento) ?? f.dataNascimento,
  uf: f.uf.trim().toUpperCase(),
});

export default function PacienteForm({ paciente, onSalvar, onCancelar }) {
  const editando = !!paciente;
  const [form, setForm] = useState(() => (paciente
    ? { ...formularioVazio, ...paciente, dataNascimento: isoParaBr(paciente.dataNascimento) }
    : formularioVazio));
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState(false);
  const salvandoRef = useRef(false);
  const montado = useRef(true);
  const { buscarCep, buscandoCep, avisoCep } = useBuscaCep(setForm);

  useEffect(() => () => { montado.current = false; }, []);

  const alterar = (campo, valor) => {
    const aplicada = MASCARAS[campo] ? MASCARAS[campo](valor) : valor;
    setForm((f) => ({ ...f, [campo]: aplicada }));
    if (erros[campo]) setErros((e) => { const { [campo]: _, ...resto } = e; return resto; });
  };

  const salvar = async () => {
    if (salvandoRef.current) return;
    const encontrados = validarFormularioPaciente(form);
    setErros(encontrados);
    if (Object.keys(encontrados).length) {
      Alert.alert('Revise o formulário', 'Corrija os campos destacados.');
      return;
    }
    salvandoRef.current = true;
    setSalvando(true);
    try {
      await onSalvar(normalizar(form));
    } catch (e) {
      Alert.alert('Não foi possível salvar', 'Nada foi alterado. Tente novamente.');
    } finally {
      salvandoRef.current = false;
      if (montado.current) setSalvando(false);
    }
  };

  const campo = (rotulo, nome, props = {}) => (
    <CampoFormulario
      rotulo={rotulo}
      value={form[nome]}
      onChangeText={(v) => alterar(nome, v)}
      erro={erros[nome]}
      testID={`campo-${nome}`}
      {...props}
    />
  );

  return (
    <View style={estilos.container}>
      <ScrollView contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
        <Text style={estilos.titulo}>{editando ? 'Editar paciente' : 'Novo paciente'}</Text>

        <FotoPerfil
          uri={form.fotoUri}
          aoAlterar={(uri) => setForm((f) => ({ ...f, fotoUri: uri }))}
          desativado={salvando}
        />

        <Text style={estilos.secao}>Dados pessoais</Text>
        {campo('Nome completo', 'nome', { placeholder: 'Ex.: Ana Maria da Silva' })}
        {campo('CPF', 'cpf', { placeholder: '000.000.000-00', keyboardType: 'numeric', maxLength: 14 })}
        {campo('Data de nascimento', 'dataNascimento', { placeholder: 'DD/MM/AAAA', keyboardType: 'numeric', maxLength: 10 })}

        <Text style={estilos.secao}>Contato</Text>
        {campo('E-mail', 'email', { placeholder: 'email@exemplo.com', keyboardType: 'email-address', autoCapitalize: 'none' })}
        {campo('Telefone celular', 'telefone', { placeholder: '(XX) XXXXX-XXXX', keyboardType: 'phone-pad' })}

        <Text style={estilos.secao}>Endereço (opcional)</Text>
        {campo('CEP', 'cep', { placeholder: 'XXXXX-XXX', keyboardType: 'numeric', onBlur: () => buscarCep(form.cep) })}
        {buscandoCep ? <Text style={estilos.aviso}>Buscando endereço...</Text> : null}
        {avisoCep ? <Text style={estilos.erroTexto}>{avisoCep}</Text> : null}
        {campo('Logradouro', 'logradouro')}
        <View style={estilos.linha}>
          <View style={estilos.metade}>{campo('Número', 'numero', { keyboardType: 'numeric' })}</View>
          <View style={estilos.metade}>{campo('Complemento', 'complemento')}</View>
        </View>
        {campo('Bairro', 'bairro')}
        {campo('Cidade', 'cidade')}
        {campo('UF', 'uf', { maxLength: 2, autoCapitalize: 'characters' })}
      </ScrollView>

      <View style={estilos.rodape}>
        <BotaoPrimario
          titulo={editando ? 'Salvar alterações' : 'Concluir cadastro'}
          onPress={salvar}
          carregando={salvando}
          testID="botao-salvar"
        />
        <BotaoSecundario titulo="Cancelar" onPress={onCancelar} desativado={salvando} />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: espacamento.grande },
  titulo: { fontSize: 22, fontWeight: 'bold', color: cores.texto, marginBottom: espacamento.medio },
  secao: { fontSize: 15, fontWeight: 'bold', color: cores.primaria, marginTop: espacamento.medio, marginBottom: espacamento.pequeno },
  erroTexto: { color: cores.erro, fontSize: 12, marginTop: -8, marginBottom: espacamento.pequeno },
  aviso: { color: cores.textoSecundario, fontSize: 12, marginBottom: espacamento.pequeno },
  linha: { flexDirection: 'row', gap: espacamento.medio },
  metade: { flex: 1 },
  rodape: { padding: espacamento.medio, borderTopWidth: 1, borderTopColor: cores.campo, backgroundColor: cores.fundo },
});
