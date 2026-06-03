export const validarNome = (nome: string) => {
  if (nome !== "") {
    const nomeLimpo = nome.trim().split(" ")

    if (nomeLimpo.length > 1) {
      return "Insira apenas o primeiro nome"
    }
    return null
  } else {
    return "Informe um nome"
  }
}

export const validarSobrenome = (sobrenome: string) => {
    if (sobrenome !== "") {
    const sobrenomeLimpo = sobrenome.trim().split(" ")

    if (sobrenomeLimpo.length > 1) {
      return "Insira apenas o último nome"
    }
    return null
  } else {
    return "Informe um sobrenome"
  }
}

export const validarEmail = (email: string) => {
  if (email !== "") {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (emailRegex.test(email)) {
      return null
    } else {
      return "Informe um email válido"
    }
  } else {
    return "Informe um email"
  }
}

export const validarSenha = (senha: string) => {
  const letrasNumerosRegex = /^(?=.*[a-zA-Z])(?=.*[0-9])/
  const letraMaiusculaRegex = /^(?=.*[A-Z])/
  if (senha !== "") {
    if (senha.length < 8) {
      return "A senha deve ter no mínimo 8 caracteres"
    } else if (!letrasNumerosRegex.test(senha)) {
      return "A senha deve conter letras e números"
    } else if (!letraMaiusculaRegex.test(senha)){
      return "A senha deve ter ao menos uma letra maíscula"
    }
    return null
  } else {
    return "Informe uma senha"
  }
}

export const validarComparacaoSenha = (primeiraSenha: string, segundaSenha: string) => {
  if (primeiraSenha !== segundaSenha) {
    return "Senhas diferentes"
  }

  return null
}
