// src/components/MedicoForm.js
// Formulário de médico (criar e editar). Valida formatos, aplica máscaras, busca o CEP e
// impede envio duplicado. Quem salva é a tela que usa o formulário, via onSalvar.
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import CampoFormulario from './CampoFormulario';
import FotoPerfil from './FotoPerfil';
import { BotaoPrimario, BotaoSecundario } from './Botoes';
import EstadoLista from './EstadoLista';
import { useBuscaCep } from '../hooks/useBuscaCep';
import { especialidadesRepository } from '../services/mocks/repositories/cadastros';
import { validarFormularioMedico, dataBrParaIso, UFS } from '../utils/validacao';
import { mascaraCpf, mascaraTelefone, mascaraCep, mascaraData, mascaraUf, isoParaBr } from '../utils/mascaras';
import { cores, espacamento } from '../theme';

const MASCARAS = {
  cpf: mascaraCpf,
  telefone: mascaraTelefone,
  cep: mascaraCep,
  dataNascimento: mascaraData,
  uf: mascaraUf,
};

const formularioVazio = {
  nome: '', especialidade: '', crm: '', cpf: '', dataNascimento: '', email: '', telefone: '',
  cep: '', logradouro: '', numero: '', complemento: '', bairro: '', cidade: '', uf: '', fotoUri: null,
};

// Dados prontos para o repositório: campos de texto sem espaços extras e UF em maiúsculas.
const normalizar = (f) => ({
  ...f,
  nome: f.nome.trim(),
  crm: f.crm.trim().toUpperCase(),
  email: f.email.trim().toLowerCase(),
  uf: f.uf.trim().toUpperCase(),
  // Guardado em ISO (AAAA-MM-DD), como no restante dos dados.
  dataNascimento: dataBrParaIso(f.dataNascimento) ?? f.dataNascimento,
});

export default function MedicoForm({ medico, onSalvar, onCancelar }) {
  const editando = !!medico;
  const [form, setForm] = useState(() => (medico
    ? { ...formularioVazio, ...medico, dataNascimento: isoParaBr(medico.dataNascimento) }
    : formularioVazio));
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState(false);
  const [especialidades, setEspecialidades] = useState([]);
  const [carregandoEsp, setCarregandoEsp] = useState(true);
  const [erroEsp, setErroEsp] = useState(null);
  const salvandoRef = useRef(false);
  const montado = useRef(true);
  const { buscarCep, buscandoCep, avisoCep } = useBuscaCep(setForm);

  useEffect(() => () => { montado.current = false; }, []);

  const carregarEspecialidades = async () => {
    setCarregandoEsp(true);
    setErroEsp(null);
    try {
      const lista = await especialidadesRepository.listar();
      if (!montado.current) return;
      setEspecialidades(lista.map((e) => e.nome));
      if (!editando && lista.length) setForm((f) => ({ ...f, especialidade: f.especialidade || lista[0].nome }));
    } catch (e) {
      if (montado.current) setErroEsp('Não foi possível carregar as especialidades.');
    } finally {
      if (montado.current) setCarregandoEsp(false);
    }
  };

  useEffect(() => { carregarEspecialidades(); }, []);

  const alterar = (campo, valor) => {
    const aplicada = MASCARAS[campo] ? MASCARAS[campo](valor) : valor;
    setForm((f) => ({ ...f, [campo]: aplicada }));
    if (erros[campo]) setErros((e) => { const { [campo]: _, ...resto } = e; return resto; });
  };

  const salvar = async () => {
    if (salvandoRef.current) return; // toques repetidos não geram envio duplicado
    const encontrados = validarFormularioMedico(form);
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
        <Text style={estilos.titulo}>{editando ? 'Editar médico' : 'Novo cadastro de médico'}</Text>

        <FotoPerfil
          uri={form.fotoUri}
          aoAlterar={(uri) => setForm((f) => ({ ...f, fotoUri: uri }))}
          desativado={salvando}
        />

        <Text style={estilos.secao}>Profissional</Text>
        {campo('Nome completo', 'nome', { placeholder: 'Ex.: Ana Maria da Silva' })}

        <View style={estilos.grupo}>
          <Text style={estilos.rotulo}>Especialidade</Text>
          <EstadoLista
            carregando={carregandoEsp}
            erro={erroEsp}
            aoTentarNovamente={carregarEspecialidades}
          >
            <View style={[estilos.pickerBox, erros.especialidade && estilos.pickerErro]}>
              <Picker
                selectedValue={form.especialidade}
                onValueChange={(v) => alterar('especialidade', v)}
                testID="campo-especialidade"
                accessibilityLabel="Especialidade"
              >
                {!form.especialidade && <Picker.Item label="Selecione" value="" />}
                {especialidades.map((nome) => <Picker.Item key={nome} label={nome} value={nome} />)}
              </Picker>
            </View>
            {erros.especialidade ? <Text style={estilos.erroTexto}>{erros.especialidade}</Text> : null}
          </EstadoLista>
        </View>
        {campo('CRM', 'crm', { placeholder: 'Ex.: 12345/SP', autoCapitalize: 'characters' })}

        <Text style={estilos.secao}>Dados pessoais</Text>
        {campo('CPF', 'cpf', { placeholder: '000.000.000-00', keyboardType: 'numeric', maxLength: 14 })}
        {campo('Data de nascimento', 'dataNascimento', { placeholder: 'DD/MM/AAAA', keyboardType: 'numeric', maxLength: 10 })}

        <Text style={estilos.secao}>Contato</Text>
        {campo('E-mail', 'email', { placeholder: 'email@exemplo.com', keyboardType: 'email-address', autoCapitalize: 'none' })}
        {campo('Telefone celular', 'telefone', { placeholder: '(XX) XXXXX-XXXX', keyboardType: 'phone-pad' })}

        <Text style={estilos.secao}>Endereço profissional</Text>
        {campo('CEP', 'cep', {
          placeholder: 'XXXXX-XXX',
          keyboardType: 'numeric',
          onBlur: () => buscarCep(form.cep),
        })}
        {buscandoCep ? <Text style={estilos.aviso}>Buscando endereço...</Text> : null}
        {avisoCep ? <Text style={estilos.erroTexto}>{avisoCep}</Text> : null}
        {campo('Logradouro', 'logradouro', { placeholder: 'Ex.: Rua das Flores' })}
        <View style={estilos.linha}>
          <View style={estilos.metade}>{campo('Número', 'numero', { keyboardType: 'numeric', placeholder: 'Nº' })}</View>
          <View style={estilos.metade}>{campo('Complemento', 'complemento', { placeholder: 'Opcional' })}</View>
        </View>
        {campo('Bairro', 'bairro')}
        {campo('Cidade', 'cidade', { placeholder: 'Ex.: Belo Horizonte' })}
        {campo('UF', 'uf', { placeholder: 'Ex.: MG', maxLength: 2, autoCapitalize: 'characters' })}
        <Text style={estilos.ajuda}>UFs aceitas: {UFS.join(', ')}</Text>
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
  conteudo: { padding: espacamento.grande, paddingBottom: espacamento.grande },
  titulo: { fontSize: 22, fontWeight: 'bold', color: cores.texto, marginBottom: espacamento.medio },
  secao: { fontSize: 15, fontWeight: 'bold', color: cores.primaria, marginTop: espacamento.medio, marginBottom: espacamento.pequeno },
  grupo: { marginBottom: espacamento.medio },
  rotulo: { fontSize: 14, color: cores.texto, marginBottom: 4 },
  pickerBox: { backgroundColor: cores.campo, borderRadius: 8, borderWidth: 1, borderColor: 'transparent' },
  pickerErro: { borderColor: cores.erro },
  erroTexto: { color: cores.erro, fontSize: 12, marginTop: 4 },
  aviso: { color: cores.textoSecundario, fontSize: 12, marginBottom: espacamento.pequeno },
  ajuda: { color: cores.textoSecundario, fontSize: 11, marginTop: 4 },
  linha: { flexDirection: 'row', gap: espacamento.medio },
  metade: { flex: 1 },
  rodape: { padding: espacamento.medio, borderTopWidth: 1, borderTopColor: cores.campo, backgroundColor: cores.fundo },
});
