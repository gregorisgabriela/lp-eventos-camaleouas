# LP Cobertura de Eventos — Camaleouas

Landing page independente, para tráfego pago e para enviar junto de
proposta comercial. HTML, CSS e JavaScript puros: **sem framework, sem
build, sem dependência**. Abrir o `index.html` no navegador já mostra a
página como ela vai ao ar.

Irmã da LP de arquitetos e construtoras (`lp-arquitetos-camaleouas`) e
da institucional (`lp-institucionais-camaleouas`), com o mesmo sistema
visual e os mesmos comportamentos. O que muda é o argumento: aqui a
venda é **o depois do evento** — quem contrata já sabe que quer
registrar, a dúvida é por que em filme e com quem.

## Estrutura

    index.html         a página inteira
    assets/estilo.css  todo o visual
    assets/midia.js    ← o arquivo que você edita
    assets/lp.js       comportamento (scroll, vídeo, WhatsApp)
    midia/             seus vídeos e fotos

Sete seções: hero, o nosso olhar, **vitrine**, por que filmar um
evento, como trabalhamos, manifesto e CTA. A vitrine é o coração da
página — o resto existe pra dar contexto a ela. O botão do hero
("Ver filmes") não é contato: leva direto pra lá.

## O que editar

Praticamente tudo que muda no dia a dia está em **`assets/midia.js`**:
o número de WhatsApp, o filme de abertura e as três peças da vitrine.

    { imagem: 'midia/evento.jpg' }                           foto
    { video: 'midia/filme.mp4', poster: 'midia/filme.jpg' }  arquivo próprio
    { vimeo: '912345678', poster: 'midia/filme.jpg' }        embed Vimeo
    { youtube: 'aBcDeF12345' }                               embed YouTube
    null                                                     placeholder

Nos embeds, a capa pode ser um trecho curto do próprio filme em vez de
uma imagem parada. Ele roda mudo, em loop, e o filme inteiro com som
entra no clique:

    { youtube: 'aBcDeF12345', previa: 'midia/evento-1-loop.mp4' }

Trechos de 3 a 6 segundos, sem áudio, no máximo 2 MB cada. Em evento,
prefira o trecho com movimento e gente — palco, público, chegada.

Enquanto o valor for `null`, entra um placeholder na proporção certa —
a página nunca quebra por falta de arquivo.

Os textos das seções ficam no `index.html`, em português, na ordem em
que aparecem na tela. Dá para editar direto.

## Pendências

O que está marcado em laranja na página (`class="pendente"`) é texto
que **ainda não existe** e não pode ir ao ar assim:

- [ ] filme de abertura (`hero` em `assets/midia.js`)
- [ ] quais três eventos entram na vitrine, e em que ordem
- [ ] o nome do cliente e do evento de cada card (as frases já estão
      escritas)
- [ ] IDs do YouTube e os loops de capa em `midia/`

O primeiro card ocupa a linha inteira: escolha pra ele a cobertura mais
forte, porque é a que vai ser vista primeiro e maior.

## Como os vídeos se comportam

Vídeo próprio roda em loop, mudo, e **só começa a baixar quando chega
perto da tela**; sai de tela, pausa. Quem está com economia de dados
ligada no celular vê só o frame parado.

Ao clicar em "assistir", o filme abre **em tela cheia**, sobre um fundo
escuro, no maior tamanho que couber mantendo 16:9. Fecha no X, no Esc
ou clicando fora. Embeds de Vimeo/YouTube são fachada: o player do
terceiro só carrega nesse momento, nunca antes.

## Peso dos arquivos

Loops hospedados aqui precisam ficar em **2 MB no máximo**, sem faixa
de áudio, H.264 (HEVC não toca em Chrome e Firefox):

    ffmpeg -i master.mp4 -t 6 -an -vf scale=1280:-2 \
      -c:v libx264 -crf 26 -preset slow -movflags +faststart evento-1-loop.mp4

Sem instalar nada, no macOS:

    /usr/bin/avconvert --source origem.mp4 --output saida.mp4 \
      --preset Preset1280x720 --replace

Filme completo, com som e vários minutos, vai para o YouTube — o embed
evita servir dezenas de MB a cada visita.

Imagens: 16:9, ~1600px de largura, JPG ou WebP com qualidade ~80.

## Deploy

Site estático. Na Vercel: *Add New Project* → importar este
repositório → Framework Preset **Other** → sem build command, output
na raiz. Depois aponte o domínio em Settings → Domains
(`eventos.camaleouas.com.br`), com CNAME para `cname.vercel-dns.com`.

## Medição

O contêiner do Google Tag Manager (GTM-NKX4QZR7) está na página. Os
dois botões de WhatsApp carregam um atributo próprio, pra servirem de
gatilho no GTM sem depender de seletor de CSS:

    data-conversao="whatsapp-final"       botão do convite
    data-conversao="whatsapp-flutuante"   botão fixo na tela

No GTM, crie um acionador de clique com a condição
"Elemento corresponde ao seletor CSS: [data-conversao]" e use a
variável do atributo pra separar os dois.

## Antes de mandar tráfego

- [ ] resolver todas as pendências acima
- [ ] conferir a mensagem do WhatsApp em `assets/midia.js`
- [ ] instalar o pixel da Meta / tag do Google Ads
