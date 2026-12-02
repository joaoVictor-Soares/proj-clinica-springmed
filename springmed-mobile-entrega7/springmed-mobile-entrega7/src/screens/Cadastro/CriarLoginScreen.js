// src/screens/Cadastro/CriarLoginScreen.js
// Criar Login do Figma (Cliente ou Médico). FICTÍCIO: valida o formulário e informa o resultado,
// mas não cria nenhum login. A integração com o servidor será feita depois.
import React, { useRef, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert } from 'react-native';
import Cabecalho from '../../components/Cabecalho';
import ToggleTipo from '../../components/ToggleTipo';
import CampoFormulario from '../../components/CampoFormulario';
import FotoPerfil from '../../components/FotoPerfil';
import { BotaoPrimario } from '../../components/Botoes';
import { useBuscaCep } from '../../hooks/useBuscaCep';
import { especialidadesRepository } from '../../services/mocks/repositories/cadastros';
import { validarFormularioCadastroConta } from '../../utils/validacao';
import { mascaraCpf, mascaraTelefone, mascaraCep, mascaraData } from '../../utils/mascaras';
import { Picker } from '@react-native-picker/picker';
import { useEffect } from 'react';
import { cores, espacamento, raio } from '../../theme';
import { fonte } from '../../theme/fontes';

const MASCARAS = { cpf: mascaraCpf, telefone: mascaraTelefone, cep: mascaraCep, dataNascimento: mascaraData };
const VAZIO = { nome: '', email: '', cpf: '', dataNascimento: '', telefone: '', cep: '', logradouro: '', crm: '', especialidade: '', senha: '', confirmarSenha: '', fotoUri: null };

export default function CriarLoginScreen({ navigation }) {
  const [tipo, setTipo] = useState('cliente');
  const [form, setForm] = useState(VAZIO);
  const [erros, setErros] = useState({});
  const [especialidades, setEspecialidades] = useState([]);
  const enviando = useRef(false);
  const { buscarCep, buscandoCep, avisoCep } = useBuscaCep(setForm);

  useEffect(() => {
    especialidadesRepository.listar().then((lista) => {
      setEspecialidades(lista.map((e) => e.nome));
      setForm((f) => ({ ...f, especialidade: f.especialidade || lista[0]?.nome || '' }));
    }).catch(() => {});
  }, []);

  const alterar = (campo, valor) => {
    setForm((f) => ({ ...f, [campo]: MASCARAS[campo] ? MASCARAS[campo](valor) : valor }));
    if (erros[campo]) setErros((e) => { const { [campo]: _, ...r } = e; return r; });
  };

  const criar = () => {
    if (enviando.current) return;
    const encontrados = validarFormularioCadastroConta(tipo, form);
    setErros(encontrados);
    if (Object.keys(encontrados).length) return Alert.alert('Revise o formulário', 'Corrija os campos destacados.');
    enviando.current = true;
    // Simulação: nenhuma conta é criada. A integração com o servidor entra numa etapa futura.
    Alert.alert(
      'Cadastro simulado',
      'Os dados foram validados, mas nenhuma conta foi criada. A integração com o servidor será feita depois.',
      [{ text: 'OK', onPress: () => { enviando.current = false; navigation.goBack(); } }],
    );
  };

  const campo = (rotulo, nome, props = {}) => (
    <CampoFormulario rotulo={rotulo} value={form[nome]} onChangeText={(v) => alterar(nome, v)} erro={erros[nome]} testID={`campo-${nome}`} {...props} />
  );

  return (
    <View style={estilos.container}>
      <Cabecalho titulo="Criar Login" aoVoltar={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={estilos.corpo} keyboardShouldPersistTaps="handled">
        <ToggleTipo valor={tipo} aoMudar={(t) => { setTipo(t); setErros({}); }} />
        <Text style={estilos.subtitulo}>{tipo === 'medico' ? 'Login médico' : 'Login cliente'}</Text>

        {campo('Nome completo', 'nome')}
        {campo('Email', 'email', { keyboardType: 'email-address', autoCapitalize: 'none' })}
        {campo('CPF', 'cpf', { keyboardType: 'numeric', maxLength: 14 })}
        {campo('Data de nascimento', 'dataNascimento', { keyboardType: 'numeric', maxLength: 10, placeholder: 'DD/MM/AAAA' })}
        {campo('Telefone', 'telefone', { keyboardType: 'phone-pad' })}
        {campo('CEP', 'cep', { keyboardType: 'numeric', onBlur: () => buscarCep(form.cep) })}
        {buscandoCep ? <Text style={estilos.aviso}>Buscando endereço...</Text> : null}
        {avisoCep ? <Text style={estilos.erroTexto}>{avisoCep}</Text> : null}
        {campo('Logradouro', 'logradouro')}

        {tipo === 'medico' && (
          <>
            {campo('Número da CRM', 'crm', { placeholder: 'Ex.: 12345/SP', autoCapitalize: 'characters' })}
            <Text style={estilos.rotulo}>Especialidade</Text>
            <View style={[estilos.picker, erros.especialidade && estilos.pickerErro]}>
              <Picker selectedValue={form.especialidade} onValueChange={(v) => alterar('especialidade', v)} accessibilityLabel="Especialidade">
                {especialidades.map((nome) => <Picker.Item key={nome} label={nome} value={nome} />)}
              </Picker>
            </View>
          </>
        )}

        {campo('Crie sua senha', 'senha', { secureTextEntry: true })}
        {campo('Confirmar senha', 'confirmarSenha', { secureTextEntry: true })}

        <Text style={estilos.foto}>Adicione uma foto de cadastro</Text>
        <FotoPerfil uri={form.fotoUri} aoAlterar={(uri) => setForm((f) => ({ ...f, fotoUri: uri }))} />

        <BotaoPrimario titulo="Criar" onPress={criar} testID="botao-criar" />
      </ScrollView>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  corpo: { padding: espacamento.grande, paddingBottom: espacamento.grande * 2 },
  subtitulo: { ...fonte({ fontSize: 24 }), color: cores.texto, textAlign: 'center', marginBottom: espacamento.medio },
  rotulo: { ...fonte({ fontSize: 16 }), color: cores.texto, marginBottom: 2 },
  picker: { backgroundColor: cores.campo, borderRadius: raio.campo, marginBottom: espacamento.medio, borderWidth: 1, borderColor: 'transparent' },
  pickerErro: { borderColor: cores.erro },
  erroTexto: { color: cores.erro, fontSize: 12, marginTop: -8, marginBottom: espacamento.pequeno },
  aviso: { color: cores.textoSecundario, fontSize: 12, marginBottom: espacamento.pequeno },
  foto: { ...fonte({ fontSize: 16 }), color: cores.texto, textAlign: 'center', marginBottom: espacamento.pequeno },
});
