package com.springmed.springmed.exception;

import org.springframework.http.HttpStatus;

/** Erro de regra de negócio com código estável, usado pelo app para escolher a mensagem. */
public class RegraNegocioException extends RuntimeException {

    private final HttpStatus status;
    private final String codigo;

    public RegraNegocioException(HttpStatus status, String codigo, String mensagem) {
        super(mensagem);
        this.status = status;
        this.codigo = codigo;
    }

    public HttpStatus getStatus() {
        return status;
    }

    public String getCodigo() {
        return codigo;
    }
}
