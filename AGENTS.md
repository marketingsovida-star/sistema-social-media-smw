# Sistema Social Media SMW

## Escopo

Este é o site unificado SMW. Em 11/12/2026, o usuário pediu uma entrada com seletor Social Media / Suporte. A área de suporte fica em `suporte/`, no mesmo site e projeto Supabase, com dados e permissões separados. O projeto irmão `suporte-smw` passa a ser apenas a origem histórica da primeira versão. Não alterar os demais sites.

## Acesso por área

- Login único na raiz, com ID ou e-mail, senha, escolha da área e “Lembrar dispositivo”.
- `access.js` valida a senha no Auth e então consulta as associações de área. Credenciais válidas para outra área geram “área errada”; senha inválida permanece com erro de autenticação.
- A conta original de social media continua em `smw_members`. A conta autorizada do suporte está somente em `support_members`. Não colocar IDs, e-mails ou senhas reais no código.
- `session.js` preserva sessões antigas; novas sessões ficam em sessionStorage sem “Lembrar dispositivo” e em localStorage quando marcado. As duas áreas usam a mesma sessão. Sair limpa a sessão e retorna ao seletor.
- Toda entrada em `suporte/` exige associação no servidor. Não depender de esconder telas para restringir acesso. RLS e buckets continuam separados.
- Anexos do suporte em `support-files`, privados. Função `support-ai` verifica usuário e associação internamente; sem segredo/modelo, informa que a IA não está configurada.

O usuário pediu para usar a conta de marketing do GitHub (`marketingsovida-star`) e autorizou publicar as alterações solicitadas neste sistema. Repositório: `marketingsovida-star/sistema-social-media-smw`. A branch `main` publica automaticamente a raiz no GitHub Pages. URL: https://marketingsovida-star.github.io/sistema-social-media-smw/.

## Requisitos preservados

- Página inicial compacta; navegação lateral e telas por perfil. Não converter em landing page longa.
- Paleta vinho `#5B1A2E` e rosa `#F4C9D8`.
- Copies: **✓ já foi gravado**, **X precisa gravar**. O usuário esclareceu explicitamente essa legenda.
- Os seis perfis de Instagram têm todas as abas. Os dois de TikTok têm cronograma, programados e metas.
- Manter arquivos originais nos downloads e backups.

## Implementação e publicação

`index.html`, `style.css`, `app.js` e `cloud.js` compõem o aplicativo. O cliente oficial do Supabase é empacotado localmente em `vendor/supabase.js`; execute `npm ci` e `npm run build` apenas ao atualizar a dependência. `npm run check` verifica a sintaxe. Use um servidor HTTP e um navegador real para verificar mudanças de comportamento.

Não incluir dados de teste, backups, credenciais, anexos particulares ou diretórios de verificação no Git. O usuário pediu explicitamente que o ID e a senha não apareçam no GitHub. Nenhum valor real de acesso deve ser documentado aqui.

O aplicativo usa Supabase Auth, dados com RLS e buckets privados no projeto `tdkxexkctpswzoyagqcj`, da organização SóVida, no plano gratuito. Não alterar os outros projetos Supabase. `cloud.js` contém apenas URL e chave publicável; nunca incluir chave administrativa ou `service_role`.

Novos conteúdos ficam na conta, sincronizados entre aparelhos. localStorage/IndexedDB são usados para sessão e migração da versão antiga. Preservar o controle de versões das linhas para evitar sobreposição de edições concorrentes. Nenhuma operação pode aparecer como salva antes da confirmação do servidor.

Após uma alteração solicitada e verificada, faça commit, push para `main` e confirme a publicação no GitHub Pages. Não é necessário pedir novamente a autorização de publicação já dada pelo usuário.

Atualizar os parâmetros de versão dos assets em `index.html` e das importações em `app.js` / `cloud.js` quando esses arquivos mudarem, para evitar mistura de versões em navegadores com cache. Ao atualizar o SDK, manter a versão da importação alinhada ao lockfile.

## Rotina da equipe

Avisos entram no checklist na data marcada, sem cópias nem gravações automáticas duplicadas. Pendências de avisos permanecem até conclusão. Usar America/Sao_Paulo para a rotina em todos os dispositivos; routine.js contém regras de datas, perfis e atrasos, com testes em tests/routine.test.js.

Tarefas, checklist e avisos podem ser gerais ou vinculados a um perfil de Instagram/TikTok; a agenda usa a data marcada, e não o mês de referência. Preservar anexos e links opcionais quando um aviso aparece no checklist. O alerta de atrasos é condicional e abre a lista com a primeira pendência em foco.

O checklist da página inicial mostra todas as tarefas do dia, sem limite de itens, sem rolagem interna e sem exigir navegação para outra aba. A lista e a página crescem conforme as tarefas são adicionadas, conforme pedido posterior do usuário.

A agenda mantém células com altura fixa e títulos em uma linha com reticências. Acima de três itens no dia, mostrar dois e um botão destacado para a lista completa, preservando edição, anexos e data de inclusão.
