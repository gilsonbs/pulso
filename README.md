# Pulso

App de academia em português do Brasil, com interface para celular e telas maiores.

## Abrir

Na pasta do projeto, execute `python -m http.server 4173 --bind 127.0.0.1` e abra [Pulso](http://127.0.0.1:4173). O app também pode ser aberto pelo arquivo `index.html`. Use sempre o mesmo endereço e navegador para acessar os mesmos registros.

## Dados

O botão **Demonstração** permite alternar para **Meus dados**. Perfil, rotinas, sessões, refeições, produtos, receitas e evolução ficam no armazenamento local do navegador. Limpar os dados do navegador remove os registros.

## Escopo da versão inicial

- Base local selecionada da TACO e TBCA, com referências na interface e medidas caseiras aproximadas.
- Identificação de descrições por regras locais e alimentos cadastrados. Alimentos desconhecidos, medidas e preparos pendentes precisam de revisão.
- Demonstrações de movimento esquemáticas em animação, com pausa.
- Gasto diário opcional pela equação de Mifflin–St Jeor e fator de atividade. O treino já está incluído no fator.
- Projeção teórica disponível a partir de quatro dias completos. Dias sem dados ficam ausentes, e refeições salvas preservam seus valores quando receitas são alteradas.

## Verificação realizada

Fluxos exercitados no Edge em 390, 768 e 1.440 pixels. Foram verificados salvamento e duplicação de rotina, retomada após recarga, conclusão de sessão, revisão de descrição, edição de refeição, perfil, saldo semanal, produtos por rótulo, medidas caseiras, preservação de receitas antigas e persistência dos registros. Os testes usaram um contexto de navegador isolado dos dados pessoais.
