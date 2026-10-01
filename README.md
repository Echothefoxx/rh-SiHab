# rh-SiHab
Sistema de habilitação de pessoal da Assembleia Legislativa de Pernambuco. Projeto está sob o GPL 3.0 por restrições do Drupal.

---

## Uso

1. Instalar o Drupal via DDEV
2. Baixar o código-fonte do repositório e extraí-lo
3. Rodar `ddev start & ddev launch` no diretório do drupal.

---

## Acessos

Por padrão, a aplicação possui 3 acessos:

- admin (senha: 1234)
- contMan (senha: contMan)
- user (senha: user)

**admin**
Auto-Explicativo. Gerencia toda a aplicação, acesso irrestrito

*Somente o admin pode criar outros usuários*

**contMan**
Gerencia o conteúdo do site, podendo criar, editar, e apagar qualquer IT e POP do site.

**user**
Pode acessar os conteúdos do site. Sem login, o usuário não pode acessar o site.



