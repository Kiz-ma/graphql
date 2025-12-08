package com.matchme.exception;

public class UnauthorizedException extends RuntimeException {
  public UnauthorizedException(String msg) { super(msg); }
}