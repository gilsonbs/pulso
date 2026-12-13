# Pulso web

App de treinos e alimentação com login pela conta ChatGPT e sincronização entre aparelhos. Hospedagem privada, acessível ao proprietário da conta.

## Desenvolvimento

Execute `node scripts/build.mjs` para gerar o Worker, recursos embutidos e migrações em `dist/`. O build usa apenas módulos nativos do Node.js. O frontend pode ser visualizado com `python -m http.server 4173`. A sincronização usa o servidor hospedado e a autenticação da plataforma.

## Hospedagem e dados

A identidade do projeto e o banco D1 estão em `.openai/hosting.json`. Sites provisiona o banco e aplica as migrações de `drizzle/`. A identidade autenticada isola os registros. Cada gravação verifica a versão anterior para detectar alterações concorrentes.

Alterações ficam em cache durante falhas de conexão e são reenviadas. Registros diferentes são combinados. Se dois aparelhos alterarem o mesmo registro, o app pede uma escolha em Minha conta.

As credenciais temporárias do repositório são fornecidas por Sites e devem permanecer fora dos arquivos. A publicação usa `site-workflow.mjs` e as ferramentas nativas de Sites.

## Limites

Base local inicial TACO/TBCA, interpretação de descrições por regras e animações esquemáticas. Refeições preservam seus valores quando receitas são editadas. Demonstração e registros pessoais ficam separados.

Os dados do endereço local antigo ficam no navegador daquela origem. Novos registros no endereço publicado são sincronizados pela conta.
