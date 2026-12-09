# Sistema Social Media SMW

Painel estático para a rotina de redes sociais, publicado no GitHub Pages. HTML, CSS e JavaScript, sem dependências de execução ou etapa de build.

- Instagram: SMW, Thiago Oficial, Aline Oficial, Sovida, Thiago Reserva e Aline Reserva.
- TikTok: Sovida (loja) e SMW.
- Cronograma mensal, copies (✓ gravado / X precisa gravar), vídeos originais, fotos, ideias, metas e registros de programação.
- Checklist diário e recorrente, avisos para o próximo dia e tarefas mensais.
- Conteúdo em localStorage e anexos em IndexedDB. Backup JSON completo inclui os arquivos sem compressão.

## Uso e limites

Os dados são locais ao navegador e aparelho. Não há autenticação, banco compartilhado, publicação automática nas redes nem sincronização entre usuários. O código do site é público; conteúdos preenchidos não são enviados ao repositório. Exporte backups regularmente em **Dados e backup**. Importe o arquivo para transferir o planejamento para outro aparelho. A importação mescla identificadores: os itens correspondentes são atualizados e os demais são mantidos.

Anexos de até 250 MB por arquivo, sujeitos à cota do navegador. Prefira links do Drive para vídeos grandes. Downloads preservam o arquivo anexado. Limpar dados do navegador remove os registros e anexos locais.

## Desenvolvimento

Sirva esta pasta com qualquer servidor HTTP estático. Exemplo: `npx serve .`. Para publicar, envie os arquivos para a branch principal. O GitHub Pages usa a raiz dessa branch.

Paleta fornecida: vinho `#5B1A2E` e rosa `#F4C9D8`. Layout compacto com navegação lateral e telas por perfil.
