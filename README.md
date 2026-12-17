# rh-SiHab
Sistema de habilitação de pessoal da Assembleia Legislativa de Pernambuco. Projeto está sob o GPL 3.0 por restrições do Drupal.

---

## Uso

1. Instalar o Drupal via DDEV
2. Baixar o código-fonte do repositório e extraí-lo
3. Rodar `ddev start & ddev launch` no diretório do drupal.

---

## Acessos

Por padrão, a aplicação possui os seguintes acessos:

- admin (senha: 1234)
- redacao (senha: redacao)
- escritor (senha: write)
- editor (senha: editor)
- publicador (senha: publicador)
- user (senha: user)

---

**Admin**

Gerencia toda a aplicação, acesso irrestrito.
 
*Somente o admin pode criar outros usuários*

**Redação**

Gerencia o conteúdo do site, podendo criar, editar, e apagar qualquer IT e POP do site.

**Escritor**

Somente escreve conteúdo. Não pode publicar conteúdo.


**Editor**

Somente edita conteúdo alheio. Não pode escrever nem publicar conteúdo.

**Publicador**

Somente publica conteúdo alheio. Não pode escrever conteúdo.

**User**

Pode acessar os conteúdos do site. Sem login, o usuário não pode acessar o site.
