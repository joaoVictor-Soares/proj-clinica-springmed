// src/hooks/useLista.js
// Carrega uma lista ao ganhar foco (inclusive ao voltar de um formulário), com carregamento, erro e nova tentativa.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

export const MSG_FALHA_CARGA = 'Não foi possível carregar os dados. Tente novamente.';

export function useLista(carregar) {
  const [dados, setDados] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const montado = useRef(true);
  const carregarRef = useRef(carregar);
  carregarRef.current = carregar;

  const recarregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const resultado = await carregarRef.current();
      if (montado.current) setDados(resultado);
    } catch (e) {
      if (montado.current) setErro(MSG_FALHA_CARGA);
    } finally {
      if (montado.current) setCarregando(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { recarregar(); }, [recarregar]));

  useEffect(() => () => { montado.current = false; }, []);

  return { dados, carregando, erro, recarregar };
}
