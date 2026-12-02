package com.springmed.springmed.exception;

/** Formato único de erro da API: {"codigo": "...", "mensagem": "..."}. */
public record ErroApi(String codigo, String mensagem) {
}
