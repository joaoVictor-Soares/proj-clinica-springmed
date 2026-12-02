package com.springmed.springmed.util;

import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;

import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

/**
 * Hash de senha com PBKDF2-HmacSHA256 (JDK, sem biblioteca externa).
 * Formato guardado: pbkdf2$<iteracoes>$<sal base64>$<hash base64>.
 */
public final class SenhaHash {

    private static final String ALGORITMO = "PBKDF2WithHmacSHA256";
    private static final int ITERACOES = 210_000;
    private static final int TAMANHO_BITS = 256;
    private static final int TAMANHO_SAL = 16;
    private static final SecureRandom RANDOM = new SecureRandom();

    private SenhaHash() {
    }

    public static String gerar(String senha) {
        byte[] sal = new byte[TAMANHO_SAL];
        RANDOM.nextBytes(sal);
        byte[] hash = derivar(senha, sal, ITERACOES);
        return "pbkdf2$" + ITERACOES + "$" + Base64.getEncoder().encodeToString(sal)
            + "$" + Base64.getEncoder().encodeToString(hash);
    }

    /** Compara em tempo constante. Devolve false para qualquer formato inválido. */
    public static boolean conferir(String senha, String armazenado) {
        if (senha == null || armazenado == null) return false;
        String[] partes = armazenado.split("\\$");
        if (partes.length != 4 || !"pbkdf2".equals(partes[0])) return false;
        int iteracoes = Integer.parseInt(partes[1]);
        byte[] sal = Base64.getDecoder().decode(partes[2]);
        byte[] esperado = Base64.getDecoder().decode(partes[3]);
        return MessageDigest.isEqual(esperado, derivar(senha, sal, iteracoes));
    }

    private static byte[] derivar(String senha, byte[] sal, int iteracoes) {
        try {
            PBEKeySpec spec = new PBEKeySpec(senha.toCharArray(), sal, iteracoes, TAMANHO_BITS);
            return SecretKeyFactory.getInstance(ALGORITMO).generateSecret(spec).getEncoded();
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("Falha ao processar a senha", e);
        }
    }
}
