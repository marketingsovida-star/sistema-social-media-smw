# Acesso unificado — 11/12/2026

O usuário autorizou reunir Social Media e Suporte no mesmo site, com contas distintas. A infraestrutura Supabase existente foi mantida no plano gratuito. Foram criadas tabelas, funções e bucket próprios do suporte; os sete registros existentes do social media foram preservados.

## Testes concluídos

- Sintaxe JavaScript e 23 testes automatizados passaram, incluindo datas, recorrências, lembretes vinculados e armazenamento de sessão.
- Login real do suporte, com a área Social Media selecionada: senha validada e mensagem de área incorreta, sem exibir o painel social.
- Trocar para a área correta abre o suporte com a sessão já validada.
- Sem “Lembrar dispositivo”: token presente somente em sessionStorage, ausente de localStorage.
- Com “Lembrar dispositivo”: token presente somente em localStorage; uma nova instância de navegador com o estado persistido entra automaticamente.
- Sair retorna ao seletor e remove a sessão dos dois armazenamentos. Acesso direto à URL do suporte sem sessão retorna ao login.
- RLS com a identidade do suporte: nenhum registro ou associação do social media visível; escrita do suporte confirmada em transação revertida.
- RLS com a identidade original do social media: sete registros originais preservados, nenhum registro ou associação do suporte visível; função de escrita do suporte rejeitada.
- Cadastro temporário real criado pela interface, recarregado e removido. Anexo privado acessível via URL assinada e inacessível pelo endpoint público. A tentativa de leitura pública negada produz o erro HTTP esperado no console do teste.
- Sincronização automática de inclusão e exclusão confirmada entre dois contextos de navegador independentes, sem atualizar manualmente a página.
- Ao final dos testes, nenhuma tarefa ou arquivo artificial permanece no suporte. As associações de cada área continuam separadas.

## Credenciais e operações no servidor

As contas são cadastradas pelo Supabase Auth. A conta original não teve senha ou dados alterados. O acesso do suporte foi provisionado pela API administrativa no servidor. O endpoint temporário de provisionamento foi desativado após a criação e substituído por resposta 404, com verificação JWT ativada. Nenhuma senha, token administrativo ou dado de acesso foi incluído no código público, nos commits ou nesta documentação.

A função `support-ai` autentica pelo Auth e exige associação de suporte antes de consultar registros ou chamar o provedor. Sem chave e modelo, retorna estado não configurado. Os testes de autenticação e dados não geraram chamadas pagas de IA.

O verificador do Supabase concluiu a avaliação de segurança, sem achados críticos. Ele reportou o aviso preexistente de proteção contra senhas vazadas desativada. A configuração da conta não foi alterada: [documentação da proteção de senhas](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection).
