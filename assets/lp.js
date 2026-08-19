/* ===============================================================
   Comportamento da LP: entrada por scroll, montagem das peças de
   mídia e link de WhatsApp. Sem dependências.
   =============================================================== */

(function () {
  'use strict'

  var MIDIA = window.MIDIA || { pecas: {} }

  /* ---------- WhatsApp ---------- */

  function aplicarWhatsapp() {
    var w = MIDIA.whatsapp
    if (!w || !w.numero) return
    var href = 'https://wa.me/' + w.numero + '?text=' + encodeURIComponent(w.mensagem || '')
    document.querySelectorAll('[data-whatsapp]').forEach(function (a) {
      a.setAttribute('href', href)
    })
  }

  /* ---------- entrada por scroll ---------- */

  function revelar() {
    var alvos = document.querySelectorAll('[data-revelar]')
    if (!('IntersectionObserver' in window)) {
      alvos.forEach(function (el) { el.classList.add('visivel') })
      return
    }
    var obs = new IntersectionObserver(
      function (entradas) {
        entradas.forEach(function (e) {
          if (!e.isIntersecting) return
          e.target.classList.add('visivel')
          obs.unobserve(e.target)
        })
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.15 }
    )
    alvos.forEach(function (el) { obs.observe(el) })
  }

  /* ---------- mídia ---------- */

  // Respeita "economia de dados" do sistema: sem loop automático.
  function economizandoDados() {
    return Boolean(navigator.connection && navigator.connection.saveData)
  }

  function iconeSvg(caminho) {
    return (
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" ' +
      'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + caminho + '</svg>'
    )
  }

  var ICONE_PLAY = iconeSvg('<polygon points="7 4 20 12 7 20 7 4" fill="currentColor" stroke="none"/>')
  var ICONE_SOM = iconeSvg(
    '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none"/>' +
    '<path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>'
  )

  function botao(icone, texto, rotulo) {
    var b = document.createElement('button')
    b.type = 'button'
    b.className = 'peca-botao'
    b.setAttribute('aria-label', rotulo)
    b.innerHTML =
      '<span class="peca-play">' + icone + '</span>' +
      '<span class="peca-rotulo">' + texto + '</span>'
    return b
  }

  function embedSrc(midia) {
    return midia.vimeo
      ? 'https://player.vimeo.com/video/' + midia.vimeo + '?autoplay=1&title=0&byline=0&portrait=0&dnt=1'
      : 'https://www.youtube-nocookie.com/embed/' + midia.youtube +
        '?autoplay=1&rel=0&modestbranding=1&playsinline=1'
  }

  /* Observa o elemento: `perto` libera o download do vídeo, `visivel`
     dá play e pause. Sem isso, oito loops baixariam de uma vez no
     celular de quem só passou o dedo. */
  function ligarVideo(caixa, video, comSom) {
    var carregado = false
    var comAudio = false
    var naTela = false

    /* Só toca quando as duas condições valem: o arquivo já carregou e o
       bloco está na tela. Chamar play() logo depois de load() não
       funciona — o próprio load() aborta a reprodução pendente. */
    function tocar() {
      if (naTela && carregado && !comAudio) video.play().catch(function () {})
    }
    video.addEventListener('loadeddata', tocar)

    if (!('IntersectionObserver' in window)) {
      carregado = true
      naTela = true
      video.load()
      return
    }

    var obsPerto = new IntersectionObserver(
      function (e) {
        if (!e[0].isIntersecting || carregado) return
        carregado = true
        video.load()
        obsPerto.disconnect()
      },
      { rootMargin: '400px' }
    )
    var obsVisivel = new IntersectionObserver(
      function (e) {
        naTela = e[0].isIntersecting
        // Com som, sair da tela pausa mas não retoma sozinho — som que
        // volta a tocar sem o usuário pedir é invasivo.
        if (!naTela) video.pause()
        else tocar()
      },
      { threshold: 0.25 }
    )
    obsPerto.observe(caixa)
    obsVisivel.observe(caixa)

    if (!comSom) return

    var b = botao(ICONE_SOM, 'Assistir com som', 'Assistir com som')
    b.addEventListener('click', function () {
      abrirTeatro(function () {
        var cheio = document.createElement('video')
        cheio.src = video.currentSrc || video.querySelector('source').src
        cheio.controls = true
        cheio.autoplay = true
        cheio.playsInline = true
        cheio.setAttribute('playsinline', '')
        return cheio
      }, b)
    })
    caixa.appendChild(b)
  }

  function montarVideo(caixa, midia, comSom) {
    var video = document.createElement('video')
    video.muted = true
    video.loop = true
    video.playsInline = true
    video.setAttribute('playsinline', '')
    video.preload = 'none'
    if (midia.poster) video.poster = midia.poster
    if (!economizandoDados()) {
      var fonte = document.createElement('source')
      fonte.src = midia.video
      fonte.type = 'video/mp4'
      video.appendChild(fonte)
    }
    caixa.appendChild(video)
    if (!economizandoDados()) ligarVideo(caixa, video, comSom)
  }

  /* Abre o filme em tela cheia, sobre um fundo escuro. Um card de case
     tem 660px de largura; um filme merece a tela inteira. */
  function abrirTeatro(criarMidia, origem) {
    var teatro = document.createElement('div')
    teatro.className = 'teatro'
    teatro.setAttribute('role', 'dialog')
    teatro.setAttribute('aria-modal', 'true')

    var quadro = document.createElement('div')
    quadro.className = 'teatro-quadro'
    quadro.appendChild(criarMidia())

    var fechar = document.createElement('button')
    fechar.type = 'button'
    fechar.className = 'teatro-fechar'
    fechar.setAttribute('aria-label', 'Fechar')
    fechar.innerHTML = '&times;'

    teatro.appendChild(quadro)
    teatro.appendChild(fechar)
    document.body.appendChild(teatro)
    document.body.classList.add('travado')
    // força um quadro antes da transição, senão ela não acontece
    requestAnimationFrame(function () { teatro.classList.add('aberto') })
    fechar.focus()

    function sair() {
      document.removeEventListener('keydown', naTecla)
      teatro.classList.remove('aberto')
      document.body.classList.remove('travado')
      setTimeout(function () { teatro.remove() }, 300)
      if (origem && origem.focus) origem.focus()
    }
    function naTecla(e) {
      if (e.key === 'Escape') sair()
    }

    fechar.addEventListener('click', sair)
    // clique no fundo fecha; dentro do quadro, não
    teatro.addEventListener('click', function (e) {
      if (e.target === teatro) sair()
    })
    document.addEventListener('keydown', naTecla)
  }

  function montarEmbed(caixa, midia, alt) {
    var poster =
      midia.poster ||
      (midia.youtube ? 'https://i.ytimg.com/vi/' + midia.youtube + '/maxresdefault.jpg' : null)

    if (midia.previa) {
      // Capa viva: um trecho curto do próprio filme rodando mudo, em
      // loop. O filme inteiro, com som, só entra depois do clique.
      var previa = document.createElement('video')
      previa.muted = true
      previa.loop = true
      previa.playsInline = true
      previa.setAttribute('playsinline', '')
      previa.preload = 'none'
      if (poster) previa.poster = poster
      if (!economizandoDados()) {
        var fonte = document.createElement('source')
        fonte.src = midia.previa
        fonte.type = 'video/mp4'
        previa.appendChild(fonte)
      }
      caixa.appendChild(previa)
      caixa.classList.remove('vazia')
      if (!economizandoDados()) ligarVideo(caixa, previa, false)
    } else if (poster) {
      var img = document.createElement('img')
      img.src = poster
      img.alt = alt
      img.loading = 'lazy'
      caixa.appendChild(img)
      caixa.classList.remove('vazia')
    }

    var b = botao(ICONE_PLAY, 'Assistir', 'Assistir: ' + alt)
    b.addEventListener('click', function () {
      abrirTeatro(function () {
        var frame = document.createElement('iframe')
        frame.src = embedSrc(midia)
        frame.title = alt
        frame.allow = 'autoplay; fullscreen; picture-in-picture'
        frame.allowFullscreen = true
        return frame
      }, b)
    })
    caixa.appendChild(b)
  }

  function montarPeca(caixa) {
    var chave = caixa.getAttribute('data-peca')
    var midia = MIDIA.pecas ? MIDIA.pecas[chave] : null
    var alt = caixa.getAttribute('data-alt') || ''

    if (!midia) return // fica o placeholder que já está no HTML

    var legenda = caixa.querySelector('.legenda')
    if (legenda) legenda.remove()
    caixa.classList.remove('vazia')

    if (midia.imagem) {
      var img = document.createElement('img')
      img.src = midia.imagem
      img.alt = alt
      img.loading = 'lazy'
      caixa.appendChild(img)
      return
    }
    if (midia.vimeo || midia.youtube) {
      if (!midia.poster && !midia.youtube) caixa.classList.add('vazia')
      montarEmbed(caixa, midia, alt)
      return
    }
    if (midia.video) montarVideo(caixa, midia, caixa.hasAttribute('data-com-som'))
  }

  function montarHero() {
    var caixa = document.querySelector('[data-hero]')
    if (!caixa) return
    var midia = MIDIA.hero
    if (!midia) return

    caixa.classList.remove('vazia')

    if (midia.youtube) {
      // Fundo do hero via YouTube: mudo, em loop (loop exige playlist),
      // sem controles e sem captar clique.
      var frame = document.createElement('iframe')
      frame.src =
        'https://www.youtube-nocookie.com/embed/' + midia.youtube +
        '?autoplay=1&mute=1&loop=1&playlist=' + midia.youtube +
        '&controls=0&rel=0&modestbranding=1&playsinline=1&disablekb=1'
      frame.title = ''
      frame.setAttribute('aria-hidden', 'true')
      frame.setAttribute('tabindex', '-1')
      frame.allow = 'autoplay; encrypted-media'
      caixa.appendChild(frame)
      return
    }

    if (midia.video) {
      var video = document.createElement('video')
      video.autoplay = true
      video.muted = true
      video.loop = true
      video.playsInline = true
      video.setAttribute('playsinline', '')
      if (midia.poster) video.poster = midia.poster
      video.src = midia.video
      caixa.appendChild(video)
      video.play().catch(function () {})
    } else if (midia.poster || midia.imagem) {
      var img = document.createElement('img')
      img.src = midia.poster || midia.imagem
      img.alt = ''
      caixa.appendChild(img)
    }
  }

  /* Solta o botão flutuante depois da primeira dobra e recolhe quando o
     convite final aparece — dois botões de WhatsApp na mesma tela viram
     ruído, não conveniência. */
  function ligarFlutuante() {
    var botao = document.querySelector('[data-flutuante]')
    if (!botao) return

    var hero = document.querySelector('.hero')
    // observa o botão do convite, não a seção: o padding dela entra em
    // tela muito antes do botão, e o flutuante sumia cedo demais
    var convite = document.querySelector('.convite .botao')

    if (!('IntersectionObserver' in window)) {
      botao.classList.add('visivel')
      return
    }

    var passouDoHero = false
    var noConvite = false
    function atualizar() {
      botao.classList.toggle('visivel', passouDoHero && !noConvite)
    }

    new IntersectionObserver(function (e) {
      passouDoHero = !e[0].isIntersecting
      atualizar()
    }, { threshold: 0.15 }).observe(hero)

    if (convite) {
      new IntersectionObserver(function (e) {
        noConvite = e[0].isIntersecting
        atualizar()
      }, { threshold: 0 }).observe(convite)
    }
  }

  function iniciar() {
    aplicarWhatsapp()
    montarHero()
    document.querySelectorAll('[data-peca]').forEach(montarPeca)
    ligarFlutuante()
    revelar()
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar)
  } else {
    iniciar()
  }
})()
