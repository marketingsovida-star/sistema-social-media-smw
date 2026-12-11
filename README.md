# Sistema SMW — Social Media e Suporte

Entrada única com seleção da área antes do login. A área Social Media permanece na raiz e a área Suporte fica em `suporte/`, no mesmo site. As contas têm permissões separadas no banco; uma conta de uma área não lê nem altera os dados da outra.

O campo aceita o ID original do social media ou o e-mail do acesso autorizado para o suporte. Depois de validar a senha, o sistema indica “área errada” quando a conta pertence à outra área. “Lembrar dispositivo” mantém a sessão entre acessos; desmarcado, a sessão fica apenas na aba. O botão Sair fica na base da lateral, abaixo do perfil, e encerra a sessão local.

O suporte inclui tarefas, lembretes, agenda, expedição, atendimentos, histórico e anexos privados. Tabelas `support_members` / `support_records` e bucket `support-files` são separados das tabelas e arquivos do social media. A função de IA está publicada, mas depende de chave e modelo cadastrados no servidor; a interface verifica a conexão real. Não há integração automática com transportadoras.

Validação das permissões e sessões: consulte `VERIFICACAO-AREAS.md`. Não existem credenciais ou dados de clientes neste repositório.

Painel compacto para a rotina de redes sociais, com login e planejamento sincronizado entre aparelhos. Interface publicada no GitHub Pages; autenticação, dados e anexos privados no projeto Supabase exclusivo deste sistema.

- Instagram: SMW, Thiago Oficial, Aline Oficial, Sovida, Thiago Reserva e Aline Reserva.
- TikTok: Sovida (loja) e SMW.
- Cronograma mensal, copies (✓ gravado / X precisa gravar), vídeos, fotos, ideias, metas e registros de programação.
- Checklist diário e recorrente, avisos que entram automaticamente na data marcada e tarefas mensais. Pendências de avisos permanecem até serem concluídas.
- Tarefas gerais ou vinculadas a perfis de Instagram/TikTok, com presença no cronograma por data.
- Imagem, vídeo e link do Drive opcionais nas tarefas e avisos; arquivos preservados sem compressão.
- Alerta de atrasos no início somente quando houver pendências vencidas, com acesso direto à lista destacada.
- Exportação e importação de backup completo, preservando arquivos originais.
- Drives na página inicial: nome, descrição e link editáveis, disponíveis em todos os meses e sincronizados na conta.

## Acesso e dados

O ID e a senha não são definidos no código. Um ID digitado é convertido em um identificador interno para o Supabase Auth; e-mails são verificados diretamente. A conta autorizada é cadastrada no servidor; não existe botão de cadastro público no painel. O acesso depende da associação habilitada em smw_members (social media) ou support_members (suporte), que o usuário do aplicativo não pode criar ou alterar.

O banco usa Row Level Security em todas as tabelas. Os anexos ficam em um bucket privado, com acesso restrito ao proprietário autorizado. A configuração pública do projeto em cloud.js não é uma senha nem uma chave administrativa. Não colocar chaves secretas, service_role, senhas ou IDs reais de acesso neste repositório.

As mudanças são confirmadas no servidor antes de aparecerem como salvas. Outros acessos atualizam o planejamento em aproximadamente cinco segundos, quando a tela está aberta e sem um formulário de edição. Edições conflitantes são rejeitadas para preservar a versão mais recente. É necessário estar online para salvar. A sessão permanece neste navegador até sair ou expirar; o botão Sair limpa o painel e encerra a sessão local.

Dados locais da versão anterior são transferidos para a conta após o login no aparelho de origem, sem substituir itens que já existem no servidor. Se algum anexo antigo não puder ser transferido, os dados locais correspondentes são preservados e a área Dados e backup permite tentar novamente. Não apagar o navegador de origem antes de concluir essa transferência.

O plano gratuito permite anexos de até 50 MB por arquivo, sujeitos à cota de armazenamento. Para vídeos maiores, use um link para o original. O limite é do [Supabase Free](https://supabase.com/docs/guides/storage/uploads/file-limits). A programação nas redes sociais continua sendo feita pela equipe nas próprias plataformas.

## Desenvolvimento e publicação

Sirva a raiz com qualquer servidor HTTP estático. Os módulos de navegador são app.js e cloud.js. O cliente oficial do Supabase está empacotado localmente em vendor/supabase.js; as versões exatas e o lockfile estão no repositório.

Execute npm ci e npm run build ao atualizar a dependência do cliente. npm run check verifica a sintaxe.

O arquivo backend/schema.sql documenta a estrutura aplicada ao projeto exclusivo. Não contém contas, senhas ou registros de conteúdo. Novas contas devem ser criadas por um administrador no Supabase Auth e habilitadas em smw_members pelo servidor.

Push para main publica a raiz no GitHub Pages. Os dados preenchidos pelo usuário não são enviados ao GitHub. Consulte [a verificação de acesso e sincronização](VERIFICACAO-ACESSO.md).

A rotina usa o horário de Brasília (America/Sao_Paulo) em todos os aparelhos. A mudança de dia atualiza o checklist mesmo sem alteração dos dados no servidor. Execute npm test para verificar as regras de datas, perfis e atrasos.
