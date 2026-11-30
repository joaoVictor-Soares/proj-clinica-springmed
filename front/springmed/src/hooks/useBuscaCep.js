// src/hooks/useBuscaCep.js
// Busca o endereço pelo CEP (ViaCEP) e preenche os campos do formulário. Sem CEP completo, não faz nada.
import { useState } from 'react';
import { consultarCep } from '../services/viacep';
import { somenteDigitos } from '../utils/validacao';

export function useBuscaCep(setForm) {
  const [buscando, setBuscando] = useState(false);
  const [aviso, setAviso] = useState('');

  const buscar = async (cep) => {
    if (somenteDigitos(cep).length !== 8) return;
    setBuscando(true);
    setAviso('');
    try {
      const endereco = await consultarCep(cep);
      setForm((prev) => ({
        ...prev,
        logradouro: endereco.logradouro || prev.logradouro,
        bairro: endereco.bairro || prev.bairro,
        cidade: endereco.cidade || prev.cidade,
        uf: endereco.uf || prev.uf,
      }));
    } catch (e) {
      setAviso(`${e.message} Preencha o endereço manualmente.`);
    } finally {
      setBuscando(false);
    }
  };

  return { buscarCep: buscar, buscandoCep: buscando, avisoCep: aviso };
}
