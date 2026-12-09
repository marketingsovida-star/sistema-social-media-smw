> Histórico da versão inicial. O acesso e a sincronização atuais são descritos em [VERIFICACAO-ACESSO.md](VERIFICACAO-ACESSO.md).

GATE: OPEN 45 (rounds used up)

# Verificação do Sistema Social Media SMW

## Testes funcionais em navegador real

- Cadastro de tarefa recorrente, conclusão e persistência após recarregar.
- Cadastro no calendário com horário; conteúdo programado visível na aba própria, sem duplicação no calendário.
- Copy com texto e caracteres HTML tratados como texto; alteração de X para ✓, filtros de gravação, busca, edição e persistência após recarregar.
- Meta com progresso numérico e barra correspondente.
- Anexo de imagem salvo em IndexedDB, prévia e recuperação após recarregar.
- Download do original com SHA-256 idêntico ao arquivo enviado.
- Exportação de backup completo com cinco registros de teste e anexo; limpeza de metadados e restauração pelo arquivo, incluindo a prévia do anexo.
- Exclusão com confirmação.
- Menu móvel com estado acessível e navegação fechada removida do foco.
- TikTok com exatamente três abas: cronograma, programados e metas.
- Sem rolagem horizontal da página nas larguras 1440, 1024, 820, 768, 390 e 320.
- Console da sessão de teste: zero erros e zero avisos.

Os registros de teste ficaram somente no navegador de verificação e não foram incluídos no código ou na imagem de compartilhamento.

## Critérios visuais

Tipo: aplicativo de planejamento. Cores fornecidas pelo usuário: vinho `#5B1A2E` e rosa `#F4C9D8`. DM Sans na interface e Instrument Serif no banner. Voz operacional em português brasileiro, com a legenda de gravação esclarecida pelo usuário. Sem fatos comerciais, depoimentos ou resultados inventados. Sem fotografias de terceiros ou imagens de referência republicadas.

O verificador de landing pages da skill de design exige seções de tela inteira, um menu horizontal e efeitos de apresentação. Esses requisitos divergem do pedido explícito de um painel compacto com menu lateral. Também interpreta rotas por hash como âncoras ausentes e o menu móvel fechado como elemento fora da tela. As rotas e o menu foram verificados funcionalmente em navegador real. Nenhuma alteração foi feita nos verificadores para ocultar os resultados.

As pendências automáticas são registradas abaixo, sem declarar aprovação geral do verificador. Não foram usadas dispensas formais. A revisão visual foi feita em capturas do computador e celular.

## Limites de uso

Dados e anexos são locais ao navegador. Não há sincronização da equipe, autenticação ou publicação automática nas redes sociais. O backup é o mecanismo de transferência entre aparelhos. Downloads preservam o original; arquivos estão sujeitos à cota do navegador e ao limite de 250 MB por anexo. Links permitem organizar arquivos maiores.

## Publicação

GitHub Pages gratuito, branch `main`, raiz do repositório. O endereço público respondeu HTTP 200 durante a verificação inicial. A verificação da revisão final é feita após o último push.


## Resultado automático integral

```text
gate: checking index.html (software); this takes a few minutes on a CPU Chrome
gate: rounds used up; 45 FAIL open
  FAIL hero-fill        main#main > section.banner "Seu conteúdo, no lugar certo."  [1440, 390]
       the next section shows on the first screen: it starts at 200px on a 900px screen (the hero ends at 174px)
       fix: let the hero fill the first screen alone (min-height: 100svh, less above it): nothing of the next section on load
  FAIL flush            main#main > div.stats > div.stat:nth-of-type(1) "Conteúdos programados 00 no mês selecion"  [1440]
       its first line sits 0px under the top edge of div.stats, where the ground changes
       fix: give the section its padding at the edge where the ground changes (the closing call keeps a clear gap above the footer)
  FAIL flush            div.dashboard-grid > section.panel:nth-of-type(1) > div.empty > p "Crie o checklist de hoj  [1440]
       its last line sits -227px above the rule on top of section.panel:nth-of-type(2)
       fix: give the section its padding at the edge where the ground changes (the closing call keeps a clear gap above the footer)
  FAIL nav              (the first screen)  [1440]
       no nav bar across the top of the first screen (a header with the brand, the section links and the main action)
       fix: make the nav one bar from the content's left edge to its right edge, with every link and action inside it
  FAIL spill            main#main > section.banner > div.banner-art > div.art-tag "Espaço para criar"  [1440]
       runs 65px past the right edge of the panel it sits on (main#main > section.banner > div.banner-art > div.art-card)
       fix: keep the box inside the panel it starts on: shrink it, or grow the panel to hold it
  FAIL cta              main#main > div.dashboard-grid > section.panel:nth-of-type(2) "De olho em amanhã"  [1440, 390]
       the last section before the footer ends with no button
       fix: add the action: a button in the hero, one on every priced item, one in the closing section
  FAIL copy-headline    main#main > div.page-heading > div:nth-of-type(1) > h1 "Visão geral"  [1440]
       "Visão geral" does not name what is sold (gestao de redes sociais, gestao, redes, sociais, from flags); only the line under it does
       fix: put the category noun in the h1 (and who it is for, or where), in 2 to 8 words
  FAIL copy-headings    main#main > section.banner > div:nth-of-type(1) > h2 "Seu conteúdo, no lugar certo."  [1440]
       "Seu conteúdo, no lugar certo." names no product, part, place or section (2 headings like it; at most one brand line per page) (and 1 more like it: "De olho em amanhã")
       fix: name the thing in every heading: the product, a part, the place or a section noun
  FAIL heading-scale    main#main > section.banner > div:nth-of-type(1) > h2 "Seu conteúdo, no lugar certo."  [1440, 390]
       an h2 at 46px, as large as the h1 (30px) or larger
       fix: size headings by level: the h1 largest, one size per level, each level below the one above
  FAIL links            aside#sidebar > a.brand "smw. Sistema Social Media"  [1440]
       "smw. Sistema Social Media" goes to #inicio, which is not on this page
       fix: point every link at a real section, page or file
  FAIL links            nav#navigation > a.nav-item.active "Visão geral"  [1440]
       "Visão geral" goes to #inicio, which is not on this page
       fix: point every link at a real section, page or file
  FAIL links            nav#navigation > a.nav-item:nth-of-type(2) "Checklist diário"  [1440]
       "Checklist diário" goes to #checklist, which is not on this page
       fix: point every link at a real section, page or file
  FAIL links            nav#navigation > a.nav-item:nth-of-type(3) "Avisos e lembretes"  [1440]
       "Avisos e lembretes" goes to #notices, which is not on this page
       fix: point every link at a real section, page or file
  FAIL links            nav#navigation > a.nav-item:nth-of-type(4) "Tarefas do mês"  [1440]
       "Tarefas do mês" goes to #tasks, which is not on this page
       fix: point every link at a real section, page or file
  FAIL links            nav#navigation > a.nav-item:nth-of-type(5) "SM SMW"  [1440]
       "SM SMW" goes to #ig-smw/calendar, which is not on this page
       fix: point every link at a real section, page or file
  FAIL links            nav#navigation > a.nav-item:nth-of-type(6) "TO Thiago Oficial"  [1440]
       "TO Thiago Oficial" goes to #ig-thiago/calendar, which is not on this page
       fix: point every link at a real section, page or file
  FAIL links            nav#navigation > a.nav-item:nth-of-type(7) "AO Aline Oficial"  [1440]
       "AO Aline Oficial" goes to #ig-aline/calendar, which is not on this page
       fix: point every link at a real section, page or file
  FAIL links            nav#navigation > a.nav-item:nth-of-type(8) "SO Sovida"  [1440]
       "SO Sovida" goes to #ig-sovida/calendar, which is not on this page
       fix: point every link at a real section, page or file
  FAIL links            nav#navigation > a.nav-item:nth-of-type(9) "TR Thiago Reserva"  [1440]
       "TR Thiago Reserva" goes to #ig-thiago-reserva/calendar, which is not on this page
       fix: point every link at a real section, page or file
  FAIL links            nav#navigation > a.nav-item:nth-of-type(10) "AR Aline Reserva"  [1440]
       "AR Aline Reserva" goes to #ig-aline-reserva/calendar, which is not on this page
       fix: point every link at a real section, page or file
  FAIL links            nav#navigation > a.nav-item:nth-of-type(11) "SO Sovida (loja)"  [1440]
       "SO Sovida (loja)" goes to #tt-sovida/calendar, which is not on this page
       fix: point every link at a real section, page or file
  FAIL links            nav#navigation > a.nav-item:nth-of-type(12) "SM SMW"  [1440]
       "SM SMW" goes to #tt-smw/calendar, which is not on this page
       fix: point every link at a real section, page or file
  FAIL links            a#backup-nav "Dados e backup"  [1440]
       "Dados e backup" goes to #backup, which is not on this page
       fix: point every link at a real section, page or file
  FAIL field-label      input#month-picker  [1440]
       a input[type=month] without a label you can see: only an aria-label names it
       fix: put a <label for> with the field's name above it (references/system.md, Forms); a placeholder is no label
  FAIL moment-none      (the page)  [1440]
       a software page (--type) deals no moment: every kind carries one, two on a long page (moments.md)
       fix: deal one (moments.mjs pick --page software) and mount it in its own section
  FAIL hero-screen      main#main > div.page-heading "Visão geralquarta-feira, 9 de dezembro ·"  [1440]
       the hero ends at 174px on a 900px screen, 726px above the fold: it ends at the fold, 1px either way (SR-1)
       fix: make the hero exactly one screen (height: 100svh, its content fitted inside), never taller or shorter
  FAIL hero-screen      main#main > section.banner "Sistema Social Media SMWSeu conteúdo,no "  [1440]
       700px of the next section shows on the first screen (from 200px on a 900px screen): nothing below the hero shows at load (SR-1)
       fix: end the hero at the fold so nothing of the next section shows at load (hero height: 100svh)
  FAIL section-height   div.shell > footer "Social Media SMW Planejamento com intenç"  [1440]
       the section is 46px tall (0.1 screens), 854px short of one screen (900px): every section after the hero is one screen or two, 2px either way (SR-2)
       fix: set the section to one screen or two (height: calc(var(--h,1) * 100vh), --h 1 or 2) and cut or split its content to fit
  FAIL section-height   main#main > div.stats "Conteúdos programados00no mês selecionad"  [1440]
       the section is 83px tall (0.1 screens), 817px short of one screen (900px): every section after the hero is one screen or two, 2px either way (SR-2)
       fix: set the section to one screen or two (height: calc(var(--h,1) * 100vh), --h 1 or 2) and cut or split its content to fit
  FAIL one-section      main#main > div.page-heading > div:nth-of-type(1) > h1 "Visão geral"  [1440]
       the screen at scroll 0px (stride 0) shows 225px of section 2 and the heading of section 1 whole and the content of 4 sections, over 24px each beside section 4: a screen shows one section (another may peek 8px, 24px WARN)
       fix: make each section exactly one screen or two, so a screen shows one section and no neighbour peeks
  FAIL one-heading      section.panel:nth-of-type(2) > div.panel-head > div > h2 "De olho em amanhã"  [1440]
       the section holds 2 h2 headings: one per section, first in its .wrap (SR-5)
       fix: give each section one h2, first in its .wrap, and the hero only its h1
  FAIL one-heading      section.panel:nth-of-type(1) > div.panel-head > div > h2 "Checklist de hoje"  [1440]
       headings of two sections show whole on one screen at 1 of 1 scroll positions (100%; at scroll 0px), here with "Seu conteúdo,no lugar certo.": at most 3% on a desktop (SR-5)
       fix: make the sections one screen tall so their headings sit a screen apart and two never share one
  FAIL container-edges  main#main > div.page-heading "Visão geralquarta-feira, 9 de dezembro ·"  [1440]
       the content of section 1 runs 288px from the left and 40px from the right (read from its outermost blocks: no .wrap): 288 and 40px are not one margin; the margin is 64-120px at 1440px (one container, equal margins, 2px e
       fix: use one container on every section and the nav (.wrap): one margin left and right, 64-120px on a desktop, 16-24px on a phone
  FAIL container-edges  main#main > section.banner "Sistema Social Media SMWSeu conteúdo,no "  [1440]
       the content of section 2 runs 326px from the left and 78px from the right (read from its outermost blocks: no .wrap): the page's container starts at 288px; 326 and 78px are not one margin; the margin is 64-120px at 1440p
       fix: use one container on every section and the nav (.wrap): one margin left and right, 64-120px on a desktop, 16-24px on a phone
  FAIL container-edges  main#main > div.stats "Conteúdos programados00no mês selecionad"  [1440]
       the content of section 3 runs 288px from the left and 40px from the right (read from its outermost blocks: no .wrap): 288 and 40px are not one margin; the margin is 64-120px at 1440px (one container, equal margins, 2px e
       fix: use one container on every section and the nav (.wrap): one margin left and right, 64-120px on a desktop, 16-24px on a phone
  FAIL container-edges  a.skip "Pular para o conteúdo"  [1440]
       a <a> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (SR-6)
       fix: build the page as header.nav, a main of sections (each one in-flow .wrap plus background layers) and footer.closing
  FAIL container-edges  aside#sidebar "smw.Sistema Social Media Visão geralChec"  [1440]
       a <aside> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (and 6 more like it: "Planejamento/Visão geral", "Visão geralquarta-feira,", "Sistema Social Media SMW") (SR-6)
       fix: build the page as header.nav, a main of sections (each one in-flow .wrap plus background layers) and footer.closing
  FAIL container-edges  div.shell > footer > span "Planejamento com intenção."  [1440]
       1 text block starts on a left line at x 1269, 981px from the container's left: text starts on the container's left, or on one split line (x 761, 856, 951) (SR-6)
       fix: start the text on the container's left, or on the one split line every split shares
  FAIL container-edges  section.panel:nth-of-type(2) > div.panel-head > div > h2 "De olho em amanhã"  [1440]
       the h2 starts 660px right of the container's left: every h1 and h2 starts on it, 2px either way (and 4 more like it: x 488, x 471, x 311) (SR-6)
       fix: start the text on the container's left, or on the one split line every split shares
  FAIL container-edges  main#main > div.dashboard-grid > section.panel:nth-of-type(1) "Checklist de hojeUm passo d  [1440]
       a box over half the container wide runs 288-905px, not on the container's lines at 288-1400px (SR-6)
       fix: run the picture or box from the container's left line to its right line, or put it in a row or a split
  FAIL flush            input#month-picker  [390]
       its last line sits 0px above the lower edge of div.page-heading, where the ground changes to section.banner
       fix: give the section its padding at the edge where the ground changes (the closing call keeps a clear gap above the footer)
  FAIL flush            main#main > div.stats > div.stat:nth-of-type(1) "Conteúdos programados 00"  [390]
       its first line sits 0px under the top edge of div.stats, where the ground changes
       fix: give the section its padding at the edge where the ground changes (the closing call keeps a clear gap above the footer)
  FAIL text-only        main#main > div.dashboard-grid > section.panel:nth-of-type(2) "De olho em amanhã"  [390]
       the closing section is only text: no picture, icon, mock or effect in it
       fix: give the section a visual: a photograph that fits, the real icons, or a UI fragment on a ground
  FAIL off-viewport     aside#sidebar "smw. Sistema Social Media Visão geral Ch"  [320]
       at 320px wide it runs 248px past the screen's left edge (cut there: the page clips what runs past it)
       fix: keep it inside the screen at this width: let it shrink, wrap or stack
  FAIL container        page  [1440, 390]
       no .wrap
       fix: put the content in one .wrap
  20 WARN (not blocking), first: flush section.panel:nth-of-type(1) > div.panel; copy-buttons nav#navigation > a.nav-item.active "Visã; copy-actions (the page); off-grid main#main > section.banner > div:nth-of-; off-grid section.panel:nth-of-type(2) > div.panel
Stop fixing: put these open FAILs and the waivers in your report, then finish.
GATE: OPEN 45 (rounds used up)

```


## Desempenho

```text

perf index.html @ 1440px
  PASS  host CPU load (before/after)               19/22 %        
  PASS  total transfer                             100.4 KiB      html 1.7K  css 6K  js 12.4K  font 78.3K  other 2.1K
  PASS  requests                                   9              9 by load
  PASS  images bytes                               0 KiB          0 files
  PASS  JS parsed                                  37.8 KiB       1 files, 12.4K gz
  PASS  CSS                                        6 KiB          2 files
  PASS  font families                              2              DM Sans, Instrument Serif
  PASS  font files                                 3              78.3K
  PASS  font bytes                                 78.3 KiB       
  PASS  images without width+height                0              
  PASS  below-fold images not lazy                 0              
  PASS  oversized images (natural > 2.2x shown)    0              
  PASS  WebGL live at load                         0              
  PASS  WebGL live at bottom                       0              
  PASS  WebGL peak live                            0              0 contexts made in all
  PASS  long tasks                                 0              runs 3, 0..1, max 96ms
  PASS  blocking time                              0 ms           runs 3, 0..46 ms; at load 0ms
  PASS  FCP (CPU, relative)                        216 ms         runs 3, 196..592
  PASS  LCP (CPU, relative)                        236 ms         runs 3, 216..628, h2
  PASS  layout shift                               0.007          runs 3, 0.007..0.009; at load 0.007
  PASS  modules loaded, never mounted              0              
  PASS  broken requests                            0              
  PASS  page height                                1 screens      DOM 202 nodes

perf index.html @ 390px
  PASS  host CPU load (before/after)               19/22 %        
  PASS  total transfer                             99.6 KiB       html 1.7K  css 5.6K  js 12.4K  font 78.3K  other 1.7K
  PASS  requests                                   8              8 by load
  PASS  images bytes                               0 KiB          0 files
  PASS  JS parsed                                  37.8 KiB       1 files, 12.4K gz
  PASS  CSS                                        5.6 KiB        2 files
  PASS  font families                              2              DM Sans, Instrument Serif
  PASS  font files                                 3              78.3K
  PASS  font bytes                                 78.3 KiB       
  PASS  images without width+height                0              
  PASS  below-fold images not lazy                 0              
  PASS  oversized images (natural > 2.2x shown)    0              
  PASS  WebGL live at load                         0              
  PASS  WebGL live at bottom                       0              
  PASS  WebGL peak live                            0              0 contexts made in all
  PASS  long tasks                                 0              runs 3, 0..1, max 73ms
  PASS  blocking time                              0 ms           runs 3, 0..23 ms; at load 0ms
  PASS  FCP (CPU, relative)                        176 ms         runs 3, 144..276
  PASS  LCP (CPU, relative)                        188 ms         runs 3, 176..312, h2
  PASS  layout shift                               0.000          runs 3, 0.000..0.000; at load 0.000
  PASS  modules loaded, never mounted              0              
  PASS  broken requests                            0              
  PASS  page height                                1.5 screens    DOM 202 nodes

SUMMARY index.html: 0 FAIL, 0 WARN  -> PASS

```

Verificações adicionais: tarefa com mês de referência independente da data; aviso de amanhã visível no início. Ambos passaram. Sintaxe JavaScript e git diff --check sem erros.
