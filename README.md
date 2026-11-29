# luizreis.com.br — memória do projeto

> **Para quem é este arquivo:** modelos de IA (e pessoas) que forem continuar o trabalho neste repositório.
> Ele registra **o que existe, por que existe, o que já foi tentado e rejeitado, e as armadilhas técnicas** encontradas.
> Leia inteiro antes de mexer. Atualize ao final de cada sessão de trabalho (seção 11).

Última atualização: 29/10/2026.

---

## 0. Resumo em 30 segundos

- **O que é:** site pessoal/profissional de **Luiz Reis**, *Analytics Engineer · Data & Analytics*. A ideia é um "LinkedIn turbinado", com trajetória, cursos, projetos e stack.
- **Fase atual:** o design system (`assets/design_system.html`) está aprovado e o **site (`index.html`) está construído** (seção 11.5), com conteúdo em `assets/i18n/pt.json` e `en.json`. Agora estamos **preenchendo os projetos reais**, um por vez (seção 12). Para rodar localmente, veja a seção 11.
- **Visual aprovado hoje:** tema **escuro "Noite & Teal"**. É o fundo `#050505` e o tema `teal_asimov` da Asimov, com a **cena WebGL "Aura"** da Asimov fixa atrás da página inteira, mais a camada de paisagem (`.landscape-layer`), igual ao Asimov. O nome "Luiz Reis" fica em Fraunces reto numa linha só, com "Reis" em teal. A foto real fica à direita, com entrada em **cortina**, e um card de query por cima.
- **Usuário:** fala português (pt-BR) e não tem formação de designer. Diz com frequência que "não sabe exatamente o que quer". O que funcionou melhor foi **mostrar opções lado a lado em páginas de comparação** e deixar que ele escolha (ver seção 9).

---

## 1. Estrutura de pastas

```
/Users/luizreis/Documents/luizreis.com.br/        ← PROJETO (tudo é criado aqui)
├── README.md                                     ← este arquivo
└── assets/
    ├── design_system.html          (~390 KB)  ← ARQUIVO PRINCIPAL, versão atual aprovada
    ├── design_system.v1-lettering.html         ← backup: 1ª versão (branca, nome vazado, ícones flutuando)
    ├── design_system.v2-azul.html              ← backup: com foto, paleta azul/violeta (antes da troca de cor)
    ├── design_system.v3-petroleo.html          ← backup: paleta clara "Petróleo & Menta" (antes do tema escuro)
    ├── hero_noite.html             (~250 KB)  ← PROTÓTIPO do hero escuro (seletores de fundo/intensidade/20 cores)
    ├── portrait_efeitos.html                   ← comparação de 5 entradas da foto (cortina, fatias, revelação, íris, vidro)
    ├── paleta_opcoes.html                      ← comparação 1: 4 paletas claras coloridas (A–D)
    ├── paleta_neutras.html                     ← comparação 2: 8 paletas neutras (todas rejeitadas)
    ├── paleta_acento.html                      ← comparação 3: 8 paletas "meio-termo" (gostou da 7 e da 8)
    ├── paleta_marca_noite.html                 ← comparação 4: 5 marca-textos + 5 escuras
    └── img/
        ├── DSC00303.jpg            (10 MB)    ← FOTO ORIGINAL do Luiz (Sony ILCE-6600, Lightroom). NÃO publicar.
        ├── luiz-reis-1400.jpg      (348 KB)   ← versão web, sem EXIF, 1400×2100
        ├── luiz-reis-800.jpg       (119 KB)   ← versão web, sem EXIF, 800×1200
        ├── asimov-landscape-1280.webp         ← copiadas das referências (usadas em cards/especimens)
        ├── lumina-sunset-arc.webp
        └── sora-blocks-1080.jpg
```

**Referências (somente leitura, NUNCA alterar):** `/Users/luizreis/Documents/ds-apps-templates/`

Os arquivos do projeto **não podem depender** da pasta de referências. Imagens e código das referências são **copiados** para dentro de `assets/` (ou embutidos no HTML), sempre com caminhos relativos.

---

## 2. O pedido original (prompt da 1ª sessão, resumido)

O usuário pediu um design system **único**, misturando referências de forma criativa, "sem colagem e sem template genérico de IA". Regras originais:

1. **Pesos das referências:**
   - BASE: `fernando-visani-design-system`, com fundo branco, lettering grande transparente/vazado, Fraunces + Inter e respiro editorial.
   - CO-BASE: `lucas-nakaya-giraldi-design-system`, com estrutura de portfólio, header que ganha blur, cards, ícones de linha fina e, **principalmente, o sprite de ícones de ferramentas**.
   - TEMPERO: `void-03-modular-62`, `sora`, `lumina-video`, `brain003`, `asimov`, `mixpanel` e `developer-monetizati`, de onde vêm animações, glows, grids e microinterações.
2. **Ícones de ferramentas (obrigatório):**
   - Copiar o sprite SVG inteiro do Giraldi (`<symbol id="i-…">`), com uso `<svg class="ico"><use href="#i-nome"/></svg>` e a cor da marca via `--brand` no elemento pai.
   - Reaproveitar `.tstack > .ti` e `.tk-tools / .tk-tool`.
   - Criar `i-bigquery`, `i-dataform` e `i-spark` no mesmo padrão.
   - Ter uma seção "Ícones" com grid, nome, cor e hover com glow.
3. **Reaproveitar as MESMAS classes CSS e funções JS das origens, sem renomear**, para dar para rastrear de onde veio cada coisa. Comentários no código indicam a origem (ex.: `/* Giraldi */`, `/* Fernando .img-wipe */`).
4. HTML **único e autocontido**: CSS e JS inline, fontes via Google Fonts.
5. **Responsivo de verdade:** mobile de 375px sem scroll horizontal, com `prefers-reduced-motion`.
6. O catálogo mostra Hero, Fundamentos (paleta, tipografia, espaço, raios, sombras/glows), Ícones, Componentes e Motion. **Cada seção indica "inspirado em: X".**
7. Ao final, sempre **abrir no navegador, tirar screenshot (desktop e mobile) e corrigir o que estiver quebrado** antes de entregar.

> Observação: a regra "base branca" do pedido original **foi revogada pelo próprio usuário** depois. Ele escolheu fundo preto (seção 3, passo 12). A regra de manter as classes das origens continua valendo.

---

## 3. Histórico de decisões (cronológico)

Cada passo traz o que o usuário pediu, o que foi feito e o veredito dele.

| # | Pedido / situação | O que foi feito | Veredito |
|---|---|---|---|
| 1 | 1ª versão (prompt acima) | Hero branco com "Luiz / Reis" gigante **vazado (outline)** em duas linhas, luz que segue o cursor dentro das letras, 7 ícones de ferramentas flutuando ligados ao nome por linhas tracejadas ("linhagem"), feixes coloridos caindo e orbs | **"Achei meio esquisito"**. Gostou do resto do design system, mas não da primeira dobra |
| 2 | Pediu ajuda para pensar, incluindo uma foto | Diagnóstico: lettering frágil, ruído demais e falta de pessoa. Propostas: A) capa de revista (nome atrás de recorte), B) split editorial, C) "retrato vira dado". Recomendação: B+C | Mandou a foto |
| 3 | Foto colocada em `img/` | Hero refeito em **split**: texto à esquerda, foto 4:5 à direita, card `SELECT * FROM mart_luiz_reis` e entrada em **scatter plot de pontos → foto**, com lente de pontos no hover | Gostou da foto e do layout; **não gostou da entrada** |
| 4 | "Outro efeito na hora de criar a foto" | Entrada em **drill-down de mosaico** (4×5 → 64×80, com `GROUP BY`) | **Não gostou** |
| 5 | "Cria outro efeito" | Página `portrait_efeitos.html` com 5 entradas em CSS: Cortina, Fatias, Revelação, Íris, Vidro | Gostou de **Vidro**, depois de **Cortina**. Pediu para aplicar a **Cortina (1)** |
| 6 | Cortina aplicada | `.fx-curtain` no hero; `.fx-glass` ficou pronto no CSS como alternativa | **"Ficou perfeito"** |
| 7 | Espaço branco grande entre o nome e a foto | Nome numa **linha só** ("Luiz Reis"), com fonte dimensionada pela coluna (`29cqi`, container query) | Aprovado |
| 8 | "Reis" itálico "caído" incomodava; queria efeito no cursor | "Reis" **reto**. Entrada **por máscara** (letras sobem por trás de uma linha, Fernando `.line-mask` + Giraldi `wordIn`, keyframe `lrRise`). **Onda de cor por proximidade do cursor** (`updateName()`) | Aprovado |
| 9 | Não curtiu a paleta azul + roxo | `paleta_opcoes.html` (4 claras). Escolheu **B · Petróleo & Menta**, mas reclamou do "i" de outra cor (era só demonstração) | Aplicada. Depois disse **"essa cor está bem slaa"** |
| 10 | Monograma "LR" parecia "IR" | "R" reto e afastado (x=27, recorte 3.5) para o pé do "L" aparecer | Aprovado |
| 11 | Pediu paletas mais neutras | `paleta_neutras.html` (8 opções) | **"Não gostei de nenhuma, está muito neutro"** |
| 12 | Meio-termo | `paleta_acento.html` (8). Gostou do estilo **7 · Marca-texto** e da **8 · Noite & Âmbar (escura)**, mas não das cores. `paleta_marca_noite.html` com 5 + 5 | **"Gostei mais do fundo preto"**, mas as cores ainda não agradaram. Pediu para olhar a **Asimov** |
| 13 | Olhar a Asimov (cores e o "chuvisco") | Protótipo `hero_noite.html` com o fundo **Cadence Rain** da Asimov e um seletor de temas dela | "Ficou show". Pediu mais cores (foram para **20**) e escolheu **Cobre** provisoriamente |
| 14 | "O chuvisco do site da Asimov é diferente, mais intenso e rápido" | Descoberto: a landing da Asimov usa a cena **Aura ("Reflect Blackhole")** do Unicorn Studio, e não o Cadence Rain. Aura embutida a 60 fps | "O chuvisco ficou show, mas **a luz em cima está muito forte, forçando a barra**" (queria algo profissional) |
| 15 | Domar a luz | Filtro `contrast(1.85) brightness(.5) saturate(.75)` mais um véu escuro no topo, com o seletor **Sutil / Média / Original** | Escolheu **Teal + Aura + Sutil**: **"Assim!!"** |
| 16 | Aplicar no design system sem perder a entrada gradual do nome | DS inteiro convertido para o escuro **Noite & Teal**, com a Aura no hero | Aprovado |
| 17 | Lente de pontos no hover da foto "não fica legal"; página lenta para rolar | Lente **removida**. Performance otimizada (seção 7) | Este README foi pedido em seguida |

---

## 4. Estado atual do `design_system.html` (o que está aprovado)

### 4.1 Tokens (`:root`): tema "Noite & Teal"

Os tokens HSL são consumidos como `hsl(var(--token))`, no padrão do Fernando, e convivem com os tokens diretos do Giraldi.

| Token | Valor | Uso |
|---|---|---|
| `--background` / `--bg` | `0 0% 2%` / `#050505` | página, hero, base da Aura |
| `--card` | `#0F0F10` | cards, card de query |
| `--ice` / `--secondary` | `#0C0D0E` / `240 4% 9%` | palcos do catálogo |
| `--border` / `--line` / `--line-2` | `240 4% 15%` / `rgba(255,255,255,.09)` / `.16` | contornos |
| `--foreground` / `--ink` | `40 23% 95%` = `#F5F3EE` (creme, não branco puro) | títulos, "Luiz" |
| `--ink-2` / `--muted-foreground` | `#A1A1AA` (zinc da Asimov) | parágrafos |
| `--ink-3` | `#71717A` | rótulos mono |
| `--wordmark` | `172 66% 50%` = `#2DD4BF` | **"Reis"**, o "L" do monograma |
| `--primary` / `--navy` | `173 80% 40%` = `#14B8A6` | botão sólido, foco |
| `--ui-accent`, `--ui-accent-dark`, `--ui-accent-light`, `--ui-accent-glow`, `--ui-accent-rgb-space` | `#14b8a6`, `#0d9488`, `#2dd4bf`, `#5eead4`, `20 184 166` | **variáveis originais da Asimov** (`themes.js` → `teal_asimov`). A cena Aura lê `--ui-accent` para se tingir |
| `--glow-teal` / `--glow-mint` | `173 80% 40%` / `171 77% 64%` | glows (nomes antigos `--glow-blue/--glow-violet` foram renomeados) |
| `--glow-bq` / `--glow-spark` | BigQuery `#669DF6` / Spark `#E25A1C` | **só** cor de marca de ícone |
| `--pb` / `--pbt` | creme / `#050505` | pílula "Contato" (creme com texto escuro) |
| `color-scheme` | `dark` | |

Escalas: `--s-1…--s-10` (4 a 128px), `--r-xs…--r-pill`, `--glow-sm/md/lg` (via `--brand`), `--ease` (Giraldi), `--ease-out` (Giraldi/void-03) e `--ease-fv` (Fernando). Fontes: `--display` Fraunces, `--sans` Inter e `--mono` JetBrains Mono.

**Para trocar a cor do tema inteiro**, basta mudar `--ui-accent*`, `--wordmark`, `--primary` e `--glow-*`. O protótipo `hero_noite.html` tem 20 temas prontos (seção 8).

### 4.2 Hero (`<section class="hero" id="topo">`)

Camadas, de trás para frente:
1. `.hero-bg` contém:
   - `[data-aura]`, a cena Aura (seção 5);
   - `.aura-veil`, um véu escuro no topo e no canto superior esquerdo;
   - `.dots`, o dot-grid da Asimov;
   - `.stage-spot`, o glow que segue o cursor (Giraldi).
2. `.noise` (grão do void-03, `mix-blend-mode: overlay`).
3. `.hero-in.hero-split.wrap`, um grid de 2 colunas (`1.1fr / .9fr`):
   - **Esquerda `#hero-in.hero-copy`** (tem `.drift` do Fernando, que segue o cursor; usa `container-type: inline-size`):
     - Eyebrow `PORTFÓLIO · TRAJETÓRIA · STACK`, com `.rule-draw` e um ponto teal.
     - **Nome:** `h1.lr-name.lr-solid` com duas `.lr-line > .lr-word > .lr-ch` (uma letra por span, `--i` 0–7).
       - Fraunces 600, `font-size: clamp(4.25rem, 29cqi, 13rem)`, **uma linha** (`white-space: nowrap`).
       - "Luiz" em creme; "Reis" em `--wordmark` com `text-shadow` teal.
       - **Entrada:** `lrRise`, em que cada letra sobe `translateY(112%) rotate(4deg) → none` por trás de `.lr-line { overflow: clip }`, com delay de `--i × 70ms + 180ms` e duração de 1s.
       - **Hover:** `updateName()` calcula a proximidade do cursor por letra (`--p` 0–1). A letra sobe `.09em` via a propriedade `translate` (que não briga com o `transform` da entrada) e troca de cor por `color-mix`: "Luiz" vai para teal e "Reis" vai para creme.
       - **Folga da máscara:** `padding: .3em .3em .25em; margin: -.3em -.3em -.25em`, para o brilho não ser cortado. No mobile as linhas viram bloco e a 2ª recebe `margin-top: -.55em`, porque as margens negativas colapsam (seção 6).
     - Subtítulo `Analytics Engineer · Data & Analytics`, palavra por palavra (`.w` / `wordIn`).
     - Lede "Transformo dados brutos em ___", com typewriter do brain003 (`.rotator-word`, alternando modelos / métricas / decisões / produtos), em itálico teal sublinhado.
     - CTAs: `.pill.pill-solid` (teal, texto `#04110F`, glow) "Ver projetos ↓" e `.pill.shiny-cta` (borda conic girando, do developer-monetizati) "Vamos conversar →". Os dois são magnéticos (`[data-magnetic]`, Giraldi).
   - **Direita `figure.portrait#portrait`:**
     - `.portrait::before` é o halo teal atrás (Giraldi "halo do retrato").
     - `.portrait-frame.fx-curtain`, com moldura 4:5 e raio `--r-xl` (32px), contém o `<img>` com `srcset` 800/1400 e `object-position: 50% 22%`.
       - **Entrada Cortina:** um painel `--ui-accent-dark` sobe, cobre e sai (`curtainPass`, 1.25s), enquanto a foto vai de `scale(1.18)` com `clip-path` para o tamanho normal.
       - Também existem 3 `span.gl` e o CSS `.fx-glass`: **para trocar para a entrada "Vidro", basta mudar a classe `fx-curtain` → `fx-glass`.**
     - `.qcard[data-depth="14"] > .qcard-in` é o card de vidro escuro com `SELECT * FROM mart_luiz_reis`, papel, foco e stack (`.tstack > .ti` com BigQuery, Dataform, SQL, Python, Spark e Databricks). Ele aparece com `popIn` quando `#portrait` ganha `.is-resolved` (1250 ms após o start). Tem parallax leve via `data-depth`.
     - Legenda `fig. 01 · retrato` · `luizreis.com.br`.
4. `.hero-foot` com o indicador de scroll, o `.runlog` (`✓ stg_retrato ✓ int_trajetoria ✓ mart_luiz_reis Done.`, que entra com `.is-flow` em 2300 ms) e a assinatura `luizreis.com.br`.

**Coreografia (função `start()`, disparada em `document.fonts.ready`):**
- 0 ms: fundo.
- 150 ms: fio do eyebrow.
- 180–1670 ms: letras do nome.
- ~180–1430 ms: cortina.
- 1150 ms: subtítulo.
- 1250 ms: card de query.
- 1450 ms: lede e CTAs.
- 2300 ms: runlog.
- 3200 ms: typewriter começa.

**Mobile (≤760px):** uma coluna; o nome em duas linhas (`25vw`), com "Reis" recuado `.72em`; a foto em largura total; o card sobreposto à base da foto (`margin: -72px 14px 0`); e o hero-foot vira estático.

### 4.3 Header e monograma

- `.hdr` é fixo e transparente. Ao rolar ganha `.is-bar` (vidro com blur e barra de progresso) e some ao descer rápido (`.is-away`). Vem do Giraldi.
- **Monograma "LR":** SVG em que o "R" recorta o "L" via `<mask>`, no mesmo mecanismo do monograma FV do Fernando. Os dois em Fraunces 600 **reto**. O "R" fica em `x=27` com stroke de recorte 3.5, o que deixa o pé do "L" visível (a versão antiga em `x=22` itálica fazia o "L" parecer um "I"). O "L" é `--wordmark` e o "R" é `--foreground`. Existem 2 cópias: header e rodapé de contato.

### 4.4 Catálogo (`#ds-shell` com `#ds-side` + `#ds-main`)

As seções são `section.ds-group`, na ordem: `hero-spec` (A primeira dobra), `fundamentos` (Paleta), `tipografia`, `lettering` (Lettering vazado: o contorno vazado vive aqui como especimen), `espaco`, `icones`, `componentes` (Botões), `tags`, `projetos`, `trajetoria`, `cursos`, `ferramentas`, `navegacao`, `contato` e `motion`.

- Cada seção tem `p.ds-src` com "inspirado em: …". **Mantenha isso ao criar ou alterar seções.**
- Sprite de ferramentas: 32 símbolos (29 do Giraldi + `i-bigquery`, `i-spark` (Simple Icons) e `i-dataform` (desenho próprio)). O grid é gerado em JS pelo array `ICONS`.
- **Marcas escuras foram clareadas para o fundo preto:** GitHub `#E6EDF3`, Vercel `#F5F3EE`, Railway `#E5E7EB`, SQL `#7AA2F7` e os genéricos (dax, rbac, unity, semantic) `#C9CED6`.
- O conteúdo de Projetos, Trajetória e Cursos é **ilustrativo** (está marcado no próprio catálogo). **Não invente dados reais do Luiz.** Peça a ele.

---

## 5. Fundo Aura (Asimov) — como funciona e como está configurado

Origem: `ds-apps-templates/asimov-design-system/assets/components/backgrounds/`. Tudo foi **copiado e embutido inline** no `design_system.html`, em blocos `<script>` comentados:

1. `js/aura-scene.js` define `window.AsimovAuraScene`: o JSON da cena "Copy of Reflect Blackhole (Remix)", com as camadas `gradient`, `wisps`, `twod_sdf`, `beam`, `stretch`, `gradientMap`, `fog`, `progressiveBlur` e `vignette`.
2. `vendor/unicornStudio.umd.js` (~155 KB) é o runtime local do Unicorn Studio, que define `window.UnicornStudio`.
3. `js/aurora.js` é o adaptador `AsimovAurora.mount(el)`. Ele cria a cena via `UnicornStudio.addScene({ filePath: blob, … })` e tinge a cena com `hue-rotate/saturate/brightness`, calculado da cor de `--ui-accent` (`accentFilter()`, com matiz base 275).
4. `css/aurora.css` traz os estilos `.aura-background` e `__scene` (`mix-blend-mode: screen`).

**Modificações feitas no adaptador** (todas comentadas no código):
- Removidos `document.currentScript` e `loadScript()`, porque tudo está inline.
- **Configuração atual do `addScene`:** `scale: .5, dpi: 1, fps: 60`. O site da Asimov usa `scale 1, dpi 1.5, fps 60`; a cópia local dela usava `dpi 1, fps 30`. O `scale .5` foi a principal correção de desempenho (seção 7).
- **Pausa durante a rolagem:** a flag `scrolling` volta a `false` 180 ms após o último evento de scroll.
- **Visibilidade:** a cena só roda com mais de 15% do hero visível (`IntersectionObserver` com threshold `[0, .15, .3]`).
- **Mobile-lite:** em `(max-width: 768px), (hover: none) and (pointer: coarse)` **não monta WebGL**. Só adiciona as classes `aura-background aura-background--mobile-lite`, e o `::before` desenha o degradê de fallback com a cor do acento. É o mesmo comportamento do `data-mobile-lite` da landing da Asimov.
- A cena já respeita `prefers-reduced-motion` (fica estática) e `document.hidden`.

**Nível "Sutil" (aprovado):**
```css
.hero .aura-background { position: absolute; --aura-darken: 0; --aura-opacity: 1;
  filter: contrast(1.85) brightness(.5) saturate(.75); }
.aura-veil { /* degradê escuro no topo + radial escuro no canto superior esquerdo */ }
```
Por que funciona: o clarão é uma névoa larga de **tom médio**, enquanto os riscos ("chuvisco") são **finos e claros**. Contraste alto com brilho baixo afunda o tom médio no preto e mantém os riscos acesos.

No protótipo também existem os níveis "Média" (`contrast(1.5) brightness(.68) saturate(.85)`, véu a 60%) e "Original" (sem filtro). O usuário achou o Original "forçando a barra".

---

## 6. Armadilhas técnicas já encontradas (não repita)

1. **`srcset` + canvas:** com `srcset="…800w, …1400w"` e `sizes`, o Chrome reporta `img.naturalWidth` **corrigido pela densidade** (ex.: 460 para um arquivo de 800 px). Isso desalinhava o recorte do `drawImage`. A solução é desenhar a partir de um `new Image()` carregado com `img.currentSrc`.
2. **Canvas "tainted" em `file://`:** `getImageData` de imagem local falha. Por isso, a matriz de pontos (já removida) foi pré-calculada e embutida em base64. `drawImage` sozinho funciona.
3. **EXIF do Lightroom:** as exportações via `sips` herdavam o EXIF (DPI 126/134, câmera). Os JPGs web foram limpos removendo os segmentos APP1–APP15 com um script Python. O `DSC00303.jpg` original continua com EXIF e **não deve ser publicado**.
4. **Ferramentas do Mac:** não há ImageMagick, cwebp, ffmpeg nem Pillow. Use `sips` (que **não gera WebP**, por isso as fotos web são JPG). `timeout` não existe no zsh do usuário. O comando `grep` é um alias do `ugrep`, que falha com regex complexas; prefira Python para buscas pesadas.
5. **Heredoc do bash com `$$`:** num heredoc sem aspas, `$$('.x')` do JS vira o PID do shell. Use `<<'EOF'` (com aspas) e passe variáveis por `argv`.
6b. **Entrada do nome "travando" ao abrir (12ª rodada):** as letras esperavam a largada paradas em `translateY(112%)`, e o topo delas aparecia pela folga de .25em embaixo da máscara. Correção: `lrRise` sai de **150%**; `.lr-solid .lr-ch` fica com `opacity: 0` até `.is-go`; a Fraunces e a Inter são pedidas via `document.fonts.load()` logo no início do `main.js`, em paralelo ao JSON; e a largada espera 1 frame (rAF). Aplicado também no DS.
6. **`.lr-line { overflow: clip }`** é a máscara da entrada do nome, e ela **corta o `text-shadow`**. Por isso existe a folga `padding .3em` com a margem negativa equivalente.
7. **Colapso de margens:** no mobile as `.lr-line` são blocos empilhados. As margens negativas `-.25em` (embaixo) e `-.3em` (em cima) **colapsam** para `-.3em`, e por isso a 2ª linha tem `margin-top: -.55em`.
8. **Animação versus hover no mesmo elemento:** a entrada usa `transform` (`lrRise`, com `fill both`), e o hover usa a propriedade **`translate`**, que é independente. Se usar `transform` no hover, a animação sobrescreve.
9. **Medição de posição das letras:** use `offsetLeft/offsetTop` relativos à `.lr-word`. `getBoundingClientRect` inclui o transform da entrada e mede errado.
10. **Unicorn Studio:** o runtime **ignora `visible:false`** nas camadas desta cena (testado: não dá para desligar só a névoa). Ajustes de intensidade devem ser feitos por **CSS filter + véu**. O renderer interno já usa `watchScroll:false`, e `scene.paused` funciona.
11. **Landing da Asimov ≠ Cadence Rain:** o "chuvisco" do site é a cena **Aura** (raios em leque saindo de um centro). O `Cadence Rain` (`rain.js` + `rain-shaders.js` + `cadence-rain.css`: aurora fbm, 3 orbs e 18 riscos a 45°) é outro fundo do catálogo da Asimov, e o usuário o achou "diferente, mais fraco".
12. **Headless e WebGL:** para renderizar WebGL2 no Playwright, use `--use-gl=angle --use-angle=swiftshader --enable-webgl --ignore-gpu-blocklist --enable-unsafe-swiftshader`. Com swiftshader, a Aura a 60 fps fica **muito lenta** e screenshots podem levar mais de 2 min (rode em background). O tempo virtual do Chrome headless (`--virtual-time-budget`) **não** avança rAF direito, e as animações saem pela metade.
13. **Playwright `add_style_tag(content='')`** dá erro com string vazia (use `'x{}'`).

---

## 7. Desempenho: diagnóstico e correções (sessão de 29/10/2026)

Sintoma: "está bem lento para rolar". Medição em Playwright, com rolagem programada por rAF, aquecimento prévio e p50/p95 do tempo de quadro, em renderizador por software. **Os números são relativos, porque um Mac com GPU é bem mais rápido.**

| Cenário | Tempo por quadro na rolagem |
|---|---|
| Antes (Aura dpi 1.5, sem `content-visibility`) | **1,7–3,6 s** (1–2 fps) |
| Sem a Aura (só o catálogo, antes) | 170–350 ms |
| Sem grão / sem backdrop-filter | sem melhora significativa (não eram o gargalo) |
| Canvas da Aura oculto | 17–33 ms, o que confirmou a Aura como gargalo |
| `content-visibility: auto` nas seções do catálogo | catálogo **17–33 ms** |
| **Aura com `scale .5`, `dpi 1`** + pausa na rolagem | **~0,25 s** no software, uma melhora de ~10× |
| Mobile (sem WebGL) | **61 fps**, pior quadro 18 ms |

Correções aplicadas:
1. `#ds-main > .ds-group { content-visibility: auto; contain-intrinsic-size: auto 1100px; }`: seções fora da tela não são pintadas nem animadas.
2. Aura: `scale .5`, `dpi 1`, pausa durante a rolagem, roda só com mais de 15% visível e mobile-lite sem WebGL.

Próximos passos possíveis, se ainda houver lentidão:
- `fps: 30` na Aura (o padrão de economia da Asimov).
- Trocar a Aura por um frame estático durante a rolagem.
- Carregar o runtime do Unicorn só quando o hero estiver visível (lazy).
- No loop rAF (`tick`), evitar `readRects()` completo a cada scroll.

---

## 8. Protótipos e páginas de comparação (para reaproveitar)

- **`hero_noite.html`**, o protótipo do hero escuro. Ele tem três seletores, salvos em `localStorage` (`lr-bg`, `lr-tone`, `lr-theme`):
  - **Fundo:** "Aura (site Asimov)", "Aura + chuvisco" (Aura com os riscos do Cadence Rain por cima) e "Cadence Rain".
  - **Intensidade:** Sutil, Média e Original.
  - **Cor:** 20 temas no formato de 4 tons da Asimov (accent, dark, light, glow).
    - Da Asimov: Laranja, Âmbar, Terracota, Coral, Vermelho, Verde, Amarelo, Teal, Magenta e Carmim.
    - Novas: Rosa, Pêssego, Salmão, Cobre, Mostarda, Champagne, Lima, Esmeralda, Sálvia e Prata.
    - O usuário passou por **Cobre** e terminou em **Teal**.
  - Também aceita `?hide=fog,twod_sdf` (teste de camadas, que não funciona; ver armadilha 10) e `?tone=sutil`.
  - **Atenção:** este protótipo **não** tem as otimizações de desempenho da seção 7 (usa `dpi 1.5`, `scale 1`).
- **`portrait_efeitos.html`**: 5 entradas de foto em CSS puro (`.fx-curtain`, `.fx-slices`, `.fx-develop`, `.fx-iris`, `.fx-glass`), com botão de replay.
- **`paleta_*.html`**: as quatro rodadas de paleta (seção 9.2). A estrutura é um array `P` em JS, renderizado em mini heros com a foto.

---

## 9. Preferências do usuário (importante)

### 9.1 Como trabalhar com ele
- Escreva **em português brasileiro**, de forma direta. Ele usa "kkk", "rss" e "slaa": é informal e sincero quando não gosta.
- Ele **não sabe descrever o que quer**, mas reconhece quando vê. **Mostre opções visuais lado a lado**, numa página de comparação com a foto real, em vez de chutar uma versão por vez. Duas tentativas seguidas de "um efeito só" foram rejeitadas (scatter e mosaico); a página com 5 opções acertou na hora.
- Depois que ele escolhe, **aplique e verifique com screenshot** (desktop 1440/1600 e mobile 375) antes de entregar.
- Quando ele aprova algo ("ficou perfeito", "Assim!!"), **não mexa nisso** ao alterar outras coisas.
- **Projetos (fluxo):** ele manda um resumo, eu reescrevo em Objetivo → Desenvolvimento → Conclusão (no JSON: `context`/`problem`/`solution`, `steps`, `results`/`learnings`) e faço perguntas (papel, duração, stack, números, aprendizado, título). Tom **profissional, mas não muito informal**, com o **passo a passo completo em ordem cronológica**. Pode ler o Confluence para detalhar, mas **sem nada confidencial**: nomes de dataset, repositório, projeto do GCP, secrets, e-mails de service account, nomes de colegas ou URLs internas. Sem links de GitHub/demo.
- **Estilo de escrita:** evite dois-pontos no meio das frases ("tom de IA"), hifenização e frases de efeito. Siga o jeito como ele mesmo escreve.

### 9.2 Gosto visual (o que aprovou ✓ e o que rejeitou ✗)
- ✓ Foto real dele em destaque, em moldura 4:5 arredondada, com o card de query de vidro.
- ✓ Entrada da foto: **Cortina**. O Vidro também agradou e está pronto como alternativa.
- ✓ Nome **reto** (sem itálico), numa linha, grande, preenchendo até a foto. Entrada gradual letra a letra e onda de cor no hover.
- ✓ **Fundo preto** com o "chuvisco" da Aura da Asimov, porém **sutil e profissional**.
- ✓ Cor final: **Teal da Asimov** (`#14B8A6` / `#2DD4BF`).
- ✗ Lettering vazado/outline no hero ("esquisito"), ícones flutuando, linhas e feixes soltos (ruído).
- ✗ Efeitos "técnicos demais" na foto: scatter de pontos, mosaico/pixelado e **lente de pontos no hover**.
- ✗ Itálico "caído" no "Reis".
- ✗ Grade de colunas/feixes e grid de pontos no fundo ("quadradinhos"). O fundo certo é a Aura fixa na página toda, como no site do Asimov.
- ✗ Numerais gigantes em contorno atrás das seções (`.back-type`).
- ✗ Qualquer coisa que entre **torta/girando** (cards "dados", tilt 3D, viradas) e o **cursor em bola** do Giraldi.
- ✓ Transições de seção do Lumina/developer-monetizati (blur → foco subindo) e hover/seleção da Asimov.
- ✗ Letra com cor diferente das outras (o "i" de outra cor).
- ✗ Paleta azul + roxo; Petróleo & Menta claro ("slaa"); paletas neutras ("muito neutro"); clarão forte da Aura ("forçando a barra").
- Sensível a **espaços vazios grandes** e a **desempenho** (rolagem lenta).

---

## 10. O que foi aproveitado de cada referência

| Referência | O que veio |
|---|---|
| **Fernando Visani** (base original) | Tokens HSL `hsl(var(--x))`, Fraunces + Inter, `.line-mask`, `.rule-draw`, `.img-wipe`, `.drift` (`--mx/--my/--k`), `.ul-slide`, `.hover-lift`, grão `body::after`, monograma com `<mask>`, estrutura split texto + foto, catálogo `#ds-shell/#ds-side` |
| **Lucas N. Giraldi** (co-base) | Sprite completo de ícones (`#i-*`, `.ico`, `--brand`), `.tstack/.ti`, `.tk-tools/.tk-tool/.tk-badge`, header `.hdr` (`.is-bar`, `.is-away`, progresso), `.pill/.circle`, `[data-magnetic]`, `[data-tilt]` + glare, `.stage-spot`, um único loop rAF com `damp()`, `wordIn`, `bob`, timeline `.jr-*` com `jrPulse`, halo atrás do retrato, cards `.fan-card` e `.prow` |
| **Asimov** | **Tema escuro atual** (`#050505`, zinc, `teal_asimov` e as variáveis `--ui-accent*`), **cena Aura** (Unicorn Studio), Cadence Rain (só no protótipo), `.dots`, `.button-glow`, `fadeSlideIn`, `beamFall`, mobile-lite |
| **void-03** | `.noise`, outline/text-stroke (especimens), ano em contorno na timeline, papel/carvão nas paletas testadas |
| **sora / lumina** | Blur → foco (`fadeSlideIn`), shine passando no botão (`.pill-shine`), borda em gradiente (`--border-gradient`), beam-fall e imagens de card |
| **brain003** | Typewriter `.rotator-word` + `.caret`, `ecoFlow` |
| **developer-monetizati** | `.shiny-cta` (borda conic com `@property --gradient-angle`), marquee |
| **mixpanel** | `sparkshimmer`, `drawLine`, `popIn`, `wipeRight` e cores (coral, menta, pêssego) nas paletas testadas |

---

## 11. Como testar (procedimento padrão)

```bash
# abrir no navegador do usuário
open /Users/luizreis/Documents/luizreis.com.br/assets/design_system.html
```

Para screenshots, use Playwright em Python (`python3`, já instalado com Chromium). Os scripts ficam no scratchpad da sessão e **nunca no projeto**.
- Viewports: **1440×900 / 1600×900** (desktop) e **375×812** (`is_mobile`, `has_touch`, `device_scale_factor=2`).
- Sempre verificar:
  - `document.documentElement.scrollWidth == 375` no mobile (sem scroll horizontal);
  - `pageerror` vazio;
  - `[data-aura]` com `dataset.auraReady == 'true'` no desktop com WebGL, e 0 canvas no mobile.
- Para a entrada do nome, use `goto(..., wait_until="domcontentloaded")` e espere `.hero.is-go`, senão a animação já terminou quando a captura acontece.
- Para a Aura, use as flags do swiftshader (armadilha 12) e rode em background.
- Para desempenho, faça a rolagem via rAF com `scrollTo`, um aquecimento rolando a página inteira antes e o p50/p95 do tempo de quadro. Compare variantes injetando CSS (ex.: `[data-aura]{display:none}`).

---

## 11.5 O site (`index.html`) — construído em 29/10/2026

**Stack:** HTML5 + CSS3 + JavaScript vanilla (módulos ES6). Não há framework, build nem dependência, exceto Google Fonts. Para rodar, use um servidor estático, porque os JSONs vêm por `fetch` e **não abrem via `file://`**:
```bash
cd /Users/luizreis/Documents/luizreis.com.br && python3 -m http.server 8077   # http://127.0.0.1:8077/
```

**Arquivos:**
| Arquivo | Papel |
|---|---|
| `index.html` | Só estrutura e chaves `data-i18n` / `data-i18n-attr="attr:chave"`. Contém o sprite do DS mais um sprite novo (`i-udemy`, `i-asimov`, `i-dsa`, `l-*` = Lucide do catálogo). O único texto fixo é o nome, `luizreis.com.br`, o SQL do card, PT/EN e o `<noscript>` |
| `assets/css/style.css` | **Cópia literal do CSS do `design_system.html`**, menos o que é só do catálogo (`#ds-shell`, especimens, motion catalog), mais o bloco final "SITE (novo)" (`.sec`, `.lang`, `.mnav`, `.stat`, `.psi`, `.tabs/.tab`, `.pill-xs`, `.pill-brand`, `.copy-tip` etc.) |
| `assets/js/main.js` | Orquestra: idioma → render → motion. Também cuida do filtro (FLIP), das abas (setas/Home/End), do menu móvel, de copiar o e-mail e do CV por idioma |
| `assets/js/motion.js` | Motor do DS portado para módulo (loop rAF do Giraldi, spotlight, `.drift`, onda do nome, tilt, magnético, header, trilho `[data-jr]`, scroll-reveal, typewriter reiniciável) |
| `assets/js/render.js` | Gera as seções a partir do JSON com os componentes do DS. `TOOLS` = cores de marca (mesmas do `ICONS` do DS) |
| `assets/js/i18n.js` | Detecção (`?lang=` → `localStorage['lr-lang']` → navegador pt*), `fetch`, aplicação, `<head>`/OG e transição fade+blur |
| `assets/js/aurora.js` + `assets/js/vendor/` | Adaptador da Aura com lazy load dos 200 KB do Unicorn. Só monta com **WebGL2 de hardware** (`failIfMajorPerformanceCaveat`) e fora do mobile/toque; resolução cheia (`scale 1`, `dpi ≤1.5`); pausa na rolagem e >15% visível |
| `assets/i18n/pt.json`, `en.json` | Todo o conteúdo, com a mesma estrutura nos dois. No topo, `_comoPreencher` / `_howToFill`. hoje restam 9 itens com `"placeholder": true` em cada (projetos de AE, Data Analysis e IA) |
| `assets/cv/`, `assets/certificados/` | PDFs **placeholder** gerados (substituir) |
| `assets/img/og-image.jpg`, `favicon.svg`, `apple-touch-icon.png` | Gerados a partir do DS |

**Decisão:** o pedido do site dizia "base branca + lettering transparente", mas o DS aprovado depois é o escuro "Noite & Teal". Foi usado o DS, que é a fonte da verdade.

**Armadilhas novas:**
- O IntersectionObserver **não dispara** em `.img-wipe`, porque o próprio `clip-path: inset(0 0 100% 0)` zera a área visível. Por isso os cards de projeto têm `.reveal`, e o `.is-in .img-wipe` revela a imagem pelo pai.
- `.fan-card { display: grid }` vence o `[hidden]` do navegador; o CSS tem `.proj-grid > [hidden] { display: none !important }`.
- `.ct-card span` (DS) pinta qualquer span de `--ink-3`, então os títulos e o tooltip precisaram de seletor mais específico.
- No headless, o runtime do Unicorn gera centenas de erros "Curtains instance is not valid" sem GPU. Por isso a checagem de WebGL2 com `failIfMajorPerformanceCaveat` antes de montar.

**Efeitos de rolagem (29/10, 2ª rodada).** Ficam no bloco "SCROLL" no fim do `style.css` e em `reveal()/activatePassed()` no `motion.js`. Usam as classes das origens:
| Seção | Efeito | Origem |
|---|---|---|
| Hero (saída) | Ao rolar, o texto sobe e apaga, a foto cresce 6%, o fundo desce mais devagar e o rodapé some. Variável `--hx` 0→1 | Asimov `hero-video-fade/expand` (lá com `animation-timeline`; aqui por JS, funciona em todo navegador) |
| Cabeçalhos | Eyebrow `enter enter-left`; palavra em destaque `enter enter-clip` (wipe); título `.line-mask` | void-03 / Fernando |
| Sobre | Pitch acende palavra por palavra conforme a rolagem (`[data-scrub]`, `--sp`/`--k`); destaques chegam "dados" um a um com quique (`.deal.reveal`) e o número conta de 0 (`data-count`) | novo / Giraldi `.acard` / novo |
| Formação | Nó da timeline estoura (`.jr-stop.reveal`); card `enter-left` com blur e giro | novo / void-03 |
| Experiência | Card `enter-right`; conquistas em stagger (`.jr-wins[data-stagger] li.reveal`); o ano sobe ao trocar (`span.roll` / `yearIn`) | void-03 / Giraldi |
| Projetos | Chips `enter-up` em stagger; cards "dados" (`.deal`) | void-03 / Giraldi |
| Certificados | Abas `enter-up`; cards `.reveal` em stagger; barra enche (`scaleX`) | void-03 / Giraldi / Asimov shine |
| Contato | Bloco `enter-scale` (versão suave), cards `enter-up`; rodapé `enter-up` | void-03 `.final-cta` |

Regras do motor:
- Filhos de `[data-stagger]` que entram juntos recebem `--i`, contado por lote do IntersectionObserver e limitado a 6.
- `activatePassed()` (o `activatePassedEntrances` do void-03) ativa o que ficou para trás num pulo por âncora.
- Depois da entrada, a classe `.is-done` devolve as transições curtas de hover e do filtro.
- Na troca de idioma, `bind(root, instant)` mostra pronto o que já está na tela, sem repetir a entrada.
- No celular os deslocamentos são menores, e com `prefers-reduced-motion` tudo aparece direto.

**Projetos como cena travada (29/10, 3ª rodada)** — `assets/js/scene.js` é porte do "8b. Cena agentes nas Telas" do Giraldi:
- A seção fica presa na tela (`#projetos.is-scene` com altura `--scene-h`, mais `.scene-sticky` com `position: sticky`). Enquanto a página rola, a fileira de cards desliza para a esquerda e cada card sobe em cascata, girando ±7°, até encaixar. A barra `.scene-progress` mostra o avanço.
- As contas são as mesmas do Giraldi (`measure`, `sceneProgress`, `SCENE_LERP`), rodando no loop rAF do `motion.js` via `addUpdater`.
- Só liga no desktop (>760px), sem reduced-motion e quando tudo cabe na altura da tela. Caso contrário, fica a grade com os cards "dados".
- O filtro remede a cena; focar um card pelo teclado rola até ele.
- **Armadilha:** zerar os transforms dos cards antes de medir, porque um card "lá embaixo" (`translateY`) entra no `scrollHeight` e dá falso estouro.

**Cenas v2 (29/10, 5ª rodada)**: no bloco "CENAS v2" do `style.css` e em `createAboutScene` e `createContactScene` do `scene.js`.
- **Sobre = pilha (Giraldi "9. números em cards", `.st-sticky`/`.st-shade`):** a seção trava, e cada destaque sobe e assenta por cima do anterior, que encolhe, sobe 22px e escurece. O pitch acende junto com o progresso (`data-scrub-pinned`) e o número conta quando o card chega. Liga só em ≥900px de largura e ≥620px de altura, sem reduced-motion, e quando cabe na tela.
- **Contato = painel que nasce de um círculo (Giraldi "12b"):** o `clip-path: inset(... round)` vai de um círculo de 14px até o painel inteiro conforme ele entra na tela. Com o painel aberto (`.is-open`), as `.enter` de dentro (eyebrow, título, texto, botões, cards) entram em sequência.
- ~~Numeral gigante `.back-type`~~ **removido** (o usuário não gostou; não recolocar).
- **Timeline com foco (`--fz`):** o item no meio da tela acende e os outros recuam (opacidade e saturação), e o nó brilha. Um pulso de luz corre pelo trilho já preenchido (`.jr-run`, `@keyframes circuitVertical`, Asimov).
- **Certificados:** os cards viram em 3D ao entrar (`rotateX(-62deg)` com perspectiva), também ao trocar de aba.
- **Cursor próprio (Giraldi 15):** ponto e anel com `mix-blend-mode: difference`. Cresce em links e mais ainda em cards. Só com mouse e sem reduced-motion.
- `motion.release(el)` tira um elemento do IntersectionObserver quando uma cena assume, e `motion.countUp` fica exposto.

**v3 (29/10, 6ª rodada): o que ficou e o que saiu.** O usuário rejeitou tudo que entra **torto** (girando) e o cursor em bola ("muito igual ao Giraldi"). Os dois **foram removidos e não devem voltar**:
- Saíram: o cursor próprio; as cartas "dadas" (`.deal`); o giro das `.enter-*`; o tilt 3D (`data-tilt`) nos projetos; a virada 3D dos certificados; o giro da pilha do Sobre e da cena de Projetos.
- **Entradas = `animationIn` do developer-monetizati / `fadeSlideIn` do Lumina:** opacity 0, `translateY(30px)` e `blur(8px)` viram nada, em .8s ease-out, com 100ms de stagger (`--i`). `.reveal` e `.enter` usam a mesma regra; só a `.enter-clip` (wipe da palavra em teal) continua diferente.
- **Troca de seção:** atrás de tudo há a grade de colunas com feixes caindo do Lumina (`.page-beams` mais `.beam-grid/.beam-col/.beam` do DS, em teal). Quando a seção chega (`.sec.is-seen`, marcada no `motion.js`), a divisa acende e um feixe corre por ela (`circuitHorizontal`).
- **Hover e seleção = Asimov:** os cards de projeto, certificado e formação usam **`.trail-overview-v2-card`**, portado com o mesmo nome. É vidro com borda em degradê na cor de destaque, linha de luz no topo, `__shine` e `__grid`, e variantes `data-accent-variant` dark/light/glow. No hover o card sobe 5px, a borda e o halo acendem e a linha do topo se abre. Os filtros e as abas usam **`.course-catalog__tab`**: o selecionado (`aria-pressed`/`aria-selected`) fica com fundo tingido e glow, e nas abas de certificado cada uma brilha na cor da instituição (`--ui-accent*` redefinidos na própria aba).
- Na cena de Projetos, o card assentado ganha `.is-settled` e perde o transform inline, para o hover da Asimov funcionar. Atenção à especificidade: o hover precisa de `.js .trail-overview-v2-card:hover`, porque `.js .reveal.is-in { transform: none }` venceria.

**Certificados: a cena travada foi testada e REVERTIDA (8ª rodada).** O usuário prefere que o efeito venha do **clique**, sem precisar rolar. Ao trocar de aba (`selectTab` no `main.js`), os cards atuais saem rápido para cima (`.cert-leave`, 220ms) e os da aba nova **sobem um por um** (`.cert-rise`: 72px com blur, 120ms de stagger, e a barra enche depois). Um token descarta cliques rápidos. A cena travada continua só nos Projetos. (Histórico da 7ª rodada:) Certificados também como cena travada (29/10, 7ª rodada):** `createProjectScene(motion, { id: 'certificados', track: '.cert-grid' })` reusa a cena dos Projetos. A fileira é procurada de novo a cada `measure()`, porque cada aba recria o `.cert-grid`. Trocar de aba remede a cena e volta ao começo dela. O título passou de "Cursos &" para **"Cursos e certificados"** / "Courses and certificates": o usuário não gostou do "&" decorativo da Fraunces. Em telas com ≤820px de altura a cena tem menos respiro para caber.

**Efeito inverso (13ª rodada):** as entradas agora são reversíveis. O IntersectionObserver continua observando o elemento depois que ele entra (não há mais `unobserve`). Quando o elemento sai da área observada, `hide()` remove `is-in`/`active`/`animate`/`is-done` e marca `data-from`:
- Saída **por baixo** (subindo a página): acontece à vista, na faixa dos 8% inferiores, e o elemento desce e desfoca.
- Saída **por cima**: o elemento fica pronto para entrar **descendo** (`[data-from=top]` = translateY(-30px); `.line-mask` = -135%).

`.is-rev` deixa a saída rápida (.45s) e sem stagger. Por isso a `.animate-on-scroll` (fora do hero) virou transição. A divisa `.is-seen` também se rearma. Elementos assumidos por cenas (cards dos Projetos, Sobre e certificados ao trocar de aba) saem do observador via `motion.release`. `pending` (nunca revelado) não é escondido, e `activatePassed` só olha os nunca revelados.

**Fundo IGUAL ao Asimov (11ª rodada): a correção definitiva.** O tom da landing do Asimov não vem de filtro na Aura, e sim da camada **`.landscape-layer`** fixa por cima dela (a SiteBackground deles). Ela tem a paisagem `asimov-landscape-1280/768.webp` (mesmo arquivo, md5 conferido) a 30% e o `::after` com o degradê `#050505` 90% → 60% → 100% mais o radial do `--ui-accent-dark`. Agora `.site-bg` = `[data-aura]` sem filtro extra + `.landscape-layer`. **Foram removidos** o filtro "Sutil" (`contrast/brightness/saturate`), o `.aura-veil` e o escurecimento por `--sy`: eram compensações por não termos a camada de paisagem. A comparação lado a lado com a landing do Asimov (swiftshader) ficou equivalente.

**Fundo = landing do Asimov (29/10, 9ª rodada).** A grade de colunas com feixes (`.page-beams`) e o grid de pontos do hero foram **removidos**: o usuário achou que formavam "quadradinhos". Agora a **Aura fica fixa atrás da página inteira** (`.site-bg > [data-aura]` com `position: fixed`, como a `aura-background-component fixed` do Asimov), com o véu no topo. O hero e as seções são transparentes. `--sy` (no `<html>`, calculado no `motion.js`) escurece o fundo até 38% depois da primeira tela, para o texto continuar legível. Os cards de vidro (`.trail-overview-v2-card`, com backdrop-filter) desfocam o chuvisco por trás.

**Desempenho da Aura (29/11/2026, substitui o parágrafo abaixo para o site):** medido com Chrome headless usando a GPU de verdade (`--use-angle=metal --enable-gpu --ignore-gpu-blocklist`, que dá "Apple M2"), em 1440×900 Retina. Com `dpi 1.5` o canvas fixo tinha 2160×1350 px a 60 fps: a rolagem caía para ~30 fps (33–50% de quadros acima de 20 ms) e a montagem da cena caía no meio da entrada do nome. **Correção no `aurora.js` do site:** (1) `auraDpi()` com orçamento de ~1,3 milhão de pixels (dpi 1 em 1440×900, mínimo .6 em monitores grandes); (2) a cena só sobe depois do `load` + 1,8 s + `requestIdleCallback` (`afterIntro`); (3) fade de 1,6 s no `.aura-background__scene` (bloco no `style.css`). Resultado: carga e rolagem a 60 fps, iguais ao site sem a Aura (≤2,5% de quadros acima de 20 ms), também em 1920×1080. Comparação visual dpi 1 × 1.5 sem diferença perceptível (os riscos são suaves). O painel do navegador do app fica com `document.hidden = true` e não serve para medir. O DS (`design_system.html`) não foi alterado.

**Chuvisco/Aura:** no site e no DS ela voltou a `scale 1, dpi min(1.5, devicePixelRatio)`, igual à landing da Asimov. O `scale .5 + dpi 1` da otimização anterior dava ~1/8 dos pixels numa tela Retina, e o usuário reclamou que ficou "sem resolução". O desempenho vem do >15% visível e do mobile-lite. **A pausa durante a rolagem foi removida (10ª rodada):** o usuário quer o chuvisco animando enquanto rola, como no site do Asimov. `?aura=force` força a cena (útil em headless).

**Testado (29/10):** desktop 1440 e mobile 375 em PT e EN, sem scroll horizontal e com 0 erros de console. Também: troca de idioma (lang, title, description, og:locale, CV e persistência), filtro com contagem e `aria-live`, abas por clique e teclado, botões de credencial/certificado (`target=_blank`, `rel`, `aria-label`), PDFs com HTTP 200, copiar e-mail com "copiado!", skip link no 1º Tab, menu móvel (foco, Esc, trava a rolagem) e reduced-motion.

## 11.6 Currículo em PDF (29/11/2026)

`tools/cv/build_cv.py` gera `assets/cv/luiz-reis-cv-pt.pdf` e `-en.pdf` (A4, 2 páginas) a partir dos mesmos `pt.json`/`en.json` do site, dos ícones do sprite do `index.html` e da foto `luiz-reis-800.jpg` (embutida). **Sempre que o conteúdo do site mudar, rode `python3 tools/cv/build_cv.py`** (precisa de internet para as fontes; `--html` salva o HTML ao lado para conferir). O script imprime o estouro de cada página e deve dar `[0, 0]`.
- Visual: cabeçalho escuro com o brilho teal (Aura), "Luiz **Reis**" em Fraunces, foto 4:5 e o card `SELECT * FROM mart_luiz_reis`; corpo em papel claro para impressão. Experiência como "linhagem da carreira" (DAG de 4 nós) + timeline; projetos reais por frente (cores das frentes); stack agrupada com os ícones de marca; certificações em barras por instituição + destaques. O rodapé com o runlog foi removido a pedido.
- Textos que não existem no site ficam em `TEXT` no script (resumo condensado do Sobre, rótulos, grupos da stack). Projetos com `placeholder` ficam de fora automaticamente.
- Os números do B2B (650+ escritórios, US$ 2 mi) aparecem no CV porque estão no site; se saírem do site, gere o CV de novo.

## 12. Pendências e próximos passos sugeridos

1. **Conteúdo real:** ✅ Sobre, Formação, Experiência (4 cargos na Avenue), 33 certificados e Contato. ✅ Projetos reais: 3 de Data Engineering (`ingestao-ga4`, `ingestao-matera`, `governanca-dados`) e 2 de Analytics Engineering (`arquitetura-finance`, `jira-contas-a-pagar`). 3 de Performance Analyst (`finance-today`, `escritorios-b2b`, `ucits-after-hours`; a frente `data-analysis` aparece como "Performance Analyst" desde 29/11/2026, o id interno continua `data-analysis`). Analytics Engineering completo com `evolucao-dw` (card que junta as demandas contínuas: ingestões, fatos e dimensões, novos campos, refatoração de procedures como a de Banking, modelagem de produtos e SoTs). **Faltam** 3 de IA (ainda com `"placeholder": true`, 3 no total em cada JSON). Sem `learnings` nos três de Performance Analyst e sem `period` no `ucits-after-hours` e sem `period` no `escritorios-b2b`. No `jira-contas-a-pagar` faltam `period` e `learnings` (campos opcionais, ficam ocultos enquanto vazios). Também faltam as atividades do cargo de estagiário e os logos da FECAP e da ETEC (campo `logo` vazio). ✅ CV real em PT e EN (29/11/2026, ver seção 11.6). Perguntas em aberto: "Contabilidade" (site) ou "Controlling" (Confluence) para a frente de Finance, e confirmar com gestor/Compliance a menção pública ao Itaú no cargo de Pleno Data Engineer.
2. ~~Construir o site~~ feito (seção 11.5). Falta trocar os placeholders dos JSONs, os PDFs de CV/certificados e definir o domínio/hospedagem.
3. **Desempenho no site final:** carregar o runtime do Unicorn só no hero e com lazy load; considerar `fps 30`.
4. **Publicação:** usar as fotos web (`luiz-reis-800/1400.jpg`), **não** o `DSC00303.jpg` (10 MB, com EXIF). Avaliar WebP/AVIF com uma ferramenta que suporte esses formatos (o `sips` não gera WebP).
5. **Limpeza opcional:** os backups `v1/v2/v3` e as páginas de comparação podem ir para uma pasta `assets/_historico/`, mas confirme com o usuário antes de mover ou apagar.
6. O typewriter "métricas/modelos" continua em itálico. O usuário pediu tudo reto **no nome**, mas não comentou sobre este trecho; pergunte se quiser mexer.

---

## 13. Registro de sessões

| Data | Resumo |
|---|---|
| 29/11/2026 (11) | Senior AE ganha o tópico de estudos e painéis de performance (site e CV); resumo do CV cita a frente de performance; no CV, cargo sem descrição (estágio) aparece só na linhagem; cabeçalho do CV 74mm |
| 29/11/2026 (10) | CV: Resumo reescrito em primeira pessoa e no jeito do usuário (trajetória analista → engenharia → AE, sem frases de efeito) |
| 29/11/2026 (9) | CV: descrições dos cargos, tópicos e frases dos projetos justificados, sem hífen |
| 29/11/2026 (8) | CV: rodapé da página 2 (runlog + link do site) removido |
| 29/11/2026 (7) | CV: contatos viram botões com ícone (e-mail, telefone, LinkedIn, GitHub, site); data e empresa logo ao lado do cargo; tópicos em 2 colunas equilibradas (a grade linha a linha deixava buracos e foi descartada) |
| 29/11/2026 (6) | CV real em PT e EN gerado do conteúdo do site (`tools/cv/build_cv.py`), substituindo os PDFs placeholder; download testado pelo botão nas duas línguas |
| 29/11/2026 (5) | Card AE `evolucao-dw` (Data Warehouse: Evolução e Sustentação Contínua) no lugar do placeholder `modelagem-produto`, juntando as demandas recorrentes num lugar só |
| 29/11/2026 (4) | Projeto Performance Analyst `ucits-after-hours` (estudo de impacto e aderência da UCITS After Hours) no lugar do placeholder `funil-aquisicao`; a custodiante não é citada pelo nome |
| 29/11/2026 (3) | Frente Data Analysis renomeada para **Performance Analyst**; projetos reais Finance Today (painel de TV em tempo real no Looker) e Performance dos Escritórios B2B (Data App de exploração), escritos a partir dos READMEs das pastas `finance-today` e `looker-b2b-offices-performance`, sem IDs de dashboard, datasets ou números do negócio |
| 29/11/2026 (2) | Desempenho: a Aura era o gargalo (rolagem ~30 fps e tranco na abertura). dpi por orçamento de pixels, cena sobe após a entrada do hero com fade. Agora 60 fps na carga e na rolagem |
| 29/11/2026 | Projeto AE `jira-contas-a-pagar` (Arquitetura de Dados do Jira: Contas a Pagar) no lugar do placeholder `testes-qualidade`, em PT e EN; ícone novo `i-jira` (Simple Icons, `#2684FF` clareado para o fundo escuro) no site e no DS; servidor local agora pela config "site" do `Documents/.claude/launch.json` (porta 8077, sem cache) |
| 30/10/2026 (3) | Projetos reais: Ingestão GA4, Ingestão de Dados Contábeis, Governança e Proteção de Dados (DE) e Spoke de Finance: Estrutura de Dados (AE, 12 passos em ordem cronológica, tom profissional, sem dados confidenciais) |
| 30/10/2026 (2) | Ícones `.ti` sempre na cor da marca (antes cinza até o hover); foco da timeline corrigido para cargos longos (aceso enquanto cruza a faixa central); logo Avenue 12px; Junior DA e Pleno DE detalhados |
| 30/10/2026 | Experiência real: 4 cargos na Avenue (Senior AE, Pleno DE, Júnior DA, Estágio), textos do LinkedIn (cargo atual) e do pitch (anteriores); logo `assets/img/logos/avenue.svg` (só a parte branca) no lugar do nome; subtítulos de Formação e Experiência removidos; servidor local sem cache (scratchpad/devserver.py) |
| 29/10/2026 (24) | Formação: selo da instituição (`.edu-seal`) com ícone (l-graduation, l-cog novo) na cor da instituição; campo `logo` no JSON troca o ícone pela imagem (pasta assets/img/logos/) |
| 29/10/2026 (23) | Sobre no estilo de escrita do usuário (sem dois-pontos), justificado sem hífen (à esquerda no celular); Formação real: FECAP (Ciências Econômicas, 2019–2022) e ETEC Basilides de Godoy (Ensino Médio + Técnico em Mecatrônica, 2015–2017) |
| 29/10/2026 (22) | Sobre: tom menos formal, virada para Analytics Engineer nas duas frentes e projetos de IA clássica (churn) e generativa (classificação de atendimento, extração); texto menor em telas ≤780px de altura para a pilha caber |
| 29/10/2026 (21) | Sobre: um parágrafo só, em linha do tempo (analista → Data Engineer → Analytics Engineer); `about.more2` removido; a pilha volta a caber em 1280×720 |
| 29/10/2026 (20) | Sobre reescrito em narrativa (2 parágrafos: `about.more` + `about.more2`), colado no pitch e no CV; hobbies removidos a pedido. Em telas baixas (≤~760px de altura) a pilha vira grade normal por não caber |
| 29/10/2026 (19) | Sobre com texto real (síntese de LinkedIn + CV + pitch de entrevista, sem informação nova); destaque "5+ anos com dados" real; placeholders do Sobre removidos |
| 29/10/2026 (18) | Fix: palavra em teal (`.enter-clip`) sumia após o efeito inverso (clip-path fechado = área 0 no IO) → agora abre/fecha junto do título pai. Certificados: 8 por aba + botão "Ver mais N" (`CERT_LIMIT` no render.js), extras sobem um por um |
| 29/10/2026 (17) | Sobre: "18 projetos" → nº real de certificações (`{certs}`, calculado da lista); "4 ferramentas" → card "Stack principal" com 12 ferramentas; ícones novos i-agentplatform, i-langchain, i-agno (desenho próprio, também no DS) |
| 29/10/2026 (16) | Projetos: 4 abas por frente (sem "Todos"), 3 por frente, cards sobem no clique, botão "Ver projeto em detalhe" abre <dialog> com contexto/problema/solução/passos/resultados; sem links de GitHub/demo; cena travada dos Projetos removida |
| 29/10/2026 (15) | Contato real: e-mail, LinkedIn, GitHub e card WhatsApp (wa.me) |
| 29/10/2026 (14) | 33 certificados reais importados do LinkedIn (script no console do navegador; o LinkedIn bloqueia acesso externo com HTTP 999) |
| 29/10/2026 (13) | Efeito inverso: ao subir, os elementos saem descendo; ao voltar de baixo, entram descendo |
| 29/10/2026 (12) | Entrada do nome fluida (sem pontas aparecendo nem tranco ao carregar) |
| 29/10/2026 (11) | Fundo idêntico ao Asimov: Aura sem filtro + camada de paisagem com degradê (landscape-layer) |
| 29/10/2026 (10) | Aura não pausa mais durante a rolagem (site e DS) |
| 29/10/2026 (9) | Fundo: Aura fixa atrás da página toda (como o Asimov); grade de feixes e pontos removidos |
| 29/10/2026 (8) | Certificados: cards sobem um por um ao clicar na aba (sem cena travada) |
| 29/10/2026 (7) | Numerais removidos; "&" → "e" no título de certificados; certificados viram cena travada como os projetos |
| 29/10/2026 (6) | Removidos cursor e tudo torto; entradas animationIn/fadeSlideIn, feixes do Lumina, cards e abas da Asimov |
| 29/10/2026 (5) | Cenas v2: pilha no Sobre, contato que nasce de um círculo, numerais gigantes, foco + pulso na timeline, certificados em 3D, cursor próprio |
| 29/10/2026 (4) | Projetos viram cena travada com deslize horizontal e cascata (Giraldi) |
| 29/10/2026 (3) | Efeitos de rolagem por seção (Asimov, Giraldi, void-03) e Aura de volta à resolução cheia |
| 29/10/2026 (2) | Site `index.html` construído com o DS: i18n PT/EN por JSON, 8 seções, conteúdo fictício marcado com `placeholder` |
| 29/10/2026 | Criação do DS (v1 branca/vazada) → hero com foto → efeitos de entrada (Cortina escolhida) → nome numa linha e reto → 4 rodadas de paleta → tema escuro com a Aura da Asimov (Teal, Sutil) → remoção da lente da foto → otimização de rolagem → este README |

> Ao terminar uma sessão, acrescente uma linha aqui e atualize as seções afetadas, principalmente as seções 3, 4, 9 e 12.
