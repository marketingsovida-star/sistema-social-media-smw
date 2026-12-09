# Acesso protegido e sincronização

## Resultado

Projeto Supabase separado, na organização SóVida, criado com cotação de custo zero. O aplicativo mantém os perfis, abas, calendário, cores e rotina existentes; acrescenta login, saída de sessão e armazenamento privado na conta.

## Verificações de API e permissões

Quinze verificações passaram: leitura e escrita anônimas negadas; senha incorreta rejeitada; dois logins independentes aceitos; associação autorizada conferida; tarefa visível em outra sessão; edição antiga rejeitada; versão mais recente preservada; escrita em outro proprietário negada; download anônimo negado; URL pública de anexo negada; download autenticado de arquivo original em outra sessão; endpoint temporário de provisionamento desativado; saída de sessão confirmada.

Uma consulta adicional com identidade autenticada não autorizada retornou zero associações e zero itens. As tabelas têm RLS, as regras de atualização incluem `USING` e `WITH CHECK`, e o RPC de escrita usa `SECURITY INVOKER`, sem privilégios elevados. Nenhuma decisão de autorização usa metadados editáveis pelo usuário.

## Verificações na interface

- Login com a conta solicitada, sem ID ou senha definidos nos arquivos publicados.
- Criação de tarefa em uma sessão, leitura em outro navegador, conclusão no segundo e atualização automática no primeiro.
- Persistência após recarregar a página.
- Falha de rede simulada durante o salvamento: mensagem de erro e formulário preservado; nova tentativa salva com sucesso.
- Transferência automática de tarefa da versão local anterior, com remoção do registro local somente após confirmação do servidor.
- Upload de anexo na primeira sessão, prévia e download na segunda, com bytes idênticos ao original.
- Exportação e importação de backup da conta com três itens e um anexo.
- Saída de sessão e recarga sem acesso ao painel; dados só voltam após login.
- Login sem rolagem horizontal em 1440, 390 e 320 pixels; painel de perfil conferido em 390 e 320 pixels.

Os dados e anexos temporários foram identificados e removidos após os testes, sem apagar dados de outros usuários ou projetos. Uma mensagem de erro de rede durante a simulação foi esperada.

## Auditoria automática

O endpoint `get_issues` apresentou erro interno. A auditoria de segurança alternativa `get_advisors` funcionou e retornou um aviso: verificação de senhas vazadas desativada. Essa proteção adicional é uma configuração do serviço; a validação da senha pelo Supabase Auth e o controle de acesso aos dados foram testados. [Descrição e configuração da proteção adicional](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection).

O relatório de layout de `VERIFICACAO.md` registra a versão inicial do painel. Não é um relatório de segurança nem comprovação de login desta revisão. Os testes desta revisão estão neste arquivo.

## Limites

Salvar requer conexão com a internet. Atualizações de outros acessos chegam em aproximadamente cinco segundos, sem interromper uma edição aberta. Anexos de até 50 MB ficam na conta; arquivos maiores devem ser organizados por link, conforme o limite do plano gratuito. Dados da versão anterior precisam ser transferidos no navegador de origem ao menos uma vez.

A varredura dos arquivos publicáveis e do histórico Git não encontrou o ID, a senha ou a credencial temporária de provisionamento. A auditoria de dependências de execução retornou zero vulnerabilidades. Sintaxe JavaScript e git diff --check passaram.

## Área de Drives na página inicial

Cadastro, edição de nome/descrição/link, persistência após recarregar, exibição independente do mês e sincronização em outro contexto de navegador verificados. URL incompleta rejeitada; link configurado para abrir em nova aba. Cancelamento e confirmação de exclusão testados; a exclusão remove somente o atalho do sistema. Conferência em 390 e 320 pixels sem rolagem horizontal. Uma interrupção de conexão preservou o formulário e a nova tentativa salvou corretamente. O Drive temporário foi excluído; os demais registros da conta foram preservados. As regras de RLS e permissões existentes não foram alteradas.

## Rotina, perfis, anexos e atrasos

Oito testes de domínio passaram: virada do dia em Brasília, meses/anos, aviso que entra no checklist sem duplicação e preserva anexos/perfil, pendências e conclusão, recorrência, separação de perfis de Instagram/TikTok e tarefas gerais, datas do cronograma e regras de atraso. No navegador real: cadastro e reatribuição de perfil, remoção do vínculo geral, agenda correspondente, virada de dia simulada com Date.now real preservado, conclusão persistente do aviso, anexo opcional com prévia e download de bytes idênticos, link opcional e exclusão dos registros temporários.

As prévias do alerta e da lista de atrasos foram produzidas com dados de exemplo interceptados somente no navegador e escrita bloqueada; nenhum atraso fictício foi inserido na conta. O atalho levou à lista de pendências e focou a tarefa mais antiga. Sem atrasos, os indicadores normais voltaram. Layout verificado em 1600x900 e larguras móveis de 390 e 320 pixels; controles da faixa superior foram movidos para a lateral, preservando o banner compacto.

## Checklist completo na página inicial

Removidos o limite de três itens, o atalho de checklist completo e a rolagem interna desse painel. Verificação visual em navegador com dados locais de exemplo: sete tarefas exibidas, expansão para dez após atualização e ausência de altura máxima ou rolagem interna em 1440x900, 1024x700 e 390x844. Os dados de exemplo não foram enviados ao servidor.

## Agenda organizada por dia

Corrigida a regra de estilo que aplicava o tamanho circular da data aos títulos das tarefas. As células mantêm 108 px de altura e exibem até três títulos em uma linha, com reticências. Dias com mais itens mostram dois títulos e um botão vinho com a contagem, abrindo todos os itens do dia em uma janela com edição e inclusão na data correta.

Nove testes de domínio passaram. No navegador real, com dados de exemplo interceptados e escrita bloqueada: título simples, títulos longos com/sem espaços, dia com sete itens, lista completa, edição de tarefa/conteúdo, inclusão com data correta e fechamento por Escape. Medidas em 1440, 390 e 320 px confirmaram células de altura igual, títulos em uma linha, ausência de sobreposição e de rolagem horizontal. Nenhum registro fictício foi enviado à conta.
