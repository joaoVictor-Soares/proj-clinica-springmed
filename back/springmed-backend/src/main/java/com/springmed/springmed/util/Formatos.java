package com.springmed.springmed.util;

/** Normalização e validação de dados brasileiros. O app envia CPF e CEP com máscara; o banco guarda no mesmo formato. */
public final class Formatos {

    private Formatos() {
    }

    public static String digitos(String valor) {
        return valor == null ? "" : valor.replaceAll("\\D", "");
    }

    /** 52998224725 e 529.982.247-25 viram 529.982.247-25. Valor sem 11 dígitos volta como veio (a validação recusa). */
    public static String cpf(String valor) {
        String d = digitos(valor);
        if (d.length() != 11) return valor;
        return d.substring(0, 3) + "." + d.substring(3, 6) + "." + d.substring(6, 9) + "-" + d.substring(9);
    }

    /** 01001000 e 01001-000 viram 01001-000. */
    public static String cep(String valor) {
        String d = digitos(valor);
        if (d.length() != 8) return valor;
        return d.substring(0, 5) + "-" + d.substring(5);
    }

    public static boolean cpfValido(String valor) {
        String c = digitos(valor);
        if (c.length() != 11 || c.matches("(\\d)\\1{10}")) return false;
        return digitoCpf(c.substring(0, 9), 10) == c.charAt(9) - '0'
            && digitoCpf(c.substring(0, 10), 11) == c.charAt(10) - '0';
    }

    private static int digitoCpf(String base, int pesoInicial) {
        int soma = 0;
        for (int i = 0; i < base.length(); i++) {
            soma += (base.charAt(i) - '0') * (pesoInicial - i);
        }
        int resto = (soma * 10) % 11;
        return resto == 10 ? 0 : resto;
    }

    /** 12345/sp vira 12345/SP. */
    public static String crm(String valor) {
        return valor == null ? null : valor.trim().toUpperCase();
    }
}
