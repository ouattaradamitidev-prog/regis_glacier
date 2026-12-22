/* =========================================================
   Régis Glacier — script.js (JavaScript pur, sans librairie)
   1) Données  2) Hero : chargement, mise en page, animation (spec)
   3) Cartes parfums et formats  4) Panier WhatsApp  5) Menu, défilement
   ========================================================= */
(function () {
  'use strict'

  /* ---------- 1) Données ---------- */
  const WHATSAPP = '' // ← À RENSEIGNER : 225 + numéro WhatsApp. Vide : le client choisit le contact
  const MEDIA = window.GELATO_MEDIA || {}
  const H = path => MEDIA[path] || 'https://images.higgs.ai/?default=1&output=webp&url=' + encodeURIComponent('https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/' + path)
  const BOWLS = [
    'hf_20261123_062631_ec34a231-9141-457a-afd9-637effe7ec03.png',
    'hf_20261123_062744_ac87ceec-2040-4078-80fd-6b6bf016f675.png',
    'hf_20261123_062753_b99d867d-9f15-4cde-a4b0-08e68fe96931.png',
    'hf_20261123_062803_7758f16c-7b82-4eb3-9c3e-aca45f2feda3.png',
    'hf_20261123_062812_b00d1221-9fcc-425e-9c6e-a51ed94ea059.png',
  ].map(f => H(f) + '&w=1400&q=90')
  const PROPS_URL = H('hf_20261123_061331_a11a52ac-d35b-4489-afdc-0e3d97464d02.png') + '&w=1024&q=90'
  const RING_URL = H('hf_20261123_061250_28696685-24a2-408e-8365-47c9b892d5cc.png') + '&w=1024&q=90'

  const FLAVOURS = [
    { name: 'FRAMBOISE /<br>ROSE', bg: '#9C8FD0', ink: '#34284A', short: 'Framboise · Rose', desc: 'Framboise, rose et cassis, avec une framboise et deux myrtilles sur le dessus.' },
    { name: 'PISTACHE /<br>CRÈME', bg: '#E8A0B4', ink: '#4A1F33', short: 'Pistache · Crème', desc: 'Pistache concassée, vanille en gousse et copeaux de chocolat blanc.' },
    { name: 'MANGUE /<br>PASSION', bg: '#F5D4BA', ink: '#5A3216', short: 'Mangue · Passion', desc: 'Mangue en dés, pêche et fruit de la passion avec ses graines.' },
    { name: 'CHOCO NOIR /<br>NOISETTE', bg: '#C49A9A', ink: '#3B2222', short: 'Choco noir · Noisette', desc: 'Chocolat noir en copeaux, noisette concassée et café aux trois grains.' },
    { name: 'MYRTILLE /<br>LAVANDE', bg: '#EBD98A', ink: '#2D2F63', short: 'Myrtille · Lavande', desc: 'Myrtilles fraîches, boutons de lavande et lilas tout doux.' },
  ]
  // Photos des locaux (libres de droits : licences Unsplash et Pexels) — à remplacer par les vraies photos du client
  const U = id => MEDIA[id] || `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1920&q=72`
  const LOCAUX = [
    { t: 'La façade', d: 'Boulevard des Martyrs', src: U('photo-1642761168053-1ddf252ad2c3') },
    { t: 'La vitrine', d: '24 bacs turbinés le matin', src: U('photo-1648971413826-8377e3c65039') },
    { t: 'Le labo', d: 'La turbine tourne dès 6 h', src: U('photo-1697643533881-4f5f99547209') },
    { t: 'Le comptoir', d: 'On goûte avant de choisir', src: U('photo-1544039828-6015a8fdf281') },
    { t: 'La salle', d: 'Climatisée, Wi-Fi gratuit', src: MEDIA['pexels-4450327'] || 'https://images.pexels.com/photos/4450327/pexels-photo-4450327.jpeg?auto=compress&cs=tinysrgb&w=1920' },
    { t: 'La terrasse', d: "À l'ombre des palmiers", src: U('photo-1763914767721-a82e72b2be71') },
  ]
  const COUPE_PRICE = 3500 // coupe signature 3 boules
  const FORMATS = [
    { id: 'cornet', name: 'Cornet', detail: '1 boule, parfum au choix', price: 1500 },
    { id: 'pot2', name: 'Pot 2 boules', detail: 'Deux parfums + un topping', price: 2500 },
    { id: 'coupe', name: 'Coupe signature', detail: 'Trois boules, servie comme sur la photo', price: COUPE_PRICE },
    { id: 'box', name: 'Box 500 ml', detail: 'Deux parfums, à partager à deux', price: 5500 },
    { id: 'bac', name: 'Bac 1 litre', detail: 'Pour la famille, jusqu\'à trois parfums', price: 9500 },
  ]
  const fcfa = n => n.toLocaleString('fr-FR').replace(/ | /g, ' ') + ' FCFA'

  /* ---------- 2) Hero ---------- */
  const COUPE_FILL = 0.985, BAND = (462.5 + 354) / 2 / 462.5, STEP = 72
  const SHEET = { w: 1024, h: 688 }
  const BOX = { cone: [100, 63, 249, 276], rasp: [405, 214, 137, 132], blue: [691, 130, 186, 160], spoonL: [127, 381, 234, 211], spoonR: [658, 380, 233, 218] }
  const root = document.documentElement, body = document.body
  const hero = document.getElementById('hero'), stage = document.getElementById('stage')
  const ring = document.getElementById('ring'), ringShadow = document.getElementById('ringShadow')
  const title = document.getElementById('title'), flavourEl = document.getElementById('flavour')
  const eyebrow = document.querySelector('.eyebrow'), buy = document.getElementById('buy')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const HOLD = reduced ? 3000 : 1400, TURN = reduced ? 1 : 500

  // cubic-bezier(0.42, 0, 0.58, 1) résolu numériquement (Newton sur x, puis y)
  function bezier(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by
    const X = t => ((ax * t + bx) * t + cx) * t, Y = t => ((ay * t + by) * t + cy) * t
    const dX = t => (3 * ax * t + 2 * bx) * t + cx
    return x => {
      if (x <= 0) return 0; if (x >= 1) return 1
      let t = x
      for (let i = 0; i < 8; i++) { const d = dX(t); if (Math.abs(d) < 1e-6) break; t -= (X(t) - x) / d }
      return Y(Math.min(1, Math.max(0, t)))
    }
  }
  const ease = bezier(0.42, 0, 0.58, 1)
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})` }

  const load = src => new Promise(resolve => {
    const img = new Image()
    // Pas de crossOrigin : aucune lecture de pixels, donc l'image s'affiche même sans en-tête CORS.
    img.onload = () => resolve(img); img.onerror = () => resolve(null)
    img.src = src
  })

  let L = null // mise en page courante (unités de design)
  const coupes = [], shadows = [], props = {}

  function build() {
    FLAVOURS.forEach((f, i) => {
      const s = document.createElement('div'); s.className = 'coupe-shadow'
      const c = document.createElement('img'); c.className = 'coupe'; c.alt = ''; c.src = BOWLS[i]; c.draggable = false
      c.onerror = () => { c.style.visibility = 'hidden' }
      stage.append(s, c); shadows.push(s); coupes.push(c)
    })
    Object.keys(BOX).forEach(k => {
      const d = document.createElement('div'); d.className = 'prop'; d.style.backgroundImage = `url("${PROPS_URL}")`
      stage.append(d); props[k] = d
    })
    ring.style.backgroundImage = `url("${RING_URL}")`
  }

  function layout() {
    const W = window.innerWidth, Hh = window.innerHeight
    root.style.setProperty('--hero-h', Hh + 'px')
    const portrait = W / Hh < 0.9
    body.classList.toggle('portrait', portrait)
    let u, sw, sh
    if (portrait) { u = Math.min(W / 390, Hh / 760); sw = 390; sh = Hh / u }
    else { u = Hh < 560 ? Math.min(W / 1440, Hh / 770) : Math.min(W / 1440, Hh / 900); sw = 1440; sh = 900 }
    root.style.setProperty('--u', u + 'px')
    root.style.setProperty('--hs', sh)
    const G = portrait ? { R: 222, big: 262, small: 158 } : { R: 430, big: 470, small: 292 }
    let bowlY = 418, copyTop = 0, titleTop = 632
    if (portrait) {
      const stackH = G.big + 22 + 138 + 20 + 50, top = 82, avail = sh - 70 - top
      bowlY = top + Math.max(0, (avail - stackH) * 0.45) + G.big / 2
      copyTop = bowlY + G.big / 2 + 22
      titleTop = copyTop + 158
      if (eyebrow) eyebrow.style.top = copyTop * u + 'px'
      flavourEl.style.top = (copyTop + 30) * u + 'px'
      buy.style.top = (copyTop + 92) * u + 'px'
      title.style.top = titleTop * u + 'px'
    } else {
      if (eyebrow) eyebrow.style.top = ''
      flavourEl.style.top = buy.style.top = title.style.top = ''
    }
    const cx = sw / 2, cy = bowlY - G.R

    // Anneau de marbre
    const D = 2 * G.R / BAND, k = D / (2 * 462.5)
    const ri = D / 2 * 354 / 462.5 * u, ro = D / 2 * u
    for (const el of [ring, ringShadow]) { el.style.width = el.style.height = D * u + 'px' }
    ring.style.backgroundSize = `${1024 * k * u}px`
    ring.style.backgroundPosition = `${(D / 2 - 507.5 * k) * u}px ${(D / 2 - 502.5 * k) * u}px`
    const mask = `radial-gradient(circle closest-side, transparent ${ri - 1}px, #000 ${ri + .5}px, #000 ${ro - 1.5}px, transparent ${ro}px)`
    ring.style.maskImage = ring.style.webkitMaskImage = mask
    ringShadow.style.background = `radial-gradient(circle closest-side, transparent ${ri - 10 * u}px, rgba(25,12,45,.16) ${ri + 6 * u}px, rgba(25,12,45,.16) ${ro - 4 * u}px, transparent ${ro + 14 * u}px)`
    ringShadow.style.transform = `translate(${(cx - D / 2) * u}px, ${(cy - D / 2 + 10) * u}px)`

    // Bols
    const size = G.big / COUPE_FILL
    coupes.forEach((c, i) => { c.style.width = c.style.height = size * u + 'px'; shadows[i].style.width = shadows[i].style.height = 1.12 * G.big * u + 'px' })

    // Titre ajusté à la largeur exacte
    title.style.fontSize = '100px'
    const target = (portrait ? 350 : 1062) * u
    // offsetWidth ignore les transformations (agrandissement de l'entrée, translations)
    title.style.fontSize = 100 * target / title.offsetWidth + 'px'

    // Accessoires [x, y, largeur, rotation]
    const t = Math.max(titleTop, sh - 170), c = bowlY
    const P = portrait
      ? { cone: [-50, c + 150, 104, -14], rasp: [-26, c + 250, 70, 0], blue: [312, c + 170, 96, 0], spoonL: [-44, t + 62, 150, 0], spoonR: [284, t + 62, 150, 0] }
      : { cone: [-34, 168, 190, -14], rasp: [34, 340, 118, 0], blue: [1238, 360, 168, 0], spoonL: [86, 760, 210, 0], spoonR: [1146, 760, 210, 0] }
    for (const key in P) {
      const [x, y, w, r] = P[key], [bx, by, bw, bh] = BOX[key], s = w / bw, d = props[key]
      Object.assign(d.style, {
        width: w * u + 'px', height: bh * s * u + 'px', left: x * u + 'px', top: y * u + 'px',
        backgroundSize: `${SHEET.w * s * u}px ${SHEET.h * s * u}px`,
        backgroundPosition: `${-bx * s * u}px ${-by * s * u}px`, transform: r ? `rotate(${r}deg)` : '',
      })
    }
    L = { u, cx, cy, D, size, ...G }
    heroH = Hh
    fitFooter()
    frame(lastP)
  }

  let lastP = 0, shownIdx = -1, heroH = window.innerHeight
  const GEO = [] // position de chaque bol (unités de design), pour que le film reparte de la coupe de devant
  function frame(p) {
    lastP = p
    if (!L) return
    const { u, cx, cy, D, size, R, big, small } = L
    const n = FLAVOURS.length
    coupes.forEach((c, i) => {
      let diff = (((i - p) % n) + n) % n
      if (diff >= 2.5) diff -= 5
      const a = (90 - diff * STEP) * Math.PI / 180
      const x = cx + R * Math.cos(a), y = cy + R * Math.sin(a), ad = Math.abs(diff)
      const scale = ad <= 1 ? 1 + (small / big - 1) * ad : small / big - (ad - 1) * 0.08
      const z = 4 + Math.round(100 - ad * 20)
      c.style.transform = `translate(${(x - size / 2) * u}px, ${(y - size / 2) * u}px) scale(${scale}) rotate(${(p - i) * STEP}deg)`
      c.style.zIndex = z
      GEO[i] = { x, y, scale, rot: (p - i) * STEP }
      const sd = 1.12 * big
      shadows[i].style.transform = `translate(${(x - sd / 2) * u}px, ${(y - sd / 2 + 0.05 * big * scale) * u}px) scale(${scale})`
      shadows[i].style.zIndex = z - 1
    })
    ring.style.transform = `translate(${(cx - D / 2) * u}px, ${(cy - D / 2) * u}px) rotate(${p * STEP}deg)`

    const step = Math.floor(p) % n, t = p - Math.floor(p), next = (step + 1) % n
    const bg = mix(FLAVOURS[step].bg, FLAVOURS[next].bg, t), ink = mix(FLAVOURS[step].ink, FLAVOURS[next].ink, t)
    hero.style.background = bg
    root.style.setProperty('--bg', bg); root.style.setProperty('--ink', ink)
    const idx = t < 0.5 ? step : next
    if (idx !== shownIdx) { flavourEl.innerHTML = FLAVOURS[idx].name; shownIdx = idx }
    const k = t < 0.5 ? 2 * t : 2 * (1 - t)
    flavourEl.style.opacity = 1 - k
    flavourEl.style.transform = `translateY(${(t < 0.5 ? -k : k) * 8 * u}px)`
  }

  let step = 0, phaseStart = 0, prev = 0, heroVisible = true, filmOn = false
  function tick(now) {
    if (!heroVisible || document.hidden || filmOn) { prev = 0; requestAnimationFrame(tick); return }
    if (prev && now - prev > 250) phaseStart += now - prev // onglet en arrière-plan : on reprend sur une pause
    prev = now
    const e = now - phaseStart
    let p
    if (e < HOLD) p = step
    else if (e < HOLD + TURN) p = step + ease((e - HOLD) / TURN)
    else { step = (step + 1) % FLAVOURS.length; phaseStart += HOLD + TURN; p = step }
    frame(p)
    requestAnimationFrame(tick)
  }
  // Mettre en pause l'animation quand le hero n'est plus visible (économie de batterie)
  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting }).observe(hero)

  /* ---------- Loader : le logo s'écrit ; on entre quand il est fini ET le hero chargé ---------- */
  const loader = document.getElementById('loader')
  const wait = ms => new Promise(r => setTimeout(r, ms))
  const tasks = LOCAUX.map(l => load(l.src)).concat([...BOWLS, RING_URL, PROPS_URL].map(load), [document.fonts.ready])
  const layers = [...loader.querySelectorAll('image')].map(i => load(i.getAttribute('href')))
  // l'animation démarre quand les calques du logo sont là (3 s au plus)
  const drawn = Promise.race([Promise.all(layers), wait(3000)])
    .then(() => { loader.classList.add('go'); return wait(reduced ? 500 : 3200) })
  const ready = Promise.race([Promise.all(tasks), wait(12000)]) // ne jamais rester bloqué sur une image lente
    .then(() => { build(); layout(); hero.classList.add('ready') })
  Promise.all([drawn, ready]).then(enter)

  function enter() {
    window.scrollTo(0, 0)
    loader.classList.add('out')
    body.classList.remove('loading')
    setTimeout(() => body.classList.add('entered'), reduced ? 0 : 280)
    setTimeout(() => { loader.classList.add('gone'); loader.setAttribute('aria-hidden', 'true') }, reduced ? 0 : 1100)
    // la première saveur reste 1,4 s à l'écran une fois le hero dévoilé
    setTimeout(() => requestAnimationFrame(now => { phaseStart = now; prev = now; requestAnimationFrame(tick) }), reduced ? 0 : 700)
    initScroll()
    initFilm()
  }
  let rz; window.addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(layout) })

  /* ---------- 3) Cartes parfums, formats, labo ---------- */
  const grid = document.getElementById('flavourGrid')
  FLAVOURS.forEach((f, i) => {
    const card = document.createElement('article')
    card.className = 'f-card'
    card.style.setProperty('--c', f.bg); card.style.setProperty('--i', f.ink)
    card.innerHTML = `<div class="bowl"><img alt="Coupe ${f.short}" loading="lazy" src="${BOWLS[i]}"/></div>
      <h3>${f.name.replace('<br>', ' ')}</h3><p>${f.desc}</p>
      <div class="row"><span class="price">${fcfa(COUPE_PRICE)}</span><button type="button" aria-label="Ajouter la coupe ${f.short} au panier">+ AJOUTER</button></div>`
    card.querySelector('button').addEventListener('click', () => addToCart({ id: 'coupe-' + i, name: 'Coupe ' + f.short, price: COUPE_PRICE, c: f.bg, img: BOWLS[i] }))
    grid.append(card)
  })
  const plus = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'
  // Photos d'exemple (Unsplash) : à remplacer par les photos des formats du glacier
  const PHOTOS = {
    cornet: ['1607243170968-447886560eab', 'Une main tient un cornet de glace'],
    pot2: ['1649348361043-0b6ed964508c', 'Glace en pot avec une cuillère'],
    coupe: ['1618581260815-9371027b9516', 'Glace servie dans une coupe en céramique'],
    box: ['1621096229451-38ce90f1035c', 'Glace à la fraise dans une barquette transparente'],
    bac: ['1484876586759-80555b97b22d', 'Une main tient un grand pot de glace']
  }
  const list = document.getElementById('priceList')
  FORMATS.forEach(f => {
    const li = document.createElement('li')
    li.innerHTML = `<img class="fmt" loading="lazy" width="300" height="276" src="https://images.unsplash.com/photo-${PHOTOS[f.id][0]}?auto=format&fit=crop&w=300&h=276&q=75" alt="${PHOTOS[f.id][1]}"/><h3>${f.name}<small>${f.detail}</small></h3><span class="p">${fcfa(f.price)}</span><button type="button" aria-label="Ajouter ${f.name} au panier">${plus}</button>`
    li.querySelector('button').addEventListener('click', () => addToCart({ id: f.id, name: f.name, price: f.price, c: '#F5D4BA' }))
    list.append(li)
  })
  document.getElementById('laboBowl').src = BOWLS[2]
  const laboRing = document.querySelector('.labo-ring')
  laboRing.style.backgroundImage = `url("${RING_URL}")`
  // Le même anneau, recadré et masqué comme dans le hero (en % de la boîte)
  laboRing.style.backgroundSize = `${1024 / 925 * 100}%`
  // Décalage du centre (507,5 ; 502,5) − rayon 462,5, rapporté à (largeur boîte − largeur image)
  laboRing.style.backgroundPosition = `${(507.5 - 462.5) / (1024 - 925) * 100}% ${(502.5 - 462.5) / (1024 - 925) * 100}%`
  const lm = 'radial-gradient(circle closest-side, transparent 76%, #000 76.6%, #000 99.4%, transparent 100%)'
  laboRing.style.maskImage = laboRing.style.webkitMaskImage = lm

  /* ---------- 4) Panier WhatsApp ---------- */
  const cartEl = document.getElementById('cart'), scrim = document.getElementById('scrim')
  const itemsEl = document.getElementById('cartItems'), emptyEl = document.getElementById('cartEmpty')
  const totalEl = document.getElementById('cartTotal'), sendEl = document.getElementById('cartSend')
  const countEl = document.getElementById('cartCount'), zoneEl = document.getElementById('zone'), payEl = document.getElementById('payment')
  const toast = document.getElementById('toast')
  let cart = []
  try { cart = JSON.parse(localStorage.getItem('regis-cart') || '[]') } catch (e) { cart = [] }
  const wa = text => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`

  function addToCart(item, silent) {
    const found = cart.find(x => x.id === item.id)
    if (found) found.qty++; else cart.push({ ...item, qty: 1 })
    renderCart()
    countEl.classList.remove('bump'); void countEl.offsetWidth; countEl.classList.add('bump')
    if (!silent) showToast(`${item.name} ajouté au panier`)
  }
  let toastTimer
  function showToast(text) {
    toast.textContent = text; toast.classList.add('on')
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('on'), 2200)
  }
  function renderCart() {
    try { localStorage.setItem('regis-cart', JSON.stringify(cart)) } catch (e) {}
    itemsEl.innerHTML = ''
    cart.forEach(item => {
      const li = document.createElement('li')
      li.innerHTML = `<span class="dot" style="--c:${item.c}">${item.img ? `<img alt="" src="${item.img}"/>` : ''}</span>
        <div><b></b><span>${fcfa(item.price)}</span></div>
        <div class="qty"><button type="button" aria-label="Retirer un">−</button><output>${item.qty}</output><button type="button" aria-label="Ajouter un">+</button></div>`
      li.querySelector('b').textContent = item.name
      const [minus, more] = li.querySelectorAll('button')
      minus.addEventListener('click', () => { item.qty--; if (!item.qty) cart = cart.filter(x => x !== item); renderCart() })
      more.addEventListener('click', () => { item.qty++; renderCart() })
      itemsEl.append(li)
    })
    const count = cart.reduce((s, x) => s + x.qty, 0)
    const sub = cart.reduce((s, x) => s + x.qty * x.price, 0)
    const fee = count ? +zoneEl.value : 0
    totalEl.textContent = fcfa(sub + fee)
    emptyEl.hidden = !!count
    countEl.hidden = !count; countEl.textContent = count
    document.getElementById('cartBtn').setAttribute('aria-label', count ? `Panier, ${count} article${count > 1 ? 's' : ''}` : 'Panier')
    sendEl.setAttribute('aria-disabled', String(!count))
    const lines = cart.map(x => `• ${x.qty} × ${x.name} (${fcfa(x.qty * x.price)})`)
    const zone = zoneEl.options[zoneEl.selectedIndex].text
    sendEl.href = wa(`Bonjour Régis Glacier, je souhaite commander :\n${lines.join('\n')}\n\nLivraison : ${zone}\nPaiement : ${payEl.value}\nTotal : ${fcfa(sub + fee)}\n\nMon adresse : `)
  }
  zoneEl.addEventListener('change', renderCart); payEl.addEventListener('change', renderCart)

  let lastFocus = null
  function openCart() {
    lastFocus = document.activeElement
    closeMenu(false)
    cartEl.hidden = scrim.hidden = false
    window.lenis?.stop()
    requestAnimationFrame(() => { cartEl.classList.add('on'); scrim.classList.add('on') })
    document.getElementById('cartClose').focus({ preventScroll: true })
  }
  function closeCart() {
    if (cartEl.hidden) return
    cartEl.classList.remove('on'); scrim.classList.remove('on')
    if (!body.classList.contains('menu-open')) window.lenis?.start()
    setTimeout(() => { cartEl.hidden = scrim.hidden = true }, reduced ? 0 : 400)
    lastFocus?.focus({ preventScroll: true })
  }
  document.getElementById('cartBtn').addEventListener('click', openCart)
  document.getElementById('cartClose').addEventListener('click', closeCart)
  scrim.addEventListener('click', closeCart)
  buy.addEventListener('click', () => {
    const i = Math.round(lastP) % FLAVOURS.length, f = FLAVOURS[i]
    addToCart({ id: 'coupe-' + i, name: 'Coupe ' + f.short, price: COUPE_PRICE, c: f.bg, img: BOWLS[i] }, true)
    openCart()
  })
  renderCart()

  const quote = wa("Bonjour Régis Glacier, je voudrais un devis pour un bar à glace.\nType d'événement : \nDate : \nNombre d'invités : \nLieu : ")
  document.getElementById('quoteBtn').href = quote
  document.getElementById('footWa').href = wa('Bonjour Régis Glacier ! ')

  /* ---------- 5) Menu, défilement, pied de page ---------- */
  const menu = document.getElementById('menu'), menuBtn = document.getElementById('menuBtn')
  function openMenu() {
    menu.hidden = false
    requestAnimationFrame(() => body.classList.add('menu-open'))
    window.lenis?.stop()
    menuBtn.setAttribute('aria-expanded', 'true'); menuBtn.setAttribute('aria-label', 'Fermer le menu')
  }
  function closeMenu(focus = true) {
    if (!body.classList.contains('menu-open')) return
    body.classList.remove('menu-open')
    window.lenis?.start()
    menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', 'Ouvrir le menu')
    setTimeout(() => { if (!body.classList.contains('menu-open')) menu.hidden = true }, reduced ? 0 : 550)
    if (focus) menuBtn.focus({ preventScroll: true })
  }
  menuBtn.addEventListener('click', () => body.classList.contains('menu-open') ? closeMenu() : openMenu())
  window.addEventListener('keydown', e => { if (e.key === 'Escape') { closeCart(); closeMenu() } })

  const onScroll = () => body.classList.toggle('scrolled', window.scrollY > window.innerHeight * 0.85)
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll()

  const footTitle = document.getElementById('footTitle')
  function fitFooter() {
    const w = footTitle.clientWidth
    footTitle.style.fontSize = '100px'
    footTitle.style.fontSize = 100 * w / footTitle.firstChild.offsetWidth + 'px'
  }
  document.fonts.ready.then(fitFooter)

  /* ---------- 6) Animations au scroll ---------- */
  // Décors de « La maison » : recadrés dans la même planche d'accessoires que le hero
  function decos() {
    ;[['deco-cone', 'cone'], ['deco-rasp', 'rasp'], ['deco-blue', 'blue']].forEach(([cls, key]) => {
      const el = document.querySelector('.' + cls), [bx, by, bw, bh] = BOX[key]
      const w = el.offsetWidth || bw, s = w / bw
      el.style.backgroundImage = `url("${PROPS_URL}")`
      el.style.backgroundSize = `${1024 * s}px ${688 * s}px`
      el.style.backgroundPosition = `${-bx * s}px ${-by * s}px`
      el.style.height = bh * s + 'px'
    })
  }
  decos(); window.addEventListener('resize', decos)

  // Découpe des titres en lettres (le texte reste lisible par les lecteurs d'écran)
  function splitText(el) {
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim())
    let i = 0
    const parts = []
    el.childNodes.forEach(node => {
      if (node.nodeName === 'BR') { parts.push('<br>'); return }
      node.textContent.split(/(\s+)/).forEach(word => {
        if (!word) return
        if (/^\s+$/.test(word)) { parts.push(' '); return }
        parts.push('<span class="w" aria-hidden="true">' + [...word].map(ch => `<span class="l" style="--i:${i++}">${ch}</span>`).join('') + '</span>')
      })
    })
    el.innerHTML = parts.join('')
  }
  document.querySelectorAll('.split').forEach(splitText)

  // Le manifeste s'allume mot par mot en défilant
  const manifesto = document.getElementById('manifesto')
  manifesto.setAttribute('aria-label', manifesto.textContent)
  manifesto.innerHTML = manifesto.textContent.split(' ').map(w => `<span class="wd" aria-hidden="true">${w}</span>`).join(' ')
  const words = manifesto.querySelectorAll('.wd')

  // Éléments qui apparaissent en cascade
  const GROUPS = [
    ['.sec-head .kicker, .maison .kicker, .labo-copy .kicker, .delivery .kicker', ''],
    ['.lead, .note, .quote, .shop-card, .foot-top .btn, .events > .wrap > .btn', ''],
    ['.stats li', ''], ['.timeline li', 'rv-left'], ['.team-grid li', ''], ['.f-card', ''],
    ['.price-list li', 'rv-left'], ['.steps li', ''], ['.ev', ''], ['.zones tr', 'rv-left'],
    ['.foot-cols > div', ''], ['.labo-visual', 'rv-scale'], ['.chips li, .pay li', 'rv-scale'], ['.foot-title', ''],
  ]
  function initScroll() {
    if (reduced) {
      document.querySelectorAll('.split').forEach(e => e.classList.add('in'))
      words.forEach(w => w.classList.add('lit'))
      document.querySelectorAll('[data-count]').forEach(e => { e.textContent = e.dataset.count })
      return
    }
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return
      e.target.classList.add('in')
      e.target.querySelectorAll?.('[data-count]').forEach(countUp)
      io.unobserve(e.target)
    }), { rootMargin: '0px 0px -12% 0px', threshold: 0.12 })
    GROUPS.forEach(([sel, extra]) => {
      const seen = new Map()
      document.querySelectorAll(sel).forEach(el => {
        if (el.classList.contains('rv')) return
        const k = seen.get(el.parentElement) || 0; seen.set(el.parentElement, k + 1)
        el.classList.add('rv'); if (extra) el.classList.add(extra)
        el.style.setProperty('--d', Math.min(k, 8))
        io.observe(el)
      })
    })
    document.querySelectorAll('.split').forEach(el => io.observe(el))
    onScrollFx()
  }

  // Compteurs
  function countUp(el) {
    const end = +el.dataset.count, plain = 'plain' in el.dataset, from = plain ? end - 7 : 0
    const t0 = performance.now(), dur = 1400
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), v = Math.round(from + (end - from) * (1 - Math.pow(1 - k, 3)))
      el.textContent = v
      if (k < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }

  // Effets liés à la position de défilement (une seule boucle par image)
  const timeline = document.getElementById('timeline'), tlItems = timeline.querySelectorAll('li')
  const speeds = [...document.querySelectorAll('[data-speed]')]
  const laboVisual = document.querySelector('.labo-visual')
  const bandsEl = document.getElementById('bands'), bandMoves = bandsEl.querySelectorAll('.band-move')
  const parallax = [...document.querySelectorAll('.m-photo img')].map(i => [i, -.06])
    .concat([...document.querySelectorAll('.shop-pic img')].map(i => [i, -.1]), [...document.querySelectorAll('.ev-photo img')].map(i => [i, -.07]))
  const paysCards = [...document.querySelectorAll('.pays-card')]
  // À la boutique : l'élément de la liste suit la photo au centre de l'écran
  const shopItems = [...document.querySelectorAll('#shopList li')]
  const shopIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) shopItems.forEach(li => li.classList.toggle('on', li.dataset.i === e.target.dataset.i))
  }), { rootMargin: '-45% 0px -45% 0px' })
  document.querySelectorAll('.shop-pic').forEach(f => shopIO.observe(f))
  shopItems[0]?.classList.add('on')
  // Parfums du pays : ajouter un pot au panier
  document.querySelectorAll('.pc-add').forEach((b, i) => b.addEventListener('click', () => {
    addToCart({ id: 'pays-' + i, name: 'Pot ' + b.dataset.name, price: 2500, c: b.closest('.pays-card').style.getPropertyValue('--c') })
  }))
  let fxQueued = false
  function onScrollFx() {
    fxQueued = false
    const vh = window.innerHeight, y = window.scrollY
    // manifeste
    const mr = manifesto.getBoundingClientRect()
    const mp = Math.min(1, Math.max(0, (vh * 0.85 - mr.top) / (mr.height + vh * 0.45)))
    const lit = Math.round(mp * words.length)
    words.forEach((w, i) => w.classList.toggle('lit', i < lit))
    // frise
    const tr = timeline.getBoundingClientRect()
    const tp = Math.min(1, Math.max(0, (vh * 0.7 - tr.top) / tr.height))
    timeline.style.setProperty('--tp', tp)
    tlItems.forEach(li => li.classList.toggle('done', li.offsetTop / timeline.offsetHeight <= tp))
    // profondeur des décors
    speeds.forEach(el => {
      const r = el.parentElement.getBoundingClientRect()
      el.style.translate = `0 ${(r.top + r.height / 2 - vh / 2) * +el.dataset.speed}px`
    })
    // deux bandes qui se croisent : elles montent, s'écartent et glissent en sens contraire
    {
      const r = bandsEl.getBoundingClientRect()
      const pb = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)))
      bandsEl.style.transform = `translateY(${-pb * vh * .32}px)`
      bandsEl.style.setProperty('--ra', (-5 - 7 * pb) + 'deg'); bandsEl.style.setProperty('--rb', (4 + 7 * pb) + 'deg')
      bandMoves[0].style.transform = `translateX(${-pb * 22}vw)`; bandMoves[1].style.transform = `translateX(${pb * 22}vw)`
    }
    // photos (équipe, boutique, événements) : léger décalage dans leur cadre
    parallax.forEach(([img, k]) => {
      const r = img.parentElement.getBoundingClientRect()
      if (r.bottom > -100 && r.top < vh + 100) img.style.translate = `0 ${(r.top + r.height / 2 - vh / 2) * k}px`
    })
    // parfums du pays : la carte du dessous recule quand la suivante la recouvre
    paysCards.forEach((c, i) => {
      const n = paysCards[i + 1]; if (!n) return
      const d = n.getBoundingClientRect().top - c.getBoundingClientRect().top
      const k = 1 - Math.min(1, Math.max(0, d / c.offsetHeight))
      c.style.transform = `scale(${1 - .07 * k})`
      c.style.filter = k > 0 ? `brightness(${1 - .18 * k})` : ''
    })
    route()
    // bol du labo : il tourne avec le défilement
    const lr = laboVisual.getBoundingClientRect()
    laboVisual.style.rotate = `${(lr.top - vh / 2) * -0.08}deg`
  }
  window.addEventListener('scroll', () => { if (!fxQueued && !reduced && !body.classList.contains('loading')) { fxQueued = true; requestAnimationFrame(onScrollFx) } }, { passive: true })
  /* ---------- 7) Film au scroll : le hero épinglé raconte la boutique ---------- */
  // Version sans vidéo : la vraie coupe et les photos des locaux bougent au scroll.
  // Chaque plan a un emplacement vidéo (CLIPS) : quand ses images existent, le canvas les montre à la place.
  const CLIPS = [
    { nom: 'plongee', t0: 0, t1: 3, n: [0, 0] },   // n = [images ordinateur, images téléphone] ; 0 = pas encore de vidéo
    { nom: 'boutique', t0: 3, t1: 6, n: [0, 0] },
    { nom: 'labo', t0: 6, t1: 9, n: [0, 0] },
    { nom: 'comptoir', t0: 9, t1: 12, n: [0, 0] },
    { nom: 'salle', t0: 12, t1: 15, n: [0, 0] },
  ]
  const FILM_T = 15
  const SAYS = [[1, 2, 3, 3.6], [4.6, 5.4, 6.1, 6.7], [7.4, 8.2, 9.1, 9.7], [10.4, 11.2, 12, 12.5], [13.6, 14.4, 99, 99]]
  const SAY_COLOR = [null, '#FBF4EA', '#FBF4EA', '#FBF4EA', '#34284A']
  const $ = id => document.getElementById(id)
  const fBowl = $('fBowl'), fVeil = $('fVeil'), fCanvas = $('filmCanvas'), fChapters = $('fChapters'), fHint = $('fHint')
  const fVitrine = $('fVitrine'), fLabo = $('fLabo'), fComptoir = $('fComptoir'), fCream = $('fCream'), fSalle = $('fSalle'), fTerrasse = $('fTerrasse')
  const says = [...document.querySelectorAll('.f-say')], chapters = [...fChapters.children]
  fVitrine.firstChild.src = LOCAUX[1].src; fLabo.firstChild.src = LOCAUX[2].src; fComptoir.firstChild.src = LOCAUX[3].src
  fSalle.firstChild.src = LOCAUX[4].src; fTerrasse.firstChild.src = LOCAUX[5].src
  says.forEach((el, i) => { if (SAY_COLOR[i]) el.style.setProperty('--fc', SAY_COLOR[i]) })
  const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)))
  const io2 = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2
  const lerp = (a, b, k) => a + (b - a) * k
  const vis = (el, on) => { el.style.visibility = on ? 'visible' : 'hidden' }
  let F = null, filIdx = 0, filmST = null
  // Version haute définition de la coupe pour le gros plan (sans agrandir l'image)
  const BOWLS_HI = BOWLS.map(u => u.replace('&w=1400', '&w=2048')), hiOk = []
  function prendCoupe() {
    // la coupe de devant, exactement là où le carrousel l'a laissée
    const i = ((Math.round(lastP) % FLAVOURS.length) + FLAVOURS.length) % FLAVOURS.length
    const g = GEO[i], st = stage.getBoundingClientRect(), u = L.u
    filIdx = i
    fBowl.src = hiOk[i] ? BOWLS_HI[i] : BOWLS[i]
    const box = L.size * u
    fBowl.style.width = fBowl.style.height = box + 'px'
    $('fDesc').textContent = FLAVOURS[i].desc
    says[0].style.setProperty('--fc', FLAVOURS[i].ink)
    routeBowl.src = BOWLS[i]
    F = { cx: st.left + g.x * u, cy: st.top + g.y * u, sc: g.scale, rot: g.rot, box, big: L.big * u }
  }
  function film(t) {
    if (!L) return
    const W = innerWidth, H = innerHeight, port = body.classList.contains('portrait') || W <= 860
    fHint.style.opacity = t > .02 ? 0 : ''
    if (t <= 0.0005) {
      if (filmOn) { filmOn = false; F = null }
      stage.style.opacity = ''
      ;[fBowl, fVitrine, fLabo, fComptoir, fCream, fCanvas].forEach(e => vis(e, false))
      fVeil.style.opacity = 0; says.forEach(e => vis(e, false)); fChapters.classList.remove('on')
      return
    }
    if (!filmOn) { filmOn = true; prendCoupe() }
    stage.style.opacity = 1 - seg(t, 0, .9)
    // 1. Plongée : la coupe quitte le plateau et grandit sur le côté
    const k1 = io2(seg(t, 0, 2.4))
    const cx1 = port ? W * .5 : W * .71, cy1 = port ? H * .34 : H * .5
    const d1 = port ? Math.min(W * 1.02, H * .6) : Math.min(H * .98, W * .5)
    const cx = lerp(F.cx, cx1, k1), cy = lerp(F.cy, cy1, k1)
    let sc = lerp(F.sc, d1 / F.big, k1)
    const rot = F.rot + 40 * k1 + 18 * seg(t, 0, 6)
    // 2. On passe à travers la coupe : la boutique s'ouvre depuis son centre
    const k2 = io2(seg(t, 3.4, 5))
    sc *= 1 + .7 * k2
    fBowl.style.transform = `translate(${cx - F.box / 2}px, ${cy - F.box / 2}px) scale(${sc}) rotate(${rot}deg)`
    fBowl.style.opacity = 1 - k2
    vis(fBowl, k2 < 1)
    const kV = io2(seg(t, 3, 5))
    if (t > 3) {
      const r0 = d1 * .36, r1 = Math.hypot(Math.max(cx1, W - cx1), Math.max(cy1, H - cy1))
      fVitrine.style.clipPath = `circle(${lerp(r0, r1, kV)}px at ${cx1}px ${cy1}px)`
      fVitrine.firstChild.style.transform = `translateX(${-6 * io2(seg(t, 6, 8))}vw) scale(${1.2 - .15 * seg(t, 3, 6.5)})`
    }
    vis(fVitrine, t > 3 && t < 8.2)
    // 3. Le labo glisse depuis la droite (travelling)
    const kL = io2(seg(t, 6, 8))
    if (t > 6) {
      fLabo.style.clipPath = `inset(0 0 0 ${(1 - kL) * 100}%)`
      fLabo.firstChild.style.transform = `translateX(${(1 - kL) * 8}vw) scale(${1.08 - .08 * seg(t, 6, 9)})`
    }
    vis(fLabo, t > 6 && t < 11.2)
    // 4. Le comptoir s'ouvre dans une arche
    const kC = io2(seg(t, 9, 11)), side = port ? 18 : 34, R = (1 - kC) * W * (port ? .32 : .2)
    if (t > 9) {
      fComptoir.style.clipPath = `inset(${(1 - kC) * 58}% ${(1 - kC) * side}% 0 ${(1 - kC) * side}% round ${R}px ${R}px 0 0)`
      fComptoir.firstChild.style.transform = `scale(${1.1 - .1 * seg(t, 9, 12)})`
    }
    vis(fComptoir, t > 9 && t < 13.3)
    // 5. Retour au crème : la salle et la terrasse en deux tirages
    const kCr = io2(seg(t, 12, 13.2))
    if (t > 12) fCream.style.clipPath = `inset(${(1 - kCr) * 100}% 0 0 0)`
    vis(fCream, t > 12)
    const cards = port
      ? [[20, H * .07, (W - 52) / 2, H * .4], [32 + (W - 52) / 2, H * .13, (W - 52) / 2, H * .4]]
      : [[W * .44, H * .13, W * .24, H * .62], [W * .71, H * .24, W * .24, H * .62]]
    ;[[fSalle, 12.5], [fTerrasse, 12.9]].forEach(([el, a], j) => {
      const k = io2(seg(t, a, a + 1.5)), [x, y, w, h] = cards[j]
      Object.assign(el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px',
        transform: `translateY(${(1 - k) * H * .7}px) rotate(${(1 - k) * (j ? 6 : -6) + (j ? 1.5 : -1.5)}deg)` })
    })
    // voile de lecture sur les photos
    fVeil.style.opacity = seg(t, 4.2, 5) * (1 - seg(t, 12, 12.6))
    // textes
    says.forEach((el, i) => {
      const [a, b, c, d] = SAYS[i], kin = io2(seg(t, a, b)), kout = io2(seg(t, c, d)), o = kin * (1 - kout)
      el.style.opacity = o; vis(el, o > .01)
      el.style.transform = `translateY(calc(${port ? 0 : -50}% + ${(1 - kin) * 34 - kout * 34}px))`
    })
    const ch = t < 3 ? 0 : t < 6 ? 1 : t < 9 ? 2 : t < 12 ? 3 : 4
    chapters.forEach((c, i) => c.classList.toggle('on', i === ch))
    fChapters.classList.toggle('on', t > .3 && t < 14.9)
    drawClip(t, port)
  }

  // Emplacements vidéo : rien ne se charge tant qu'un clip a n = 0
  const fctx = fCanvas.getContext('2d'), clipFrames = {}
  function drawClip(t, port) {
    const c = CLIPS.find(c => t >= c.t0 && t < c.t1), n = c && c.n[port ? 1 : 0]
    if (!n) { vis(fCanvas, false); return }
    if (!clipFrames[c.nom]) {
      clipFrames[c.nom] = Array.from({ length: n }, (_, i) => { const im = new Image(); im.src = `frames/${c.nom}/${port ? 'mobile' : 'desktop'}/f_${String(i + 1).padStart(4, '0')}.webp`; return im })
    }
    const fr = clipFrames[c.nom], i = Math.min(n - 1, Math.round(seg(t, c.t0, c.t1) * (n - 1)))
    let img = fr[i]; for (let k = i; (!img || !img.naturalWidth) && k >= 0; k--) img = fr[k]
    if (!img || !img.naturalWidth) return
    const d = Math.min(devicePixelRatio || 1, 2), W = fCanvas.clientWidth, H = fCanvas.clientHeight
    if (fCanvas.width !== Math.round(W * d)) { fCanvas.width = Math.round(W * d); fCanvas.height = Math.round(H * d) }
    const s = Math.max(fCanvas.width / img.naturalWidth, fCanvas.height / img.naturalHeight)
    fctx.drawImage(img, (fCanvas.width - img.naturalWidth * s) / 2, (fCanvas.height - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s)
    vis(fCanvas, true); vis(fBowl, false)
  }

  function initFilm() {
    BOWLS_HI.forEach((u, i) => load(u).then(img => { hiOk[i] = !!img }))
    if (reduced || !window.gsap || !window.ScrollTrigger) { route(); return }
    gsap.registerPlugin(ScrollTrigger)
    if (window.Lenis) {
      const lenis = window.lenis = new Lenis({ lerp: .09 })
      lenis.on('scroll', ScrollTrigger.update)
      gsap.ticker.add(t => lenis.raf(t * 1000))
      gsap.ticker.lagSmoothing(0)
      ScrollTrigger.addEventListener('refresh', () => lenis.resize())
    }
    const state = { t: 0 }
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: {
      trigger: hero, start: 'top top', end: () => '+=' + (innerWidth / innerHeight < .9 ? 640 : 600) + '%',
      pin: true, scrub: .6, invalidateOnRefresh: true,
      onRefresh: () => { F = null; filmOn = false; film(state.t) } } })
    tl.to(state, { t: FILM_T, duration: FILM_T, onUpdate: () => film(state.t) }, 0)
    filmST = tl.scrollTrigger
    window.babiFilm = { st: filmST, t: () => state.t } // repère pour aller à un moment précis du film (vérifications)

    // Parfums : travelling horizontal devant les cinq coupes (grand écran seulement)
    const mm = gsap.matchMedia(), sec = document.getElementById('parfums')
    mm.add('(min-width: 1101px) and (min-height: 740px)', () => {
      sec.classList.add('travel')
      const dist = () => Math.max(0, grid.scrollWidth - (innerWidth - grid.getBoundingClientRect().left) + 80)
      const bowls = [...grid.querySelectorAll('.bowl img')]
      gsap.to(grid, { x: () => -dist(), ease: 'none', scrollTrigger: {
        trigger: '#pp', start: 'top top', end: () => '+=' + (dist() + innerHeight * .4), pin: true, scrub: .6, invalidateOnRefresh: true,
        onUpdate: self => bowls.forEach((b, i) => { b.style.transform = `rotate(${self.progress * 160 - i * 12}deg)` }) } })
      return () => { sec.classList.remove('travel'); gsap.set(grid, { clearProps: 'x' }) }
    })
    ScrollTrigger.refresh()
    window.addEventListener('resize', () => ScrollTrigger.refresh())
  }

  // Liens internes : passer par Lenis, et viser le bon moment du film pour « Nos locaux »
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return
    const id = a.getAttribute('href').slice(1), target = id && document.getElementById(id)
    if (!target) return
    e.preventDefault(); closeMenu(false)
    let y
    if (id === 'film-boutique' && filmST) y = filmST.start + (filmST.end - filmST.start) * (5.6 / FILM_T)
    else y = target.getBoundingClientRect().top + scrollY
    setTimeout(() => { if (window.lenis) { lenis.start(); lenis.scrollTo(y, { duration: 1.6 }) } else window.scrollTo({ top: y, behavior: 'smooth' }) }, 60)
  })

  /* ---------- 8) Trajet de livraison ---------- */
  const routeEl = document.getElementById('route'), routeSvg = routeEl.querySelector('svg')
  const routeBg = document.getElementById('routeBg'), routeFg = document.getElementById('routeFg')
  const routeBowl = document.getElementById('routeBowl'), stops = [...document.querySelectorAll('#stops li')]
  routeBowl.src = BOWLS[0]
  const PATHS = {
    large: { vb: [1000, 300], d: 'M60 150 C 160 40, 260 40, 330 120 S 470 250, 560 170 S 700 40, 790 110 S 900 250, 950 160' },
    etroit: { vb: [335, 760], d: 'M60 30 C 15 110, 15 170, 60 230 S 110 350, 60 420 S 12 560, 60 620 S 104 700, 60 735' },
  }
  let routeMode = '', routeLen = 0
  function routeSetup() {
    const mode = innerWidth <= 600 ? 'etroit' : 'large'
    if (mode === routeMode) return
    routeMode = mode
    const P = PATHS[mode]
    routeSvg.setAttribute('viewBox', `0 0 ${P.vb[0]} ${P.vb[1]}`)
    routeBg.setAttribute('d', P.d); routeFg.setAttribute('d', P.d)
    routeEl.style.aspectRatio = `${P.vb[0]} / ${P.vb[1]}`
    routeLen = routeFg.getTotalLength()
    routeFg.style.strokeDasharray = routeLen
    stops.forEach(li => {
      const pt = routeFg.getPointAtLength(+li.dataset.at * routeLen)
      li.style.left = pt.x / P.vb[0] * 100 + '%'; li.style.top = pt.y / P.vb[1] * 100 + '%'
      li.classList.toggle('side', mode === 'etroit')
      li.classList.toggle('up', mode === 'large' && pt.y < P.vb[1] * .5)
    })
  }
  function route() {
    routeSetup()
    const r = routeEl.getBoundingClientRect(), vh = innerHeight
    const p = reduced ? 1 : Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35)))
    routeFg.style.strokeDashoffset = routeLen * (1 - p)
    const P = PATHS[routeMode], pt = routeFg.getPointAtLength(p * routeLen)
    routeBowl.style.transform = `translate(${pt.x / P.vb[0] * r.width}px, ${pt.y / P.vb[1] * r.height}px) rotate(${p * 540}deg)`
    stops.forEach(li => li.classList.toggle('on', p >= +li.dataset.at - .005))
  }
  window.addEventListener('resize', () => { routeMode = ''; route() })
  route()
})()
