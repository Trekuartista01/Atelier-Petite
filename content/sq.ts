/**
 * All UI copy, Albanian (sq). Components import from here; no strings in JSX.
 * English/French accents are intentional and must stay as in the design.
 * Product/collection/banner texts are DATA and live in lib/data, not here.
 *
 * Anything marked TODO(client) is placeholder copy awaiting the client.
 */

export const sq = {
  site: {
    name: "Atelier Petite",
    tagline: "L’élégance en miniature",
    locale: "sq_AL",
  },

  /* ---------------------------------------------------------------- */
  /* Route metadata (title is combined with the "%s · Atelier Petite" template) */
  /* ---------------------------------------------------------------- */
  meta: {
    default: {
      title: "Atelier Petite — Veshje elegante për vajza 2–10 vjeç",
      description:
        "Veshje të zgjedhura me kujdes për vajza 2–10 vjeç. Tweed, kadife dhe tyl për momentet që mbahen mend. Dërgesa në gjithë Kosovën për 2–3 ditë pune.",
    },
    collections: {
      title: "Koleksionet",
      description: "Zbuloni koleksionet e Atelier Petite: Xmas collection për festat dhe Petite collection për çdo ditë.",
    },
    shop: {
      title: "Modelet",
      description: "Fustane, funde, bluza dhe komplete për vajza 2–10 vjeç. Filtroni sipas kategorisë, moshës dhe çmimit.",
    },
    search: { title: "Kërko", description: "Kërkoni në katalogun e Atelier Petite." },
    about: {
      title: "Rreth nesh",
      description: "Atelier Petite: veshje elegante për vajza, të krijuara me bindjen se stili, klasi dhe eleganca nuk njohin moshë.",
    },
    contact: {
      title: "Kontakt",
      description: "Na shkruani ose na vizitoni. Jemi këtu për çdo pyetje rreth porosive, madhësive dhe dhuratave.",
    },
    cart: { title: "Shporta", description: "Artikujt në shportën tuaj." },
    checkout: { title: "Pagesa", description: "Përfundoni porosinë tuaj në Atelier Petite." },
    checkoutSuccess: { title: "Faleminderit", description: "Porosia juaj u pranua." },
    checkoutFailed: { title: "Pagesa dështoi", description: "Pagesa nuk u krye. Provoni përsëri." },
    login: { title: "Hyr", description: "Hyni në llogarinë tuaj Atelier Petite." },
    register: { title: "Regjistrohu", description: "Krijoni një llogari në Atelier Petite." },
    forgotPassword: { title: "Harrova fjalëkalimin", description: "Rivendosni fjalëkalimin e llogarisë suaj." },
    resetPassword: { title: "Rivendos fjalëkalimin", description: "Zgjidhni një fjalëkalim të ri." },
    account: { title: "Llogaria ime", description: "Të dhënat e llogarisë suaj." },
    orders: { title: "Porositë e mia", description: "Historia e porosive tuaja." },
    orderDetail: { title: "Detajet e porosisë", description: "Statusi dhe detajet e porosisë suaj." },
    addresses: { title: "Adresat", description: "Adresat tuaja të ruajtura për dërgesë." },
    wishlist: { title: "Lista e dëshirave", description: "Artikujt që keni ruajtur për më vonë." },
    sizeGuide: { title: "Udhëzuesi i madhësive", description: "Tabela e madhësive për vajza 2–10 vjeç: gjatësia, gjoksi dhe beli." },
    shipping: { title: "Dërgesa", description: "Dërgesa në gjithë Kosovën për 2–3 ditë pune: kostoja, dërgesa falas dhe afatet." },
    exchanges: { title: "Ndërrimet", description: "Si të ndërroni një artikull brenda 48 orëve nga pranimi i porosisë." },
    faq: { title: "Pyetje të shpeshta", description: "Përgjigje për pyetjet më të shpeshta rreth porosive, dërgesës dhe madhësive." },
    privacy: { title: "Politika e privatësisë", description: "Si i mbledhim dhe i mbrojmë të dhënat tuaja personale." },
    terms: { title: "Kushtet e përdorimit", description: "Kushtet e përdorimit të faqes dhe të blerjes në Atelier Petite." },
    cookies: { title: "Politika e cookies", description: "Si përdorim cookies dhe si mund t’i menaxhoni ato." },
    notFound: { title: "Faqja nuk u gjet", description: "Faqja që kërkuat nuk ekziston." },
  },

  /* ---------------------------------------------------------------- */
  /* Global chrome */
  /* ---------------------------------------------------------------- */
  announcement: {
    delivery: "Dërgesa në gjithë Kosovën",
    freeShipping: (amount: string) => `Dërgesë falas për porositë mbi ${amount}`,
    payment: "Pagesë me kartelë ose para në dorë",
    paymentCod: "Pagesë me para në dorë",
  },

  nav: {
    home: "Ballina",
    collections: "Koleksionet",
    shop: "Modelet",
    about: "Rreth nesh",
    contact: "Kontakt",
  },

  header: {
    skipToContent: "Kalo te përmbajtja",
    homeLink: "Atelier Petite — Ballina",
    search: "Kërko",
    searchPlaceholder: "Çfarë po kërkoni?",
    searchSubmit: "Kërko",
    account: "Llogaria",
    wishlist: "Lista e dëshirave",
    cart: "Shporta",
    cartCount: (n: number) => (n === 1 ? "1 artikull në shportë" : `${n} artikuj në shportë`),
    mainNav: "Navigimi kryesor",
    menu: "Menuja",
    openMenu: "Hap menunë",
    closeMenu: "Mbyll menunë",
    close: "Mbyll",
  },

  footer: {
    about:
      "Veshje të kuruara për fëmijë, të krijuara me kujdes për detajet dhe për emocionin e dhuratës.",
    shopHeading: "Bli",
    helpHeading: "Ndihmë",
    brandHeading: "Atelier Petite",
    // TODO(client): the design footer lists "Djem" (boys) and "Dhurata"/"Paketimi ynë" pages that are not in scope. Confirm.
    shopLinks: {
      girls: "Modelet",
      newCollection: "Koleksioni i ri",
      everyday: "Për çdo ditë",
    },
    helpLinks: {
      shipping: "Dërgesa",
      exchanges: "Ndërrimet",
      sizeGuide: "Udhëzuesi i masave",
      faq: "Pyetje të shpeshta",
    },
    brandLinks: {
      about: "Rreth nesh",
      contact: "Kontakt",
    },
    legal: {
      terms: "Kushtet e përdorimit",
      privacy: "Privatësia",
      cookies: "Cookies",
    },
    copyright: (year: number) => `© ${year} Atelier Petite`,
    city: "Prishtinë",
    instagramLabel: "Atelier Petite në Instagram",
    paymentsLabel: "Mënyrat e pagesës që pranojmë",
  },

  /* Payment methods and statuses (checkout, success page, account, footer). */
  payment: {
    methods: {
      kartele: "Kartelë",
      apple_pay: "Apple Pay",
      para_ne_dore: "Para në dorë",
    },
    brands: { visa: "Visa", mastercard: "Mastercard" },
    status: {
      ne_pritje: "Në pritje të pagesës",
      e_paguar: "E paguar",
      deshtoi: "Pagesa dështoi",
      e_rimbursuar: "E rimbursuar",
    },
  },

  cookies: {
    title: "Cookies",
    body: "Përdorim cookies për ta bërë faqen të funksionojë dhe, me pëlqimin tuaj, për të kuptuar si përdoret dhe për të përmirësuar reklamat.",
    acceptAll: "Prano të gjitha",
    necessaryOnly: "Vetëm të domosdoshmet",
    settings: "Cilësimet",
    save: "Ruaj zgjedhjen",
    policyLink: "Politika e cookies",
    categories: {
      necessary: { label: "Të domosdoshme", description: "Nevojiten që faqja, shporta dhe pagesa të funksionojnë. Gjithmonë aktive." },
      analytics: { label: "Analitike", description: "Na ndihmojnë të kuptojmë si përdoret faqja, në mënyrë anonime." },
      marketing: { label: "Marketing", description: "Përdoren për reklama më të përshtatshme, p.sh. Meta Pixel." },
    },
    alwaysOn: "Gjithmonë aktive",
    manage: "Cilësimet e cookies",
  },

  scrollToTop: "Kthehu në krye",

  /* ---------------------------------------------------------------- */
  /* Shared UI */
  /* ---------------------------------------------------------------- */
  common: {
    seeAll: "Shiko të gjitha",
    discoverCollection: "Zbulo koleksionin",
    discover: "Zbulo",
    loading: "Duke u ngarkuar…",
    close: "Mbyll",
    back: "Kthehu",
    continue: "Vazhdo",
    save: "Ruaj",
    cancel: "Anulo",
    edit: "Ndrysho",
    delete: "Fshi",
    confirm: "Konfirmo",
    required: "E detyrueshme",
    optional: "opsionale",
    models: (n: number) => `${n} modele`,
    from: "nga",
  },

  /* ---------------------------------------------------------------- */
  /* Homepage (from design v3) */
  /* ---------------------------------------------------------------- */
  home: {
    banner: {
    },
    welcome: {
      eyebrow: "Mirë se vini",
      titleStart: "Veshje fëmijësh, të zgjedhura me kujdes për",
      titleAccent: "momentet që mbahen mend.",
      values: ["Elegancë", "Cilësi", "Përzgjedhje e kujdesshme", "Momente të veçanta"],
    },
    // The homepage feature keeps its own title; the collection itself is named "Xmas collection".
    featured: { name: "The Xmas", nameAccent: "Edit" },
    categories: {
      eyebrow: "Kategoritë",
      title: "Bli sipas kategorisë",
      seeAll: "Shiko të gjitha",
      cards: [
        { title: "Modelet", subtitle: "2–10 vjeç", href: "/modelet", image: "/images/cat-modelet-blush-tutu.jpg", alt: "Vajzë me kardigan rozë të thurur, fund tyli dhe çizme dimri" },
        { title: "Koleksioni i ri", subtitle: "Dimër 2026", href: "/koleksionet/the-winter-edit", image: "/images/cat-xmas-red-tweed.jpg", alt: "Vajzë me fustan tweed të kuq me fjongo kadifeje" },
        { title: "Për çdo ditë", subtitle: "Petite collection", href: "/koleksionet/petite-collection", image: "/images/everyday-pink-cardigan.jpg", alt: "Kardigan rozë i thurur me kopsa perlash, fjongo krem dhe etiketën Atelier Petite" },
      ],
    },
    details: {
      eyebrow: "Cilësia & mjeshtëria",
      title: "Bukuria qëndron te",
      titleAccent: "detajet",
      body: "Çdo pjesë zgjidhet një nga një — për ndjesinë e pëlhurës, për rehatinë dhe për mënyrën si është përfunduar.",
      // TODO(client): detail-gold-button.jpg and detail-green-tulle.jpg are low-res crops from the design mockup; replace with the original photos.
      items: [
        { title: "Tweed me fjongo kadifeje", body: "Tweed i butë i zbukuruar me fjongo kadifeje që i japin veshjes një prekje elegante.", image: "/images/detail-red-tweed.jpg", alt: "Tweed i kuq me fjongo kadifeje" },
        { title: "Triko me volan delikate", body: "Triko i butë me volane të holla dhe një lule të vogël, i këndshëm në lëkurë.", image: "/images/detail-ruffle-knit.jpg", alt: "Triko rozë me volan dhe lule të punuara me grep" },
        { title: "Kopsa të arta", body: "Kopsa të bukura mbi material, një detaj i vogël që i jep karakter veshjes.", image: "/images/detail-gold-button.jpg", alt: "Kopsë e artë mbi triko të kuqe" },
        { title: "Kadife dhe tyl me shkëlqim", body: "Kadife e gjelbër e thellë me tyl që shkëlqen lehtë, e përkryer për ditët e festave.", image: "/images/detail-green-tulle.jpg", alt: "Fustan kadifeje i gjelbër me fund tyli me shkëlqim" },
      ],
    },
  },

  /* Homepage closing CTA (after "Cilësia & mjeshtëria", right above the footer). */
  homeCta: {
    eyebrow: "Për vogëlushet që meritojnë të ndihen të veçanta.",
    title: "Zbuloni koleksionin",
    primary: "Bli tani",
    secondary: "Na kontaktoni",
  },

  /* ---------------------------------------------------------------- */
  /* Shop / product */
  /* ---------------------------------------------------------------- */
  product: {
    addToWishlist: "Shto në listën e dëshirave",
    removeFromWishlist: "Hiqe nga lista e dëshirave",
    addToWishlistNamed: (name: string) => `Shto ${name} në listën e dëshirave`,
    removeFromWishlistNamed: (name: string) => `Hiq ${name} nga lista e dëshirave`,
    soldOut: "Jashtë stokut",
    photoSoon: "Foto së shpejti",
    sale: "Ulje",
    priceWas: "Çmimi i mëparshëm",
    priceNow: "Çmimi aktual",
    selectSize: "Zgjidh madhësinë",
    size: "Madhësia",
    sizeGuide: "Udhëzuesi i madhësive",
    quantity: "Sasia",
    decrease: "Zvogëlo sasinë",
    increase: "Rrit sasinë",
    addToCart: "Shto në shportë",
    added: "U shtua në shportë",
    stock: {
      inStock: "Në stok",
      low: (n: number) => (n === 1 ? "Vetëm 1 e mbetur" : `Vetëm ${n} të mbetura`),
      out: "Jashtë stokut",
    },
    accordions: {
      description: "Përshkrimi",
      material: "Materiali",
      care: "Kujdesi",
      delivery: "Dërgesa & ndërrimet",
      deliveryBody: (fee: string, freeFrom: string | null) =>
        `Dërgojmë vetëm brenda Kosovës, për 2–3 ditë pune. Kostoja e dërgesës është ${fee}${freeFrom ? `, falas për porositë mbi ${freeFrom}` : ""}.`,
      exchangeBody:
        "Ofrojmë vetëm ndërrime, jo rimbursime (përveç kur ligji për mbrojtjen e konsumatorit e kërkon). Ndërrimi është i mundur brenda 48 orëve nga pranimi i porosisë, nëse artikulli është i papërdorur, i padëmtuar, me etiketat origjinale dhe në gjendjen në të cilën është dorëzuar.",
      exchangeLink: "Politika e ndërrimeve",
    },
    related: "Mund t’ju pëlqejë gjithashtu",
    breadcrumb: "Navigimi i faqes",
    sku: "Kodi",
    selectSizeHint: "Zgjidhni madhësinë për të parë disponueshmërinë.",
    sizeOption: (size: string, status: string) => `${size}, ${status}`,
    addedTo: (name: string, size: string) => `${name} (${size}) u shtua në shportë.`,
    viewCart: "Shiko shportën",
    shippingNote: "Dërgesa në gjithë Kosovën për 2–3 ditë pune",
    exchangeNote: "Ndërrim brenda 48 orëve nga pranimi",
    maxQuantity: (n: number) => `Maksimumi për këtë madhësi: ${n}`,
    gallery: {
      previous: "Fotoja e mëparshme",
      next: "Fotoja tjetër",
      showImage: (n: number) => `Shfaq foton ${n}`,
      imageAlt: (name: string, n: number, total: number) => (total > 1 ? `${name}, foto ${n} nga ${total}` : name),
      openZoom: (n: number) => `Zmadho foton ${n}`,
      zoomDialog: "Fotot e produktit",
      zoomIn: "Kliko për ta zmadhuar",
      zoomOut: "Kliko për ta zvogëluar",
      close: "Mbyll",
    },
  },

  shop: {
    title: "Modelet",
    intro: "Fustane, funde, bluza dhe komplete për vajza 2–10 vjeç.",
    all: "Të gjitha",
    results: (n: number) => (n === 1 ? "1 produkt" : `${n} produkte`),
    filters: "Filtrat",
    openFilters: "Filtro",
    clearFilters: "Pastro filtrat",
    applyFilters: "Shfaq rezultatet",
    filterLabels: {
      category: "Kategoria",
      size: "Mosha / madhësia",
      collection: "Koleksioni",
      price: "Çmimi",
    },
    priceRanges: {
      "0-25": "Deri në 25 €",
      "25-50": "25 € – 50 €",
      "50-75": "50 € – 75 €",
      "75-": "Mbi 75 €",
    },
    removeFilter: (label: string) => `Hiq filtrin: ${label}`,
    activeFilters: "Filtrat aktivë",
    filtersWithCount: (n: number) => (n ? `Filtro (${n})` : "Filtro"),
    showResults: (n: number) => (n === 1 ? "Shfaq 1 produkt" : `Shfaq ${n} produkte`),
    categoriesLabel: "Kategoritë",
    updating: "Duke përditësuar rezultatet…",
    sort: {
      label: "Rendit",
      newest: "Më të rejat",
      priceAsc: "Çmimi ↑",
      priceDesc: "Çmimi ↓",
      priceAscLabel: "Çmimi: nga më i ulëti",
      priceDescLabel: "Çmimi: nga më i larti",
    },
    empty: {
      title: "Asnjë produkt nuk përputhet",
      body: "Provoni të hiqni disa filtra ose shikoni të gjithë koleksionin.",
    },
    /** The catalogue has no published products yet. */
    comingSoon: {
      title: "Modelet po vijnë së shpejti",
      body: "Po përgatisim koleksionin. Na ndiqni në Instagram për të parët që i shihni.",
    },
  },

  collections: {
    title: "Koleksionet",
    intro: "Përzgjedhje sezonale, të kuruara me kujdes — secila me historinë e vet.",
    viewCollection: "Shiko koleksionin",
    productsIn: "Produktet në koleksion",
    eyebrow: "Atelier Petite",
    empty: "Produktet e këtij koleksioni po vijnë së shpejti.",
    /** No collections published yet. */
    noneYet: "Koleksionet e para po vijnë së shpejti.",
    otherCollections: "Koleksione të tjera",
  },

  sizeGuideTable: {
    title: "Udhëzuesi i madhësive",
    intro: "Masat janë orientuese. Nëse fëmija është mes dy madhësive, ju këshillojmë madhësinë më të madhe.",
    columns: { size: "Madhësia", height: "Gjatësia (cm)", chest: "Gjoksi (cm)", waist: "Beli (cm)" },
    howToMeasure: "Si të matni",
    measureTips: [
      { title: "Gjatësia", body: "Matni fëmijën zbathur, me shpinë drejt pas murit, nga taban deri në majë të kokës." },
      { title: "Gjoksi", body: "Matni rreth pjesës më të gjerë të gjoksit, nën krahë, me metër të lirshëm." },
      { title: "Beli", body: "Matni rreth pjesës më të ngushtë të belit, mbi kërthizë, pa e shtrënguar metrin." },
    ],
    viewFullGuide: "Hap udhëzuesin e plotë",
    tableCaption: "Masat sipas madhësisë",
    // TODO(client): placeholder values. Replace with the brand's real size chart (height, chest, waist).
    rows: [
      { size: "2 vjeç", height: "86–92", chest: "52", waist: "50" },
      { size: "3 vjeç", height: "92–98", chest: "54", waist: "51" },
      { size: "4 vjeç", height: "98–104", chest: "56", waist: "52" },
      { size: "5 vjeç", height: "104–110", chest: "58", waist: "53" },
      { size: "6 vjeç", height: "110–116", chest: "60", waist: "54" },
      { size: "7 vjeç", height: "116–122", chest: "62", waist: "55" },
      { size: "8 vjeç", height: "122–128", chest: "64", waist: "57" },
      { size: "9 vjeç", height: "128–134", chest: "67", waist: "59" },
      { size: "10 vjeç", height: "134–140", chest: "70", waist: "61" },
    ],
  },

  /* ---------------------------------------------------------------- */
  /* Cart & checkout (filled in steps 6 & 8) */
  /* ---------------------------------------------------------------- */
  cart: {
    title: "Shporta",
    drawerTitle: (n: number) => (n ? `Shporta (${n})` : "Shporta"),
    empty: "Shporta juaj është bosh.",
    emptyBody: "Zbuloni koleksionet tona dhe gjeni diçka të veçantë.",
    continueShopping: "Vazhdo blerjet",
    remove: "Hiqe",
    removeItem: (name: string, size: string) => `Hiq ${name} (${size}) nga shporta`,
    quantityFor: (name: string) => `Sasia për ${name}`,
    size: "Madhësia",
    each: "copa",
    subtotal: "Nëntotali",
    shipping: "Dërgesa",
    shippingCourier: "Dërgesa",
    free: "Falas",
    freeShippingLeft: { before: "Shtoni edhe", after: "dhe dërgesa është FALAS!", cta: "Shiko modelet" },
    freeShippingReached: "Dërgesa juaj është falas!",
    total: "Totali",
    totalNote: "Çmimet përfshijnë TVSH-në.",
    checkout: "Vazhdo te pagesa",
    viewCart: "Shiko shportën",
    maxReached: "Keni arritur sasinë maksimale në stok për këtë madhësi.",
    allInCart: "Të gjitha copat e kësaj madhësie janë tashmë në shportë.",
    items: (n: number) => (n === 1 ? "1 artikull" : `${n} artikuj`),
    summary: "Përmbledhja",
  },


  checkout: {
    title: "Pagesa",
    steps: {
      contact: "Kontakti",
      address: "Adresa e dërgesës",
      delivery: "Dërgesa",
      payment: "Mënyra e pagesës",
      review: "Përmbledhja",
    },
    stepLabel: (n: number, total: number) => `Hapi ${n} nga ${total}`,
    secure: "Pagesë e sigurt",
    backToCart: "Kthehu te shporta",
    emptyTitle: "Shporta juaj është bosh.",
    emptyBody: "Shtoni diçka në shportë për të vazhduar me pagesën.",
    contact: {
      intro: "Ku t’ju dërgojmë konfirmimin dhe njoftimet për dërgesën?",
      email: "Email-i",
      phone: "Numri i telefonit",
      phoneHint: "Korrieri ju telefonon para dorëzimit.",
    },
    address: {
      choose: "Zgjidhni adresën e dërgesës",
      addNew: "Shto adresë të re",
      useThis: "Dërgo këtu",
      saveAndUse: "Ruaj dhe vazhdo",
      savedNote: "Adresa e re ruhet edhe në llogarinë tuaj.",
      none: "Nuk keni ende adresa të ruajtura. Shtoni adresën ku dëshironi ta merrni porosinë.",
    },
    delivery: {
      intro: "Porosinë jua sjellim në çdo qytet të Kosovës.",
      courier: "Dërgesë në adresë",
      time: "2–3 ditë pune",
      kosovoOnly: "Për momentin dërgojmë vetëm brenda Kosovës.",
    },
    payment: {
      choose: "Zgjidhni si dëshironi të paguani",
      card: "Kartelë",
      cardBrands: "Visa / Mastercard, debit ose kredit",
      cardNote: "Të dhënat e kartelës i shkruani në faqen e sigurt të bankës. Ne nuk i shohim dhe nuk i ruajmë.",
      applePay: "Apple Pay",
      applePayNote: "Paguani shpejt me Apple Pay në pajisjen tuaj.",
      cod: "Para në dorë",
      codNote: "Paguani korrierit në para të gatshme kur ta pranoni porosinë.",
    },
    review: {
      intro: "Kontrolloni porosinë para se ta përfundoni.",
      contact: "Kontakti",
      shipTo: "Dërgesa në",
      method: "Dërgesa",
      payment: "Pagesa",
      items: "Artikujt",
      terms: "Pranoj kushtet e përdorimit dhe politikën e ndërrimeve",
      cardRedirect: "Pas klikimit do të ridrejtoheni te faqja e sigurt e bankës për të paguar me kartelë.",
      applePayRedirect: "Pas klikimit do të konfirmoni pagesën me Apple Pay.",
      codNote: "Shumën do ta paguani korrierit gjatë pranimit të porosisë.",
    },
    edit: "Ndrysho",
    continue: "Vazhdo",
    pay: "Paguaj",
    placeOrder: "Përfundo porosinë",
    processing: "Duke procesuar pagesën…",
    placing: "Duke dërguar porosinë…",
    orderErrors: {
      out_of_stock: "Një nga madhësitë në shportë sapo mbaroi. Kontrolloni shportën dhe provoni përsëri.",
      unavailable: "Një artikull në shportë nuk është më në shitje. Kontrolloni shportën dhe provoni përsëri.",
      payment_disabled: "Për momentin pranojmë vetëm pagesë me para në dorë. Zgjidhni “Para në dorë” dhe provoni përsëri.",
      invalid: "Shporta ka artikuj që nuk mund të porositen më. Kontrolloni shportën dhe provoni përsëri.",
      address: "Adresa e zgjedhur nuk u gjet. Zgjidhni ose shtoni një adresë tjetër.",
      too_many: "Shumë përpjekje radhazi. Prisni disa minuta dhe provoni përsëri.",
      generic: "Porosia nuk u dërgua. Provoni përsëri pas pak.",
      backToCart: "Shko te shporta",
    },
    summary: "Përmbledhja e porosisë",
    showSummary: "Shfaq përmbledhjen",
    hideSummary: "Fshih përmbledhjen",
    quantity: (n: number) => `Sasia: ${n}`,
    success: {
      eyebrow: "Porosia u krye",
      title: "Faleminderit",
      body: "Porosia juaj u pranua. Do t’ju dërgojmë një email konfirmimi së shpejti.",
      bodyWithEmail: (email: string) => `Porosia juaj u pranua. Konfirmimin do ta dërgojmë në ${email}.`,
      cod: "Do ta paguani gjatë pranimit të porosisë",
      codAmount: (total: string) => `Shuma për t’u paguar korrierit: ${total}, në para të gatshme.`,
      paymentMethod: "Mënyra e pagesës",
      orderNumber: "Numri i porosisë",
      details: "Detajet e porosisë",
      viewOrders: "Shiko porositë e mia",
      continueShopping: "Vazhdo blerjet",
    },
    failed: {
      eyebrow: "Pagesa",
      title: "Pagesa nuk u krye",
      body: "Diçka shkoi keq gjatë pagesës. Asnjë shumë nuk është tërhequr nga llogaria juaj. Artikujt janë ende në shportë.",
      retry: "Provo përsëri",
      switchToCod: "Paguaj me para në dorë",
      switchToCodNote: "Ose përfundoni porosinë me para në dorë dhe paguani korrierit kur ta pranoni.",
      backToCart: "Kthehu te shporta",
      help: "Nëse problemi vazhdon, na shkruani dhe ju ndihmojmë ta përfundoni porosinë.",
      contact: "Na kontaktoni",
    },
  },

  /* ---------------------------------------------------------------- */
  /* Account (filled in step 7) */
  /* ---------------------------------------------------------------- */
  auth: {
    /** On /hyr and /regjistrohu when the shopper came from checkout (?kthehu=/pagesa). */
    checkoutNotice: "Për të përfunduar porosinë ju duhet një llogari, kështu mund ta ndiqni porosinë dhe t’i ruani adresat. Shporta juaj ju pret.",
    login: {
      title: "Mirë se u kthyet",
      intro: "Hyni në llogarinë tuaj për të ndjekur porositë dhe për të paguar më shpejt.",
      submit: "Hyr",
      forgot: "Keni harruar fjalëkalimin?",
      noAccount: "Nuk keni llogari?",
      toRegister: "Regjistrohu",
      invalid: "Email-i ose fjalëkalimi nuk është i saktë.",
      unconfirmed: "Email-i juaj nuk është konfirmuar ende. Hapni lidhjen që ju dërguam (kontrolloni edhe dosjen Spam).",
      resend: "Dërgo përsëri email-in e konfirmimit",
      resent: "Email-i i konfirmimit u dërgua përsëri.",
      linkInvalid: "Lidhja nuk është më e vlefshme: është përdorur tashmë ose ka skaduar. Kërkoni një të re.",
    },
    register: {
      title: "Krijo llogari",
      intro: "Një llogari për të ndjekur porositë, për të ruajtur adresat dhe listën e dëshirave.",
      submit: "Krijo llogarinë",
      hasAccount: "Keni tashmë llogari?",
      toLogin: "Hyr",
      // TODO(client): link these to the final legal pages once the texts are ready.
      terms: "Pranoj kushtet e përdorimit dhe politikën e privatësisë",
      checkEmailTitle: "Kontrolloni email-in",
      checkEmail: (email: string) =>
        `Ju dërguam një lidhje konfirmimi te ${email}. Hapni atë për të aktivizuar llogarinë, pastaj hyni.`,
      existsTitle: "Ky email ka tashmë një llogari",
      exists: (email: string) =>
        `Me ${email} është krijuar tashmë një llogari, ndoshta me Google. Hyni me butonin „Vazhdo me Google” më sipër, ose vendosni një fjalëkalim për të hyrë edhe me email.`,
      existsForgot: "Vendos një fjalëkalim",
      existsLogin: "Hyr me email dhe fjalëkalim",
    },
    forgot: {
      title: "Harrova fjalëkalimin",
      intro: "Shkruani email-in e llogarisë dhe do t’ju dërgojmë një lidhje për ta rivendosur fjalëkalimin.",
      submit: "Dërgo lidhjen",
      sent: "Nëse ekziston një llogari me këtë email, do të merrni së shpejti një lidhje për rivendosjen e fjalëkalimit.",
      back: "Kthehu te hyrja",
    },
    reset: {
      title: "Rivendos fjalëkalimin",
      intro: "Zgjidhni një fjalëkalim të ri për llogarinë tuaj.",
      submit: "Ruaj fjalëkalimin",
      done: "Fjalëkalimi u ndryshua. Tani mund të hyni me fjalëkalimin e ri.",
      toLogin: "Hyr në llogari",
      expired: "Lidhja e rivendosjes nuk është më e vlefshme. Kërkoni një lidhje të re.",
      newLink: "Kërko një lidhje të re",
      weak: "Ky fjalëkalim është shumë i thjeshtë ose është gjetur në të dhëna të rrjedhura. Zgjidhni një tjetër.",
      same: "Fjalëkalimi i ri duhet të jetë i ndryshëm nga i vjetri.",
    },
    fields: {
      firstName: "Emri",
      lastName: "Mbiemri",
      email: "Email",
      phone: "Telefoni",
      password: "Fjalëkalimi",
      newPassword: "Fjalëkalimi i ri",
      confirmPassword: "Përsërit fjalëkalimin",
      passwordHint: "Të paktën 8 karaktere, me shkronja dhe numra.",
    },
    showPassword: "Shfaq fjalëkalimin",
    hidePassword: "Fshih fjalëkalimin",
    google: "Vazhdo me Google",
    googleRedirecting: "Duke ju dërguar te Google…",
    googleError: "Hyrja me Google nuk u krye. Provoni përsëri ose hyni me email.",
    or: "ose",
    genericError: "Diçka nuk shkoi. Provoni përsëri pas pak.",
    captchaRequired: "Konfirmoni që nuk jeni robot.",
    tooManyAttempts: "Shumë përpjekje radhazi. Prisni disa minuta dhe provoni përsëri.",
  },

  validation: {
    required: "Kjo fushë është e detyrueshme.",
    email: "Shkruani një adresë email-i të vlefshme.",
    passwordMin: "Fjalëkalimi duhet të ketë të paktën 8 karaktere.",
    passwordWeak: "Përdorni të paktën një shkronjë dhe një numër.",
    passwordMismatch: "Fjalëkalimet nuk përputhen.",
    phone: "Shkruani një numër telefoni të vlefshëm, p.sh. +383 44 123 456.",
    terms: "Duhet të pranoni kushtet për të vazhduar.",
    nameMin: "Shkruani të paktën 2 shkronja.",
    city: "Zgjidhni qytetin.",
    street: "Shkruani rrugën dhe numrin.",
    tooLong: "Teksti është shumë i gjatë.",
    subject: "Zgjidhni temën e mesazhit.",
    messageMin: "Shkruani të paktën 10 karaktere.",
    consent: "Duhet të pranoni përpunimin e të dhënave për t’ju përgjigjur.",
  },

  account: {
    title: "Llogaria ime",
    greeting: (name: string) => `Përshëndetje, ${name}`,
    nav: {
      label: "Llogaria",
      profile: "Profili",
      orders: "Porositë",
      addresses: "Adresat",
      wishlist: "Lista e dëshirave",
      logout: "Dil nga llogaria",
    },
    loading: "Duke kontrolluar llogarinë…",
    profile: {
      title: "Të dhënat personale",
      save: "Ruaj ndryshimet",
      saved: "Ndryshimet u ruajtën.",
      memberSince: (date: string) => `Me ne që nga ${date}`,
      dangerTitle: "Fshi llogarinë",
      dangerBody: "Llogaria juaj, adresat dhe lista e dëshirave do të fshihen përgjithmonë. Porositë e kryera ruhen sipas ligjit.",
      deleteConfirmTitle: "Ta fshijmë llogarinë?",
      deleteConfirmBody: "Ky veprim nuk kthehet mbrapsht. Do të dilni nga llogaria dhe të dhënat tuaja do të fshihen.",
      deleteConfirm: "Po, fshije llogarinë",
      /** Typed by the user before the account can be deleted (checked on the server too). */
      deleteWord: "FSHI",
      deleteWordLabel: (word: string) => `Për të konfirmuar, shkruani ${word}`,
      deleteFailed: "Llogaria nuk u fshi. Provoni përsëri pas pak.",
      emailChangeSent: (email: string) =>
        `Ju dërguam një lidhje konfirmimi në adresën e vjetër dhe te ${email}. Email-i ndryshon pasi të hapni lidhjet në të dyja.`,
    },
    orders: {
      title: "Porositë e mia",
      empty: "Nuk keni bërë ende asnjë porosi.",
      number: "Porosia",
      date: "Data",
      status: "Statusi",
      total: "Totali",
      items: (n: number) => (n === 1 ? "1 artikull" : `${n} artikuj`),
      view: "Shiko detajet",
      back: "Të gjitha porositë",
      placedOn: (date: string) => `Bërë më ${date}`,
      timeline: "Ecuria e porosisë",
      products: "Produktet",
      shippingTo: "Adresa e dërgesës",
      contact: "Kontakti",
      summary: "Përmbledhja",
      payment: "Pagesa",
      paymentMethod: "Mënyra",
      paymentStatus: "Statusi i pagesës",
      fulfilmentStatus: "Statusi i porosisë",
      quantity: (n: number) => `Sasia: ${n}`,
      help: "Keni pyetje për këtë porosi? Na kontaktoni.",
    },
    orderStatus: {
      e_re: "E re",
      ne_pergatitje: "Në përgatitje",
      e_derguar: "E dërguar",
      e_dorezuar: "E dorëzuar",
      e_anuluar: "E anuluar",
    },
    addresses: {
      title: "Adresat e ruajtura",
      empty: "Nuk keni ende adresa të ruajtura.",
      add: "Shto adresë",
      edit: "Ndrysho adresën",
      new: "Adresë e re",
      default: "Kryesore",
      setDefault: "Bëje kryesore",
      makeDefault: "Përdore si adresë kryesore",
      save: "Ruaj adresën",
      deleteTitle: "Ta fshijmë adresën?",
      deleteBody: (street: string) => `Adresa “${street}” do të fshihet nga llogaria juaj.`,
      deleteConfirm: "Po, fshije",
      fields: {
        fullName: "Emri dhe mbiemri",
        phone: "Telefoni",
        city: "Qyteti",
        cityPlaceholder: "Zgjidhni qytetin",
        street: "Rruga dhe numri",
        streetHint: "P.sh. Rr. Agim Ramadani, nr. 12, hyrja 2, kati 3",
        postalCode: "Kodi postar",
        notes: "Shënime për korrierin",
      },
    },
    devToggle: "Dev · auth",
    devLoggedIn: "I kyçur",
    devLoggedOut: "I çkyçur",
    devHint: "Vetëm për Milestone 1: ndërro gjendjen e llogarisë.",
  },


  /* ---------------------------------------------------------------- */
  /* Product reviews */
  /* ---------------------------------------------------------------- */
  reviews: {
    title: "Vlerësimet",
    eyebrow: "Nga prindërit",
    none: "Ende pa vlerësime. Bëhuni e para që ndan përshtypjet.",
    average: (avg: string, count: number) => `${avg} nga 5 · ${count === 1 ? "1 vlerësim" : `${count} vlerësime`}`,
    countLink: (count: number) => (count === 1 ? "1 vlerësim" : `${count} vlerësime`),
    starsLabel: (rating: string) => `${rating} nga 5 yje`,
    starsRow: (stars: number, count: number) => `${stars} yje: ${count}`,
    verified: "Blerje e verifikuar",
    reply: "Përgjigjja e Atelier Petite",
    write: "Shkruaj një vlerësim",
    form: {
      title: "Ndani përshtypjet tuaja",
      rating: "Vlerësimi juaj",
      ratingOption: (n: number) => (n === 1 ? "1 yll" : `${n} yje`),
      headline: "Titulli",
      body: "Vlerësimi",
      bodyHint: "Si ju duk materiali, madhësia dhe përfundimi?",
      submit: "Dërgo vlerësimin",
      thanks: "Faleminderit! Vlerësimi juaj do të shfaqet pasi ta shqyrtojmë.",
      loginPrompt: "Hyni në llogari për të shkruar një vlerësim.",
      login: "Hyr",
      ratingRequired: "Zgjidhni nga 1 deri në 5 yje.",
    },
  },

  wishlist: {
    title: "Lista e dëshirave",
    intro: "Pjesët që ju kanë rënë në sy, të ruajtura për më vonë.",
    empty: "Lista juaj e dëshirave është bosh.",
    emptyBody: "Prekni zemrën te çdo produkt për ta ruajtur këtu.",
    count: (n: number) => (n === 1 ? "1 artikull i ruajtur" : `${n} artikuj të ruajtur`),
    clear: "Pastro listën",
    remove: (name: string) => `Hiqe ${name} nga lista`,
    guestNote: "Lista ruhet vetëm në këtë shfletues. Hyni për ta ruajtur në llogarinë tuaj.",
    login: "Hyr",
    viewAll: "Shiko listën",
  },

  ageGroups: {
    "2-4v": "2–4 vjeç",
    "5-7v": "5–7 vjeç",
    "8-10v": "8–10 vjeç",
  },

  /* ---------------------------------------------------------------- */
  /* Search (/kerko) */
  /* ---------------------------------------------------------------- */
  search: {
    title: "Kërko",
    label: "Kërko në dyqan",
    placeholder: "Çfarë po kërkoni?",
    submit: "Kërko",
    resultsFor: (q: string) => `Rezultatet për “${q}”`,
    count: (n: number) => (n === 1 ? "1 produkt" : `${n} produkte`),
    prompt: "Shkruani emrin e një produkti, një pëlhure ose një kategorie.",
    suggestionsLabel: "Kërkime të shpeshta",
    suggestions: ["Fustan", "Tweed", "Bluzë", "Tyl", "Komplet"],
    empty: {
      title: (q: string) => `Asnjë rezultat për “${q}”`,
      body: "Kontrolloni drejtshkrimin ose provoni një fjalë më të përgjithshme.",
      shop: "Shiko të gjitha produktet",
      collections: "Shiko koleksionet",
    },
  },

  /* ---------------------------------------------------------------- */
  /* Rreth nesh */
  /* ---------------------------------------------------------------- */
  // Single source for /rreth-nesh (AboutPage).
  // Body text is the client's own (received 2026-11-24). Headings/eyebrows are ours.
  // Paste the client's final About text here; the components contain no copy of their own.
  about: {
    eyebrow: "Rreth nesh",
    title: "Eleganca",
    titleAccent: "nuk njeh moshë",
    intro:
      "Atelier Petite është një brend i dedikuar veshjeve elegante për vajza të moshës 2 deri në 10 vjeç, i krijuar me bindjen se stili, klasi dhe eleganca nuk njohin moshë.",
    heroImage: "/images/model-plaid-tutu.jpg",
    heroAlt: "Vajzë me xhaketë kareto dhe fund tyli bordo",
    story: {
      eyebrow: "Filozofia jonë",
      title: "Çdo detaj, i menduar me kujdes",
      paragraphs: [
        "Çdo krijim i Atelier Petite është një ndërthurje e kujdesshme e estetikës, cilësisë dhe vëmendjes ndaj detajeve. Nga përzgjedhja e materialeve, harmonizimi i ngjyrave e deri te elementet më delikate dekorative, çdo detaj është menduar për të krijuar veshje me karakter, hijeshi dhe identitet të veçantë.",
        "Atelier Petite nuk synon thjesht të veshë, por të lërë përshtypje. Koleksionet tona dallohen për elegancën e rafinuar, stilin chic dhe dizajnet unike, që bien në sy pa pasur nevojë për teprim. Janë veshje që tërheqin vëmendjen natyrshëm, përmes finesës, harmonisë dhe klasit që përcjellin.",
      ],
      image: "/images/model-red-tweed.jpg",
      alt: "Vajzë me fustan tweed të kuq me fjongo kadifeje",
    },
    belief: {
      eyebrow: "Ne besojmë",
      body: "Ne besojmë se një veshje e bukur është më shumë sesa një zgjedhje estetike. Ajo është shprehje e shijes, kujdesit dhe personalitetit. Prandaj, çdo pjesë e koleksionit tonë synon të jetë po aq e veçantë sa vajza që e vesh.",
    },
    identity: {
      eyebrow: "Më shumë se veshje",
      body: "Atelier Petite është më shumë se një brend veshjesh për vajza. Është një identitet i ndërtuar mbi elegancën, finesën dhe bukurinë e detajeve — për vogëlushet që meritojnë të ndihen të veçanta.",
      image: "/images/detail-red-plaid.jpg",
      alt: "Detaj i xhaketës kareto me pompon kadifeje mbi fund tyli",
    },
    accent: "Fait avec amour",
    cta: {
      title: "Zbuloni koleksionin",
      body: "Për vogëlushet që meritojnë të ndihen të veçanta.",
      shop: "Bli tani",
      contact: "Na kontaktoni",
    },
  },

  /* ---------------------------------------------------------------- */
  /* Kontakt */
  /* ---------------------------------------------------------------- */
  contact: {
    eyebrow: "Kontakt",
    title: "Jemi këtu",
    titleAccent: "për ju",
    intro: "Për pyetje rreth porosive, madhësive ose dhuratave, na shkruani. Ju përgjigjemi brenda një dite pune.",
    details: {
      heading: "Na gjeni",
      email: "Email",
      phone: "Telefoni",
      address: "Adresa",
      hours: "Orari",
      // TODO(client): real opening / support hours.
      hoursValue: ["E hënë – e premte: 09:00 – 18:00", "E shtunë: 10:00 – 15:00"],
      instagram: "Instagram",
    },
    form: {
      heading: "Dërgoni një mesazh",
      name: "Emri dhe mbiemri",
      email: "Email",
      phone: "Telefoni",
      subject: "Tema",
      subjectPlaceholder: "Zgjidhni temën",
      subjects: ["Pyetje për një porosi", "Madhësitë dhe produktet", "Ndërrime", "Dhurata dhe paketim", "Tjetër"],
      orderNumber: "Numri i porosisë",
      orderNumberHint: "Nëse mesazhi lidhet me një porosi, p.sh. AP-10234.",
      message: "Mesazhi",
      consent: "Pranoj që të dhënat e mia të përdoren vetëm për t’iu përgjigjur këtij mesazhi.",
      submit: "Dërgo mesazhin",
      success: {
        title: "Faleminderit për mesazhin",
        body: "E morëm mesazhin tuaj dhe do t’ju përgjigjemi brenda një dite pune.",
        again: "Dërgo një mesazh tjetër",
      },
    },
    map: {
      heading: "Harta",
      iframeTitle: "Harta: Atelier Petite në Prishtinë",
      notice: "Harta ngarkohet nga Google Maps, që mund të vendosë cookies në pajisjen tuaj.",
      load: "Shfaq hartën",
      open: "Hap në Google Maps",
    },
  },

  /* ---------------------------------------------------------------- */
  /* Help & legal (shared text-page layout) */
  /* ---------------------------------------------------------------- */
  info: {
    navLabel: "Ndihmë dhe informacion",
    helpHeading: "Ndihmë",
    legalHeading: "Ligjore",
    lastUpdated: (date: string) => `Përditësuar më ${date}`,
    stillQuestions: {
      title: "Keni ende pyetje?",
      body: "Na shkruani dhe ju përgjigjemi brenda një dite pune.",
      cta: "Na kontaktoni",
    },
    links: {
      sizeGuide: "Udhëzuesi i madhësive",
      shipping: "Dërgesa",
      exchanges: "Ndërrimet",
      faq: "Pyetje të shpeshta",
      privacy: "Politika e privatësisë",
      terms: "Kushtet e përdorimit",
      cookies: "Politika e cookies",
    },

    sizeGuide: {
      eyebrow: "Ndihmë",
      title: "Udhëzuesi i madhësive",
      intro: "Masat janë orientuese. Nëse fëmija është mes dy madhësive, ju këshillojmë madhësinë më të madhe.",
      tableHeading: "Tabela e madhësive",
      help: "Nuk jeni të sigurt? Na shkruani moshën, gjatësinë dhe masat e vajzës dhe ju këshillojmë me kënaqësi.",
    },

    // TODO(client): confirm the dispatch cut-off time.
    shipping: {
      eyebrow: "Ndihmë",
      title: "Dërgesa",
      intro: "Dërgojmë në gjithë Kosovën. Çdo porosi përgatitet me kujdes në Prishtinë dhe arrin te ju për 2–3 ditë pune.",
      tableHeading: "Kostoja dhe afati",
      tableCaption: "Kostoja dhe afati i dërgesës",
      columns: { courier: "Dërgesa", area: "Zona", fee: "Kostoja", time: "Afati" },
      area: "Gjithë Kosova",
      feeNote: (freeFrom: string | null) =>
        freeFrom ? `Dërgesa është falas për porositë mbi ${freeFrom}.` : "Kostoja e dërgesës vlen për çdo porosi, pavarësisht shumës.",
      sections: [
        {
          heading: "Kur niset porosia",
          body: [
            "Porositë e konfirmuara deri në orën 14:00 të një dite pune nisen të njëjtën ditë. Porositë pas kësaj ore, ose gjatë fundjavës, nisen ditën e ardhshme të punës.",
          ],
        },
        {
          heading: "Pagesa në dorëzim",
          body: [
            "Nëse zgjidhni pagesën me para në dorë, shumën e plotë (artikujt dhe dërgesa) ia paguani korrierit në para të gatshme kur ta pranoni porosinë.",
          ],
        },
        {
          heading: "Ndjekja e porosisë",
          body: [
            "Kur porosia niset, ju dërgojmë një email me numrin e dërgesës. Statusin e porosisë mund ta shihni edhe te llogaria juaj, në faqen “Porositë e mia”.",
            "Korrieri ju telefonon para dorëzimit. Ju lutemi sigurohuni që numri i telefonit në porosi është i saktë.",
          ],
        },
        {
          heading: "Paketimi",
          body: ["Çdo porosi mbështillet në letër të butë dhe vendoset në kutinë tonë. Nëse porosia është dhuratë, mund ta shënoni te shënimet për korrierin dhe nuk vendosim faturë brenda pakos."],
        },
        {
          heading: "Jashtë Kosovës",
          body: ["Për momentin dërgojmë vetëm brenda Kosovës. Nëse jeni jashtë vendit, na shkruani dhe shohim së bashku një zgjidhje."],
        },
      ],
    },

    // Policy confirmed by the client. TODO(client): who pays the courier for an exchange, and how the item is sent back.
    exchanges: {
      eyebrow: "Ndihmë",
      title: "Ndërrimet",
      intro: "Nëse madhësia nuk përshtatet, artikullin mund ta ndërroni brenda 48 orëve nga pranimi i porosisë.",
      sections: [
        {
          heading: "Vetëm ndërrime",
          body: [
            "Në Atelier Petite ofrojmë vetëm ndërrime, jo rimbursime, përveç rasteve kur një rimbursim kërkohet nga ligji për mbrojtjen e konsumatorit.",
          ],
        },
        {
          heading: "Kushtet",
          body: ["Ndërrimi është i mundur brenda 48 orëve nga pranimi i porosisë, nëse artikulli është:"],
          list: [
            "i papërdorur,",
            "i padëmtuar,",
            "me etiketat origjinale,",
            "në gjendjen në të cilën është dorëzuar.",
          ],
        },
        {
          heading: "Si të kërkoni një ndërrim",
          body: ["Ndërrimi është i thjeshtë:"],
          list: [
            "Brenda 48 orëve nga pranimi, na shkruani përmes faqes së kontaktit ose me email, me numrin e porosisë dhe artikullin që dëshironi të ndërroni.",
            "Ju konfirmojmë ndërrimin dhe ju tregojmë si ta dërgoni artikullin.",
            "Pasi e marrim dhe e kontrollojmë artikullin, ju dërgojmë madhësinë ose artikullin e ri.",
          ],
        },
        {
          heading: "Të drejtat tuaja ligjore",
          body: [
            "Kjo politikë nuk i kufizon të drejtat tuaja ligjore si konsumator, përfshirë të drejtën e tërheqjes nga blerja dhe të drejtat për produktet me defekt.",
          ],
        },
      ],
    },

    // TODO(client): review and complete the FAQ answers.
    faq: {
      eyebrow: "Ndihmë",
      title: "Pyetje të shpeshta",
      intro: "Përgjigjet për pyetjet që na bëni më shpesh. Nëse nuk e gjeni atë që kërkoni, na shkruani.",
      // `link` points to a help page (key of info.links); the FAQ page renders it under the answer.
      groups: [
        {
          title: "Porositë dhe pagesa",
          items: [
            { q: "A më duhet llogari për të blerë?", a: "Mund të shfletoni dhe ta mbushni shportën pa llogari. Për të përfunduar porosinë ju duhet një llogari, kështu mund ta ndiqni porosinë dhe t’i ruani adresat për herën tjetër." },
            // Launch: cash on delivery only. When card payments go live, restore the card answers
            // (Visa / Mastercard on the bank's secure page; we never see or store card details).
            { q: "Si mund të paguaj?", a: "Për momentin pagesa bëhet me para në dorë, kur ta pranoni porosinë nga korrieri. Pagesa me kartelë vjen së shpejti. Nuk ofrojmë pagesë me këste." },
            { q: "Si funksionon pagesa me para në dorë?", a: "Zgjidhni “Para në dorë” në hapin e pagesës. Shumën e plotë, përfshirë dërgesën, ia paguani korrierit në para të gatshme kur ta pranoni porosinë." },
            { q: "A mund ta ndryshoj ose anuloj porosinë?", a: "Po, nëse porosia nuk është nisur ende. Na shkruani sa më shpejt me numrin e porosisë dhe ju ndihmojmë." },
          ],
        },
        {
          title: "Dërgesa",
          items: [
            { q: "Sa zgjat dërgesa?", a: "Porosia arrin për 2–3 ditë pune, në çdo qytet të Kosovës. Korrieri ju telefonon para dorëzimit.", link: "shipping" },
            { q: "Sa kushton dërgesa?", a: "Dërgesa është falas për porositë mbi 50 €. Për porositë më të vogla kostoja e dërgesës shfaqet në shportë dhe në hapin e pagesës.", link: "shipping" },
            { q: "A dërgoni jashtë Kosovës?", a: "Për momentin dërgojmë vetëm brenda Kosovës." },
          ],
        },
        {
          title: "Madhësitë dhe produktet",
          items: [
            { q: "Për çfarë moshe janë veshjet?", a: "Atelier Petite krijon veshje për vajza nga 2 deri në 10 vjeç. Jo çdo model vjen në të gjitha madhësitë; madhësitë e disponueshme shfaqen te faqja e produktit." },
            { q: "Si ta zgjedh madhësinë e duhur?", a: "Shikoni udhëzuesin e madhësive, ku masat janë sipas moshës, gjatësisë, gjoksit dhe belit. Nëse vajza është mes dy madhësive, zgjidhni më të madhen.", link: "sizeGuide" },
            { q: "Çfarë janë kompletet?", a: "Kompletet janë kombinime të zgjedhura nga ne të një fundi dhe një bluze, që shiten si një produkt i vetëm, me madhësitë dhe stokun e vet." },
            { q: "Si t’i kujdesem veshjeve?", a: "Materiali dhe udhëzimet e kujdesit gjenden te faqja e çdo produkti dhe në etiketën e veshjes. Për tweed-in dhe kadifen ju këshillojmë pastrim kimik ose larje me dorë në ujë të ftohtë." },
            { q: "A do të ketë sërish në stok një madhësi që ka mbaruar?", a: "Disa modele i rimbushim, të tjerat janë në sasi të kufizuar. Na shkruani dhe ju njoftojmë nëse madhësia kthehet." },
          ],
        },
        {
          title: "Ndërrimet dhe dhuratat",
          items: [
            { q: "A mund ta ndërroj një artikull?", a: "Po, brenda 48 orëve nga pranimi i porosisë, nëse artikulli është i papërdorur, i padëmtuar, me etiketat origjinale dhe në gjendjen në të cilën është dorëzuar.", link: "exchanges" },
            { q: "A mund ta kthej një artikull dhe të marr paratë?", a: "Ofrojmë vetëm ndërrime, jo rimbursime, përveç kur rimbursimi kërkohet nga ligji për mbrojtjen e konsumatorit. Kjo nuk i kufizon të drejtat tuaja ligjore, si e drejta e tërheqjes ose të drejtat për produktet me defekt.", link: "exchanges" },
            { q: "A mund ta dërgoj porosinë si dhuratë?", a: "Po. Shkruani te shënimet për korrierin se është dhuratë dhe nuk vendosim faturë brenda pakos. Çdo porosi vjen e mbështjellë me kujdes." },
          ],
        },
      ],
    },

    // TODO(client): legal texts must be reviewed by the client / a lawyer before launch.
    privacy: {
      eyebrow: "Ligjore",
      title: "Politika e privatësisë",
      intro: "Privatësia juaj është e rëndësishme për ne. Këtu shpjegojmë cilat të dhëna mbledhim, pse i mbledhim dhe si i mbrojmë.",
      updated: "2026-11-24",
      sections: [
        { heading: "Kush jemi", body: ["Kjo faqe drejtohet nga Atelier Petite, me seli në Prishtinë, Kosovë. Për çdo pyetje rreth të dhënave tuaja, na shkruani në adresën e email-it që gjendet në faqen e kontaktit."] },
        {
          heading: "Të dhënat që mbledhim",
          body: ["Mbledhim vetëm të dhënat që nevojiten për t’ju shërbyer:"],
          list: [
            "të dhënat e llogarisë: emri, mbiemri, email-i dhe telefoni,",
            "adresat e dërgesës që ruani,",
            "historinë e porosive,",
            "mesazhet që na dërgoni përmes formularit të kontaktit,",
            "të dhëna teknike dhe të përdorimit, vetëm nëse i pranoni cookies analitike.",
          ],
        },
        { heading: "Pse i përdorim", body: ["I përdorim të dhënat për të përpunuar dhe dërguar porositë, për t’ju njoftuar për statusin e tyre, dhe për t’iu përgjigjur pyetjeve."] },
        { heading: "Me kë i ndajmë", body: ["Të dhënat i ndajmë vetëm me partnerët që na ndihmojnë t’ju shërbejmë: shërbimin e pagesave, kompaninë e dërgesës dhe ofruesin e hostimit. Nuk i shesim kurrë të dhënat tuaja."] },
        { heading: "Sa kohë i ruajmë", body: ["Të dhënat e llogarisë i ruajmë sa kohë që llogaria është aktive. Të dhënat e porosive i ruajmë sa kërkon ligji për dokumentet financiare."] },
        { heading: "Të drejtat tuaja", body: ["Keni të drejtë të kërkoni qasje, korrigjim ose fshirje të të dhënave tuaja, si dhe të tërhiqni në çdo kohë pëlqimin që keni dhënë. Llogarinë mund ta fshini vetë nga faqja e profilit."] },
      ],
    },

    terms: {
      eyebrow: "Ligjore",
      title: "Kushtet e përdorimit",
      intro: "Duke përdorur këtë faqe dhe duke bërë një porosi, pranoni kushtet e mëposhtme.",
      updated: "2026-11-24",
      sections: [
        { heading: "Të përgjithshme", body: ["Faqja atelierpetite.shop drejtohet nga Atelier Petite, Prishtinë, Kosovë. Blerjet në këtë faqe janë të disponueshme vetëm për dërgesë brenda Kosovës."] },
        { heading: "Llogaria", body: ["Për të përfunduar një porosi ju duhet një llogari. Jeni përgjegjës për saktësinë e të dhënave dhe për ruajtjen e fjalëkalimit tuaj."] },
        { heading: "Produktet dhe çmimet", body: ["Përpiqemi që fotot dhe përshkrimet të jenë sa më të sakta. Ngjyrat mund të duken pak ndryshe në ekrane të ndryshme. Të gjitha çmimet janë në euro dhe përfshijnë TVSH-në."] },
        { heading: "Porosia dhe pagesa", body: ["Për momentin pagesa bëhet me para në dorë gjatë pranimit të porosisë. Porosia konsiderohet e pranuar pasi t’ju kemi dërguar email-in e konfirmimit. Nëse një artikull nuk është më në stok, ju njoftojmë para dërgesës."] },
        { heading: "Dërgesa dhe ndërrimet", body: ["Kushtet e dërgesës dhe të ndërrimeve përshkruhen në faqet “Dërgesa” dhe “Ndërrimet”, të cilat janë pjesë e këtyre kushteve."] },
        { heading: "Pronësia intelektuale", body: ["Fotot, tekstet, logoja dhe dizajni i faqes janë pronë e Atelier Petite dhe nuk mund të përdoren pa lejen tonë me shkrim."] },
        { heading: "Ndryshimet", body: ["Mund t’i përditësojmë këto kushte herë pas here. Versioni në fuqi është gjithmonë ai i publikuar në këtë faqe."] },
      ],
    },

    cookies: {
      eyebrow: "Ligjore",
      title: "Politika e cookies",
      intro: "Cookies janë skedarë të vegjël që ruhen në pajisjen tuaj. Këtu shpjegojmë cilat përdorim dhe si mund t’i menaxhoni.",
      updated: "2026-11-24",
      sections: [
        { heading: "Cookies të domosdoshme", body: ["Nevojiten që faqja të funksionojë: për shportën, listën e dëshirave, hyrjen në llogari dhe për të mbajtur mend zgjedhjen tuaj për cookies. Këto nuk mund të çaktivizohen."] },
        { heading: "Cookies analitike", body: ["Na ndihmojnë të kuptojmë, në mënyrë anonime, si përdoret faqja, që ta përmirësojmë. Aktivizohen vetëm me pëlqimin tuaj."] },
        { heading: "Cookies marketingu", body: ["Përdoren nga partnerë si Meta (Facebook dhe Instagram) për t’ju shfaqur reklama më të përshtatshme. Aktivizohen vetëm me pëlqimin tuaj."] },
        { heading: "Përmbajtje nga palë të treta", body: ["Harta në faqen e kontaktit ngarkohet nga Google Maps vetëm kur e hapni, ose nëse keni pranuar cookies marketingu."] },
      ],
      manageTitle: "Menaxhoni zgjedhjen tuaj",
      manageBody: "Mund ta ndryshoni zgjedhjen tuaj në çdo kohë.",
    },
  },

  /* ---------------------------------------------------------------- */
  /* Errors */
  /* ---------------------------------------------------------------- */
  /* ---------------------------------------------------------------- */
  /* Admin CMS (/admin) */
  /* ---------------------------------------------------------------- */
  admin: {
    meta: { title: "Paneli i administrimit", description: "Menaxhimi i dyqanit Atelier Petite." },
    brand: "Administrimi",
    nav: {
      label: "Navigimi i administrimit",
      dashboard: "Paneli",
      orders: "Porositë",
      shipping: "Dërgesat",
      products: "Produktet",
      stock: "Stoku",
      reviews: "Vlerësimet",
      settings: "Cilësimet",
      viewShop: "Shiko dyqanin",
      openMenu: "Hap menunë e administrimit",
      closeMenu: "Mbyll menunë",
    },
    access: {
      checking: "Duke kontrolluar qasjen…",
      title: "Qasje vetëm për administratorët",
      body: "Hyni me llogarinë e administratorit për të menaxhuar dyqanin.",
      login: "Hyr",
    },
    mfa: {
      metaTitle: "Verifikimi me dy hapa",
      enrollTitle: "Aktivizoni verifikimin me dy hapa",
      enrollIntro:
        "Për siguri, paneli kërkon një kod nga telefoni. Skanoni kodin QR me një aplikacion autentifikimi (Google Authenticator, Microsoft Authenticator, 1Password…), pastaj shkruani kodin me 6 shifra.",
      qrAlt: "Kodi QR për aplikacionin e autentifikimit",
      secretLabel: "Nuk mund ta skanoni? Shkruani këtë çelës në aplikacion:",
      verifyTitle: "Verifikimi me dy hapa",
      verifyIntro: "Shkruani kodin me 6 shifra nga aplikacioni juaj i autentifikimit.",
      codeLabel: "Kodi me 6 shifra",
      submit: "Verifiko",
      invalid: "Kodi nuk është i saktë ose ka skaduar. Provoni përsëri.",
      loadError: "Verifikimi nuk u ngarkua. Rifreskoni faqen dhe provoni përsëri.",
      loading: "Duke u ngarkuar…",
      signOut: "Dil",
    },
    demoBanner: "Demo (Milestone 1): ndryshimet ruhen vetëm në këtë shfletues. Në Milestone 2 lidhen me Supabase.",
    resetDemo: "Rikthe të dhënat demo",
    resetDemoConfirm: "Të rikthehen të dhënat demo? Ndryshimet tuaja në këtë shfletues do të humbin.",
    common: {
      save: "Ruaj",
      saved: "U ruajt.",
      cancel: "Anulo",
      delete: "Fshi",
      edit: "Ndrysho",
      search: "Kërko",
      all: "Të gjitha",
      none: "Asgjë për të shfaqur.",
      back: "Kthehu",
      print: "Printo",
      view: "Shiko",
      yes: "Po",
      notFound: "Nuk u gjet.",
    },
    notifications: {
      title: "Njoftimet",
      bell: (n: number) => (n ? `Njoftimet (${n} të palexuara)` : "Njoftimet"),
      markAll: "Shëno të gjitha si të lexuara",
      empty: "Nuk ka njoftime të reja.",
      unread: "E palexuar",
    },
    dashboard: {
      title: "Paneli",
      greeting: (name: string) => `Mirë se vini, ${name}`,
      kpis: {
        newOrders: "Porosi të reja",
        toShip: "Për t’u nisur",
        codPending: "Para në dorë pa u konfirmuar",
        revenue30: "Shitjet, 30 ditët e fundit",
        lowStock: "Madhësi me stok të ulët",
        pendingReviews: "Vlerësime në pritje",
      },
      recentOrders: "Porositë e fundit",
      allOrders: "Të gjitha porositë",
    },
    orders: {
      title: "Porositë",
      searchPlaceholder: "Numri, emri ose telefoni",
      filters: { all: "Të gjitha", codUnpaid: "Para në dorë pa paguar" },
      columns: { number: "Porosia", date: "Data", customer: "Klienti", total: "Totali", payment: "Pagesa", status: "Statusi" },
      count: (n: number) => (n === 1 ? "1 porosi" : `${n} porosi`),
      detail: {
        back: "Të gjitha porositë",
        items: "Artikujt",
        customer: "Klienti",
        shipping: "Dërgesa",
        courier: "Korrieri",
        address: "Adresa",
        notes: "Shënime",
        tracking: "Numri i dërgesës",
        trackingSave: "Ruaj numrin",
        fulfilment: "Ecuria e porosisë",
        payment: "Pagesa",
        paidAt: (date: string) => `Paguar më ${date}`,
        actions: {
          prepare: "Fillo përgatitjen",
          ship: "Shëno si të dërguar",
          deliver: "Shëno si të dorëzuar",
          cancel: "Anulo porosinë",
          confirmCod: "Konfirmo pagesën në dorë",
          markRefunded: "Shëno si të rimbursuar",
        },
        cancelConfirm: {
          title: "Ta anulojmë porosinë?",
          body: "Porosia shënohet si e anuluar dhe artikujt kthehen në stok. Klienti duhet njoftuar veçmas.",
          confirm: "Po, anuloje",
        },
        codConfirm: {
          title: "Konfirmo pagesën në dorë",
          body: (amount: string) => `A e ka marrë korrieri shumën ${amount} nga klienti? Porosia shënohet si e paguar.`,
          confirm: "Po, është paguar",
        },
        refundConfirm: {
          title: "Ta shënojmë si të rimbursuar?",
          body: "Përdoreni vetëm kur rimbursimi është kryer (p.sh. kur e kërkon ligji). Shuma nuk kthehet automatikisht.",
          confirm: "Po, shënoje",
        },
        codToCollect: (amount: string) => `Për t’u mbledhur nga korrieri: ${amount}`,
      },
    },
    shipping: {
      title: "Dërgesat",
      intro: "Porositë për t’u nisur dhe ato që janë në rrugë.",
      toShip: "Për t’u nisur",
      inTransit: "Në rrugë",
      codTotal: (amount: string) => `Para në dorë për t’u mbledhur: ${amount}`,
      items: (n: number) => (n === 1 ? "1 artikull" : `${n} artikuj`),
      empty: "Asnjë porosi këtu.",
      collect: (amount: string) => `Mblidh: ${amount}`,
      prepaid: "E paguar",
    },
    products: {
      title: "Produktet",
      add: "Shto produkt",
      searchPlaceholder: "Kërko produkt",
      category: "Kategoria",
      columns: { product: "Produkti", category: "Kategoria", price: "Çmimi", stock: "Stoku", status: "Statusi" },
      published: "Publikuar",
      draft: "Draft",
      lowStock: "Stok i ulët",
      soldOut: "Pa stok",
      pieces: (n: number) => `${n} copë`,
      count: (n: number) => (n === 1 ? "1 produkt" : `${n} produkte`),
    },
    editor: {
      newTitle: "Produkt i ri",
      editTitle: "Ndrysho produktin",
      back: "Të gjitha produktet",
      sections: { basics: "Të dhënat bazë", pricing: "Çmimi", sizes: "Madhësitë dhe stoku", images: "Fotot", visibility: "Dukshmëria" },
      fields: {
        name: "Emri",
        slug: "Adresa (slug)",
        slugHint: "Shfaqet në URL: /produkt/…",
        description: "Përshkrimi",
        material: "Materiali",
        care: "Kujdesi",
        category: "Kategoria",
        collections: "Koleksionet",
        price: "Çmimi (€)",
        salePrice: "Çmimi në ulje (€)",
        salePriceHint: "Lëreni bosh nëse produkti nuk është në ulje.",
        published: "Publikuar në dyqan",
        imageUrl: "Adresa e fotos",
        addImage: "Shto foto",
        removeImage: "Hiq foton",
        imagesHint: "Foto e parë është kryesorja, e dyta shfaqet kur kalon miu. Raport 3:4. Ngarkimi i fotove vjen me Supabase Storage (Milestone 2).",
        offered: "Ofrohet",
        stock: "Stoku",
        sku: "SKU",
      },
      errors: {
        sizes: "Zgjidhni të paktën një madhësi.",
        images: "Shtoni të paktën një foto.",
        price: "Shkruani një çmim të vlefshëm.",
        salePrice: "Çmimi në ulje duhet të jetë më i ulët se çmimi.",
        slugTaken: "Ky slug përdoret nga një produkt tjetër.",
      },
      save: "Ruaj produktin",
      saved: "Produkti u ruajt.",
      delete: "Fshi produktin",
      deleteConfirm: { title: "Ta fshijmë produktin?", body: (name: string) => `“${name}” do të hiqet nga dyqani. Porositë ekzistuese nuk ndikohen.`, confirm: "Po, fshije" },
    },
    stock: {
      title: "Stoku",
      intro: "Ndryshoni sasitë direkt. Ruhen kur dilni nga fusha.",
      lowOnly: "Vetëm stok i ulët",
      notOffered: "—",
      stockFor: (product: string, size: string) => `Stoku: ${product}, ${size}`,
    },
    reviews: {
      title: "Vlerësimet",
      tabs: { ne_pritje: "Në pritje", aprovuar: "Të aprovuara", refuzuar: "Të refuzuara" },
      approve: "Aprovo",
      reject: "Refuzo",
      unpublish: "Hiqe nga faqja",
      reply: "Përgjigjja publike",
      replySave: "Ruaj përgjigjen",
      product: "Produkti",
      verified: "Blerje e verifikuar",
      notVerified: "Pa blerje të verifikuar",
      empty: "Asnjë vlerësim këtu.",
    },
    settings: {
      title: "Cilësimet",
      shippingFee: "Kostoja e dërgesës (€)",
      shippingFeeHint: "Vlen për porositë nën shumën e dërgesës falas.",
      applePay: "Aktivizo Apple Pay në pagesë",
      applePayHint: "Aktivizojeni vetëm pasi banka ta ketë konfiguruar Apple Pay.",
      milestoneNote: "Demo: këto cilësime ruhen këtu, por dyqani lexon ende lib/mock/settings.ts deri në Milestone 2.",
    },
  },

  notFound: {
    eyebrow: "404",
    title: "Kjo faqe është zhdukur si një fjongo e humbur",
    body: "Faqja që kërkuat nuk ekziston ose është zhvendosur.",
    cta: "Kthehu në ballinë",
    shop: "Shiko dyqanin",
    searchLabel: "Ose kërkoni atë që ju nevojitet",
  },
} as const;

export type Copy = typeof sq;
