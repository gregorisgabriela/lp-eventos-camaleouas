/* ===============================================================
   Peças visuais da LP — o único arquivo que você precisa editar
   pra trocar vídeo e foto da página.

   Cada peça aceita uma destas formas:

     { imagem: 'midia/evento.jpg' }                          foto
     { video: 'midia/filme.mp4', poster: 'midia/filme.jpg' } arquivo próprio
     { vimeo: '912345678', poster: 'midia/filme.jpg' }       embed Vimeo
     { youtube: 'aBcDeF12345' }                              embed YouTube
     null                                                    placeholder

   Nos embeds dá pra usar um trecho curto do próprio filme como capa,
   no lugar da imagem parada — ele roda mudo, em loop, e o filme
   inteiro com som entra quando a pessoa clica:

     { youtube: 'aBcDeF12345', previa: 'midia/evento-1-loop.mp4' }

   Num filme de evento a capa viva vale ainda mais: público, palco e
   movimento dizem em três segundos o que uma foto parada não diz.

   Vídeo próprio roda em loop, mudo, e só começa a baixar quando
   chega perto da tela. Nos embeds aparece um play que só carrega o
   player depois do clique.

   As chaves ("evento-1", "evento-2"...) casam com o atributo data-peca
   no HTML. Não mude as chaves, só os valores.
   =============================================================== */

window.MIDIA = {
  // Filme de abertura, mudo, em loop.
  //   { video: 'midia/hero.mp4', poster: 'midia/hero.jpg' }  arquivo próprio
  //   { youtube: 'pOtceU1Rl2o' }                             vídeo do YouTube
  // PENDENTE: definir qual cobertura abre a página.
  hero: null,

  // Único ponto de contato da página. Só dígitos, com DDI 55.
  whatsapp: {
    numero: '5519996390891', // (19) 99639-0891
    mensagem: 'Oi! Vim pela página de cobertura de eventos e queria conversar sobre o meu evento.',
  },

  // PENDENTE: ID do YouTube de cada filme e o loop de capa (3 a 6s,
  // mudo, H.264, 1280x720). Enquanto for null, entra o placeholder.
  pecas: {
    'evento-1': null,
    'evento-2': null,
    'evento-3': null,
  },
}
