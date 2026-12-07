// The Archive Botanique catalogue.
// care = [light, humidity, watering, growth], each from 1 to 5.
// drawing = parameters read by drawing.js to paint the cutting in its tube.
window.ARMOIRES = [
  {
    id: 'aroidees', numeral: 'I', name: 'Aroïdées', image: 'assets/img/cabinet-green.webp', neon: '#8fe8b8',
    alt: 'Armoire vitrée aux néons verts, étagères garnies de tubes de boutures d\'aroïdées.',
    subtitle: 'Araceae · forêts humides des tropiques',
    text: 'Monstera, philodendrons, anthuriums. Les feuilles à trous, les velours, les panachures qui font les collections. Néons verts, sphaigne humide.'
  },
  {
    id: 'hoyas', numeral: 'II', name: 'Hoyas & cireuses', image: 'assets/img/cabinet-amber.webp', neon: '#f3c978',
    alt: 'Armoire vitrée aux néons ambrés, étagères garnies de tubes de boutures de hoyas.',
    subtitle: 'Apocynaceae · fleurs de porcelaine',
    text: 'Feuilles épaisses comme de la cire, lianes qui fleurissent en ombelles parfumées le soir. Des boutures solides, qui supportent bien le voyage.'
  },
  {
    id: 'begonias', numeral: 'III', name: 'Bégonias & bijoux', image: 'assets/img/cabinet-blue.webp', neon: '#8fd4f5',
    alt: 'Armoire vitrée aux néons bleus, étagères garnies de tubes de boutures de bégonias.',
    subtitle: 'Begoniaceae, Orchidaceae · sous-bois et terrariums',
    text: 'Pois, spirales, feuilles noires et reflets bleus. La plupart vivent mieux sous cloche ou en terrarium : humidité haute, lumière douce.'
  },
  {
    id: 'curiosites', numeral: 'IV', name: 'Cabinet de curiosités', image: 'assets/img/cabinet-plum.webp', neon: '#d6a8f5',
    alt: 'Armoire vitrée aux néons prunes, étagères garnies de tubes de plantes rares et curieuses.',
    subtitle: 'Écailles, carapaces, fossiles vivants',
    text: 'Plantes qui grimpent à plat comme des tuiles, fougères en cuir de crocodile, une lignée vieille de 400 millions d\'années.'
  }
];

window.RARETES = {
  1: { name: 'Commune', short: 'C' },
  2: { name: 'Peu commune', short: 'PC' },
  3: { name: 'Rare', short: 'R' },
  4: { name: 'Très rare', short: 'TR' },
  5: { name: 'Spécimen d\'archive', short: 'A' }
};

window.SPECIMENS = [
  // ——— Cabinet I · Aroids ———
  {
    id: 'thai-constellation', n: 1, cabinet: 0, place: [1, 0],
    latin: 'Monstera deliciosa', cultivar: 'Thai Constellation', common: 'Monstera constellation', family: 'Araceae',
    origin: 'Cultivar issu de culture in vitro, Thaïlande', rarity: 3, sparkle: true, price: 65, rooted: 85, stock: 4,
    text: 'Panachure crème en éclaboussures d\'étoiles, stable parce qu\'elle est née en laboratoire. Chaque feuille est un ciel différent. Les premières fenestrations arrivent vers la troisième ou quatrième feuille.',
    care: [4, 3, 3, 3],
    drawing: { shape: 'monstera', n: 2, l: 1.1, w: .72, c: '#2b5a33', c2: '#4f8a4c', pattern: ['constellation'], mc: '#efe6c6' }
  },
  {
    id: 'gloriosum', n: 2, cabinet: 0, place: [1, 1],
    latin: 'Philodendron gloriosum', common: 'Philodendron velours', family: 'Araceae',
    origin: 'Colombie', rarity: 2, price: 32, rooted: 44, stock: 6,
    text: 'Un rampant : la tige court au ras du substrat et chaque feuille en cœur, veloutée, est soulignée de nervures ivoire. Préférez un bac large à un pot profond.',
    care: [3, 4, 3, 2],
    drawing: { shape: 'coeur', n: 2, l: 1.05, w: .78, c: '#1d4529', c2: '#2c623a', pattern: ['nervures', 'velours'], mc: '#e6efd6' }
  },
  {
    id: 'warocqueanum', n: 3, cabinet: 0, place: [1, 2],
    latin: 'Anthurium warocqueanum', common: 'Reine des anthuriums', family: 'Araceae',
    origin: 'Colombie, forêts humides du Chocó', rarity: 4, price: 95, rooted: 125, stock: 2,
    text: 'Feuilles pendantes, étroites, en velours vert bouteille. Un pied adulte dépasse le mètre. Épiphyte : sphaigne et air autour des racines, jamais de terre compacte.',
    care: [3, 5, 3, 2],
    drawing: { shape: 'lance', n: 2, l: 1.45, w: .3, c: '#14321d', c2: '#22502d', pattern: ['nervures', 'velours'], mc: '#b9d8a8' }
  },
  {
    id: 'melanochrysum', n: 4, cabinet: 0, place: [2, 0],
    latin: 'Philodendron melanochrysum', common: 'Philodendron noir et or', family: 'Araceae',
    origin: 'Colombie, Équateur', rarity: 3, price: 45, rooted: 60, stock: 3,
    text: 'Velours presque noir semé de paillettes dorées qu\'on ne voit qu\'en lumière rasante. Grimpeur : donnez-lui un tuteur de mousse et les feuilles doublent de taille à chaque nœud.',
    care: [3, 4, 3, 3],
    drawing: { shape: 'coeur', n: 2, l: 1.25, w: .48, c: '#18261a', c2: '#34431f', pattern: ['nervures', 'paillettes', 'velours'], mc: '#e8d48a' }
  },
  {
    id: 'pink-princess', n: 5, cabinet: 0, place: [2, 1],
    latin: 'Philodendron erubescens', cultivar: 'Pink Princess', common: 'Philodendron princesse rose', family: 'Araceae',
    origin: 'Cultivar horticole', rarity: 2, sparkle: true, price: 29, rooted: 38, stock: 8,
    text: 'Feuilles bordeaux presque noires, éclaboussées de rose bonbon. Le rose ne se maintient qu\'avec de la lumière : près d\'une fenêtre claire, sans soleil direct.',
    care: [4, 3, 3, 3],
    drawing: { shape: 'coeur', n: 2, l: 1, w: .58, c: '#371b24', c2: '#5a2a36', pattern: ['rose'], mc: '#f3a6bf', stem: '#5a2a30' }
  },
  {
    id: 'tetrasperma', n: 6, cabinet: 0, place: [2, 2],
    latin: 'Rhaphidophora tetrasperma', common: 'Mini monstera', family: 'Araceae',
    origin: 'Thaïlande, Malaisie', rarity: 1, price: 12, rooted: 16, stock: 14,
    text: 'On l\'appelle mini monstera, ce n\'en est pas une. Elle grimpe vite et découpe ses feuilles très tôt. C\'est souvent le premier tube d\'une collection.',
    care: [3, 3, 3, 5],
    drawing: { shape: 'decoupee', n: 3, l: .85, w: .6, c: '#2c6630', c2: '#4f9a48' }
  },
  {
    id: 'silvery-ann', n: 7, cabinet: 0, place: [3, 0],
    latin: 'Scindapsus pictus', cultivar: 'Silvery Ann', common: 'Pothos satiné', family: 'Araceae',
    origin: 'Asie du Sud-Est', rarity: 1, price: 9, rooted: 12, stock: 20,
    text: 'Feuilles mates éclaboussées d\'argent, qui scintillent sous une lampe. Pardonne les oublis d\'arrosage. Le tube idéal pour offrir.',
    care: [2, 2, 2, 3],
    drawing: { shape: 'coeur', n: 3, l: .8, w: .55, c: '#21412c', c2: '#2f5a3c', pattern: ['argent'], mc: '#d4e6dc' }
  },
  {
    id: 'cebu-blue', n: 8, cabinet: 0, place: [3, 1],
    latin: 'Epipremnum pinnatum', cultivar: 'Cebu Blue', common: 'Pothos bleu de Cebu', family: 'Araceae',
    origin: 'Philippines, île de Cebu', rarity: 2, price: 14, rooted: 19, stock: 0,
    text: 'Jeune, ses feuilles en lance ont un reflet bleu métallisé. Adulte, sur un tuteur, elles se découpent comme celles d\'une monstera.',
    care: [3, 3, 3, 4],
    drawing: { shape: 'lance', n: 3, l: .9, w: .42, c: '#4a7876', c2: '#8ab4b0', pattern: ['metal'], medium: 'eau' }
  },
  {
    id: 'adansonii-albo', n: 9, cabinet: 0, place: [3, 2],
    latin: 'Monstera adansonii', cultivar: 'Albo Variegata', common: 'Monstera adansonii panaché', family: 'Araceae',
    origin: 'Cultivar (espèce : Amérique centrale et du Sud)', rarity: 4, sparkle: true, price: 120, rooted: 150, stock: 1,
    text: 'Panachure blanche en demi-lune ou en marbre, jamais deux feuilles pareilles. Les zones blanches ne font pas de photosynthèse : croissance lente, lumière vive indispensable.',
    care: [4, 4, 3, 2],
    drawing: { shape: 'perforee', n: 2, l: .95, w: .52, trous: .45, c: '#2a5e33', c2: '#4f8f48', pattern: ['demi'], mc: '#f3f0e6' }
  },
  {
    id: 'spiritus-sancti', n: 10, cabinet: 0, place: ['cloche'],
    latin: 'Philodendron spiritus-sancti', common: 'Philodendron du Saint-Esprit', family: 'Araceae',
    origin: 'Brésil, État d\'Espírito Santo', rarity: 5, price: 340, rooted: null, stock: 1,
    text: 'Il ne reste qu\'une poignée de pieds connus à l\'état sauvage. Feuilles étroites et pendantes qui atteignent 60 cm. Le nôtre vient de culture, jamais d\'un prélèvement en forêt.',
    care: [3, 4, 3, 2],
    drawing: { shape: 'lance', n: 3, l: 1.5, w: .2, c: '#1b4626', c2: '#3d7a3c', pattern: ['nervures'], mc: '#9cc890' }
  },

  // ——— Cabinet II · Hoyas & wax plants ———
  {
    id: 'krimson-queen', n: 11, cabinet: 1, place: [1, 0],
    latin: 'Hoya carnosa', cultivar: 'Krimson Queen', common: 'Fleur de porcelaine panachée', family: 'Apocynaceae',
    origin: 'Cultivar (espèce : Asie de l\'Est, Australie)', rarity: 1, sparkle: true, price: 11, rooted: 15, stock: 12,
    text: 'Feuilles cireuses bordées de crème, et les nouvelles pousses naissent roses. Les fleurs en ombelles sentent fort le soir. Ne coupez jamais les vieux pédoncules : elle refleurit dessus.',
    care: [4, 2, 2, 3],
    drawing: { shape: 'ovale', n: 3, l: .72, w: .5, c: '#2a5a32', c2: '#3f7a40', pattern: ['bord', 'epais'], mc: '#f0e2c4', mc2: '#eba3b6' }
  },
  {
    id: 'kerrii', n: 12, cabinet: 1, place: [1, 1],
    latin: 'Hoya kerrii', common: 'Hoya cœur', family: 'Apocynaceae',
    origin: 'Asie du Sud-Est', rarity: 1, price: 9, rooted: 12, stock: 18,
    text: 'La feuille en cœur de la Saint-Valentin. Ici c\'est une vraie bouture avec un nœud : elle fera une liane, pas seulement un cœur planté dans un pot.',
    care: [4, 2, 1, 1],
    drawing: { shape: 'coeurInv', n: 2, l: .62, w: .75, c: '#2c662d', c2: '#4a8a3c', pattern: ['epais'], epais: 1.4 }
  },
  {
    id: 'linearis', n: 13, cabinet: 1, place: [1, 2],
    latin: 'Hoya linearis', common: 'Hoya aiguille', family: 'Apocynaceae',
    origin: 'Himalaya : Népal, nord de l\'Inde, sud-ouest de la Chine', rarity: 2, price: 16, rooted: 22, stock: 5,
    text: 'Des cascades de feuilles en aiguilles, couvertes d\'un duvet fin. Elle aime la fraîcheur et l\'humidité, et déteste l\'air sec des radiateurs.',
    care: [3, 4, 3, 2],
    drawing: { shape: 'aiguille', n: 10, l: 1, w: .12, c: '#5d7a52', c2: '#8aa47a', pattern: ['duvet'], stem: '#6a7a52' }
  },
  {
    id: 'callistophylla', n: 14, cabinet: 1, place: [2, 0],
    latin: 'Hoya callistophylla', common: 'Hoya gravé', family: 'Apocynaceae',
    origin: 'Bornéo', rarity: 3, price: 26, rooted: 34, stock: 4,
    text: 'Grandes feuilles vert tendre parcourues d\'un réseau de nervures sombres, comme une gravure à l\'encre. Fleurs jaune pâle au cœur bordeaux.',
    care: [3, 3, 2, 3],
    drawing: { shape: 'lance', n: 3, l: 1, w: .4, c: '#7aa548', c2: '#a9c96a', pattern: ['nervures-sombres', 'epais'], mc: '#2a4820' }
  },
  {
    id: 'macrophylla-albo', n: 15, cabinet: 1, place: [2, 1],
    latin: 'Hoya macrophylla', cultivar: 'Albomarginata', common: 'Hoya à grandes feuilles bordées', family: 'Apocynaceae',
    origin: 'Cultivar (espèce : Asie du Sud-Est)', rarity: 2, sparkle: true, price: 22, rooted: 29, stock: 6,
    text: 'Feuilles larges et épaisses bordées de crème, qui rosissent au soleil. Vigoureuse et facile, c\'est le bon éclat pour commencer.',
    care: [4, 2, 2, 4],
    drawing: { shape: 'ovale', n: 2, l: 1.02, w: .48, c: '#2a5a2e', c2: '#4a8040', pattern: ['bord', 'epais'], mc: '#f2e6c8', mc2: '#f2c4c0' }
  },
  {
    id: 'sunrise', n: 16, cabinet: 1, place: [2, 2],
    latin: 'Hoya', cultivar: 'Sunrise', common: 'Hoya lever de soleil', family: 'Apocynaceae',
    origin: 'Hybride horticole', rarity: 2, price: 18, rooted: 24, stock: 7,
    text: 'En pleine lumière, ses feuilles virent au rouge cuivré, comme un lever de soleil. Ombelles roses parfumées.',
    care: [5, 2, 2, 3],
    drawing: { shape: 'ovale', n: 3, l: .72, w: .42, c: '#4c682c', c2: '#b4482a', pattern: ['taches', 'epais'], mc: '#e0e8b8' }
  },
  {
    id: 'imperialis', n: 17, cabinet: 1, place: [3, 0],
    latin: 'Hoya imperialis', common: 'Hoya impérial', family: 'Apocynaceae',
    origin: 'Bornéo, péninsule Malaise', rarity: 4, price: 58, rooted: null, stock: 0,
    text: 'Les plus grandes fleurs du genre : jusqu\'à 8 cm, pourpres à couronne crème. Liane exigeante qui veut une chaleur constante. Revient à l\'arrivage de novembre.',
    care: [4, 4, 3, 3],
    drawing: { shape: 'lance', n: 2, l: 1.2, w: .38, c: '#2a522e', c2: '#3f7240', pattern: ['nervures', 'epais'], mc: '#7aa86a' }
  },
  {
    id: 'dischidia-ovata', n: 18, cabinet: 1, place: [3, 1],
    latin: 'Dischidia ovata', common: 'Dischidia pastèque', family: 'Apocynaceae',
    origin: 'Australie (Queensland), Nouvelle-Guinée', rarity: 2, price: 12, rooted: 16, stock: 9,
    text: 'Petites feuilles rayées comme une pastèque. Épiphyte légère : elle passe du tube à une plaque de liège sans transition.',
    care: [3, 4, 2, 3],
    drawing: { shape: 'ovale', n: 5, l: .55, w: .55, c: '#3b5a32', c2: '#5f8a4c', pattern: ['raye'], mc: '#bcd8a4' }
  },
  {
    id: 'ceropegia-variegata', n: 19, cabinet: 1, place: [3, 2],
    latin: 'Ceropegia woodii', cultivar: 'Variegata', common: 'Chaîne des cœurs panachée', family: 'Apocynaceae',
    origin: 'Cultivar (espèce : Afrique australe)', rarity: 1, sparkle: true, price: 10, rooted: 13, stock: 11,
    text: 'Le collier de cœurs, panaché de rose et de crème. Pousse en rideau, se bouture en quelques jours dans l\'eau.',
    care: [4, 2, 1, 5],
    drawing: { shape: 'perles', leafShape: 'coeur', n: 7, l: .5, w: .8, c: '#3a5a40', c2: '#6a8a6a', pattern: ['bord'], mc: '#f3c3d0', stem: '#8a5a6a', medium: 'eau' }
  },
  {
    id: 'clemensiorum', n: 20, cabinet: 1, place: ['cloche'],
    latin: 'Hoya clemensiorum', common: 'Hoya de Clemens', family: 'Apocynaceae',
    origin: 'Bornéo, forêts d\'altitude', rarity: 5, price: 190, rooted: null, stock: 1,
    text: 'Feuilles géantes qui approchent les 30 cm, veinées comme une carte. Peu de collectionneurs en Europe possèdent un clone en bonne santé. Celui-ci a trois nœuds et deux feuilles.',
    care: [3, 5, 3, 1],
    drawing: { shape: 'lance', n: 2, l: 1.45, w: .38, c: '#3a682e', c2: '#5e8c3e', pattern: ['nervures', 'epais'], mc: '#c4dc96' }
  },

  // ——— Cabinet III · Begonias & jewels ———
  {
    id: 'maculata', n: 21, cabinet: 2, place: [1, 0],
    latin: 'Begonia maculata', cultivar: 'Wightii', common: 'Bégonia à pois', family: 'Begoniaceae',
    origin: 'Cultivar (espèce : Brésil)', rarity: 1, price: 10, rooted: 14, stock: 15,
    text: 'Feuilles en aile d\'ange, vert olive à pois argent, revers rouge sang. Grappes de fleurs blanches presque toute l\'année.',
    care: [3, 3, 3, 4],
    drawing: { shape: 'aile', n: 3, l: 1, w: .45, c: '#3a4c34', c2: '#4f6a44', pattern: ['pois'], mc: '#e8eef0', back: '#8a2230', stem: '#6a4a3a' }
  },
  {
    id: 'pavonina', n: 22, cabinet: 2, place: [1, 1],
    latin: 'Begonia pavonina', common: 'Bégonia paon', family: 'Begoniaceae',
    origin: 'Malaisie, Cameron Highlands', rarity: 4, sparkle: true, price: 68, rooted: null, stock: 2,
    text: 'Sous une lumière douce, ses feuilles virent au bleu électrique. Ce sont ses chloroplastes, appelés iridoplastes, qui renvoient le bleu. Terrarium obligatoire.',
    care: [1, 5, 3, 2],
    drawing: { shape: 'rond', n: 3, l: .58, w: .82, c: '#1c3838', c2: '#24504e', pattern: ['iris'], stem: '#4a3a3a' }
  },
  {
    id: 'amphioxus', n: 23, cabinet: 2, place: [1, 2],
    latin: 'Begonia amphioxus', common: 'Bégonia amphioxus', family: 'Begoniaceae',
    origin: 'Bornéo, Sabah', rarity: 3, price: 42, rooted: 56, stock: 3,
    text: 'Feuilles étroites en lame, mouchetées et bordées de rouge. Posé sur sa tige, on dirait un insecte. Terrarium, lumière douce.',
    care: [2, 5, 3, 2],
    drawing: { shape: 'lance', n: 3, l: .8, w: .24, c: '#3a583a', c2: '#557a4a', pattern: ['pois-rouges', 'bord-rouge'], mc: '#b42a2a', stem: '#7a3a2a' }
  },
  {
    id: 'escargot', n: 24, cabinet: 2, place: [2, 0],
    latin: 'Begonia rex', cultivar: 'Escargot', common: 'Bégonia escargot', family: 'Begoniaceae',
    origin: 'Cultivar horticole', rarity: 1, price: 12, rooted: 16, stock: 10,
    text: 'Des spirales argent et vert qui s\'enroulent comme une coquille. Un fragment de feuille posé sur du substrat humide suffit à faire une nouvelle plante.',
    care: [2, 3, 3, 3],
    drawing: { shape: 'rond', n: 2, l: .62, w: .85, c: '#2c482a', c2: '#3b5c34', pattern: ['spirale'], mc: '#ccd8d0', stem: '#6a3a3a' }
  },
  {
    id: 'darthvaderiana', n: 25, cabinet: 2, place: [2, 1],
    latin: 'Begonia darthvaderiana', common: 'Bégonia noir de Sarawak', family: 'Begoniaceae',
    origin: 'Bornéo, Sarawak', rarity: 3, price: 48, rooted: null, stock: 0,
    text: 'Feuilles noires, presque mates, au centre à peine rougi. Elle vit dans la pénombre des sous-bois : terrarium et lumière douce.',
    care: [1, 5, 3, 2],
    drawing: { shape: 'rond', n: 2, l: .62, w: .8, c: '#121417', c2: '#24262c', pattern: ['coeur-rouge'], mc: '#6a1a28', stem: '#3a2a2a' }
  },
  {
    id: 'ferox', n: 26, cabinet: 2, place: [2, 2],
    latin: 'Begonia ferox', common: 'Bégonia féroce', family: 'Begoniaceae',
    origin: 'Chine (Guangxi), Vietnam', rarity: 3, price: 36, rooted: 48, stock: 4,
    text: 'Feuilles bosselées, couvertes de cloques pointues vert pomme sur fond presque noir. Malgré son nom, elle ne pique pas.',
    care: [2, 5, 3, 2],
    drawing: { shape: 'rond', n: 2, l: .62, w: .8, c: '#202c1a', c2: '#34442a', pattern: ['cloques'], mc: '#9fd04a', stem: '#4a3a2a' }
  },
  {
    id: 'silver-skies', n: 27, cabinet: 2, place: [3, 0],
    latin: 'Episcia cupreata', cultivar: 'Silver Skies', common: 'Violette flamme argentée', family: 'Gesneriaceae',
    origin: 'Cultivar (espèce : Amérique du Sud tropicale)', rarity: 1, price: 9, rooted: 12, stock: 13,
    text: 'Velours argenté aux bords bronze, petites fleurs rouge vif. Elle lance des stolons qu\'on bouture à l\'infini.',
    care: [2, 4, 3, 4],
    drawing: { shape: 'ovale', n: 3, l: .58, w: .6, c: '#6a4e32', c2: '#9a7a4a', pattern: ['argent-plein'], mc: '#ccd8d0' }
  },
  {
    id: 'pemphidius', n: 28, cabinet: 2, place: [3, 1],
    latin: 'Nautilocalyx pemphidius', common: 'Nautilocalyx gaufré', family: 'Gesneriaceae',
    origin: 'Pérou', rarity: 2, price: 19, rooted: 25, stock: 5,
    text: 'Feuilles gaufrées et cuivrées, comme du papier froissé puis déplié. Plante de sous-bois, elle veut une humidité forte.',
    care: [2, 5, 3, 3],
    drawing: { shape: 'lance', n: 3, l: .85, w: .4, c: '#46381f', c2: '#6c5a2c', pattern: ['gaufre'] }
  },
  {
    id: 'ludisia', n: 29, cabinet: 2, place: [3, 2],
    latin: 'Ludisia discolor', common: 'Orchidée-bijou', family: 'Orchidaceae',
    origin: 'Asie du Sud-Est, sud de la Chine', rarity: 1, price: 15, rooted: 19, stock: 9,
    text: 'Une orchidée qu\'on cultive pour ses feuilles : velours bordeaux strié de nervures roses. Elle se bouture par morceaux de tige.',
    care: [2, 4, 3, 3],
    drawing: { shape: 'ovale', n: 4, l: .6, w: .45, c: '#2a1a24', c2: '#3d2234', pattern: ['nervures', 'velours'], mc: '#eaa8bc', stem: '#4a2a3a' }
  },
  {
    id: 'macodes-petola', n: 30, cabinet: 2, place: ['cloche'],
    latin: 'Macodes petola', common: 'Orchidée-bijou aux veines d\'or', family: 'Orchidaceae',
    origin: 'Indonésie, Philippines, Malaisie', rarity: 5, sparkle: true, price: 120, rooted: null, stock: 1,
    text: 'Ses nervures renvoient la lumière comme un fil d\'or, un circuit vivant posé sur du velours vert. Une vraie plante de cloche : humidité constante, jamais de soleil.',
    care: [2, 5, 3, 2],
    drawing: { shape: 'ovale', n: 4, l: .72, w: .55, c: '#284828', c2: '#3d6a38', pattern: ['or', 'velours'], mc: '#f2d27a' }
  },

  // ——— Cabinet IV · Cabinet of curiosities ———
  {
    id: 'marcgravia', n: 31, cabinet: 3, place: [1, 0],
    latin: 'Marcgravia sintenisii', common: 'Marcgravia en écailles', family: 'Marcgraviaceae',
    origin: 'Porto Rico', rarity: 3, price: 34, rooted: 44, stock: 3,
    text: 'Une plante « en écailles » : ses feuilles juvéniles se plaquent contre leur support comme des tuiles. Laissez-la monter sur une planche de bois humide.',
    care: [3, 4, 3, 3],
    drawing: { shape: 'ecaille', n: 6, l: .9, w: .8, c: '#2b4830', c2: '#466a44', pattern: ['nervures'], mc: '#7aa07a' }
  },
  {
    id: 'cryptantha', n: 32, cabinet: 3, place: [1, 1],
    latin: 'Rhaphidophora cryptantha', common: 'Rhaphidophora en écusson', family: 'Araceae',
    origin: 'Papouasie-Nouvelle-Guinée', rarity: 4, price: 58, rooted: 75, stock: 2,
    text: 'Feuilles argentées veinées de sombre, plaquées sur leur planche comme un écusson. Lente au départ, puis elle s\'élance.',
    care: [2, 5, 3, 2],
    drawing: { shape: 'ecaille', n: 5, l: 1, w: .75, c: '#2a3e38', c2: '#5a7a72', pattern: ['argent', 'nervures-sombres'], mc: '#c4d8d0' }
  },
  {
    id: 'dubia', n: 33, cabinet: 3, place: [1, 2],
    latin: 'Monstera dubia', common: 'Monstera dubia, forme juvénile', family: 'Araceae',
    origin: 'Amérique centrale et du Sud', rarity: 3, price: 38, rooted: 48, stock: 4,
    text: 'Jeune, elle grimpe à plat avec des feuilles marbrées d\'argent. Adulte, elle se décolle et ses feuilles se percent. Ici, elle est livrée à l\'âge des écailles.',
    care: [3, 4, 3, 3],
    drawing: { shape: 'ecaille', n: 5, l: .95, w: .7, c: '#284830', c2: '#6a8a6a', pattern: ['argent'], mc: '#c0d4c2' }
  },
  {
    id: 'piper-crocatum', n: 34, cabinet: 3, place: [2, 0],
    latin: 'Piper crocatum', common: 'Poivrier rose', family: 'Piperaceae',
    origin: 'Pérou', rarity: 2, price: 16, rooted: 21, stock: 7,
    text: 'Un poivrier ornemental : feuilles en cœur vert profond, nervures rose argenté, revers pourpre. Liane souple, facile en suspension.',
    care: [3, 4, 3, 4],
    drawing: { shape: 'coeur', n: 3, l: .9, w: .6, c: '#1d382a', c2: '#2c4a32', pattern: ['nervures'], mc: '#ecb4c8', back: '#5a1f3a', stem: '#5a2a3a' }
  },
  {
    id: 'prostrata', n: 35, cabinet: 3, place: [2, 1],
    latin: 'Peperomia prostrata', common: 'Collier de tortues', family: 'Piperaceae',
    origin: 'Brésil', rarity: 1, price: 11, rooted: 14, stock: 8,
    text: 'Des feuilles rondes de quelques millimètres, marbrées comme une carapace. Elle pousse en tapis ou en cascade. Arrosez peu.',
    care: [3, 4, 2, 3],
    drawing: { shape: 'perles', leafShape: 'rond', n: 9, l: .45, w: .9, c: '#36463a', c2: '#5a6e58', pattern: ['carapace'], mc: '#c8d8c4', stem: '#6a4a4a' }
  },
  {
    id: 'selaginella', n: 36, cabinet: 3, place: [2, 2],
    latin: 'Selaginella willdenowii', common: 'Sélaginelle paon', family: 'Selaginellaceae',
    origin: 'Asie du Sud-Est', rarity: 2, sparkle: true, price: 14, rooted: null, stock: 6,
    text: 'Ni fougère ni mousse, mais une lignée vieille de plus de 400 millions d\'années. À l\'ombre, ses frondes deviennent bleu paon iridescent.',
    care: [1, 5, 4, 4],
    drawing: { shape: 'fronde', n: 3, c: '#1e5a5a', c2: '#3fb0c0', pattern: ['iris'] }
  },
  {
    id: 'nanouk', n: 37, cabinet: 3, place: [3, 0],
    latin: 'Tradescantia albiflora', cultivar: 'Nanouk', common: 'Misère arc-en-ciel', family: 'Commelinaceae',
    origin: 'Cultivar horticole', rarity: 1, price: 6, rooted: 8, stock: 22,
    text: 'Rayures rose, crème et vert sur une tige charnue. Pousse vite et pardonne tout. Le tube qu\'on glisse dans la caisse pour la route.',
    care: [4, 2, 3, 5],
    drawing: { shape: 'lance', n: 4, l: .6, w: .38, c: '#6a8a5a', c2: '#a8c890', pattern: ['raye-rose'], mc: '#f2a8c8', stem: '#8a5a6a', medium: 'eau' }
  },
  {
    id: 'crocodyllus', n: 38, cabinet: 3, place: [3, 1],
    latin: 'Microsorum musifolium', cultivar: 'Crocodyllus', common: 'Fougère crocodile', family: 'Polypodiaceae',
    origin: 'Cultivar (espèce : Asie du Sud-Est)', rarity: 2, price: 22, rooted: 28, stock: 5,
    text: 'Une fronde en lanière, gaufrée et réticulée comme un cuir de reptile. Livrée en éclat de rhizome avec ses racines.',
    care: [2, 4, 3, 2],
    drawing: { shape: 'lance', n: 3, l: 1.15, w: .2, c: '#548a38', c2: '#9ac25a', pattern: ['gaufre'], stem: '#5a4a2a' }
  },
  {
    id: 'moon-valley', n: 39, cabinet: 3, place: [3, 2],
    latin: 'Pilea involucrata', cultivar: 'Moon Valley', common: 'Pilea vallée de la lune', family: 'Urticaceae',
    origin: 'Cultivar (espèce : Amérique centrale et du Sud)', rarity: 1, price: 8, rooted: 11, stock: 12,
    text: 'Feuilles gaufrées comme une surface lunaire, vert pomme creusé de nervures bronze. Parfaite en terrarium.',
    care: [2, 4, 3, 4],
    drawing: { shape: 'ovale', n: 4, l: .55, w: .5, c: '#2c4a20', c2: '#6a8a3a', pattern: ['gaufre', 'nervures-sombres'], mc: '#3a2a1a' }
  },
  {
    id: 'obliqua-peru', n: 40, cabinet: 3, place: ['cloche'],
    latin: 'Monstera obliqua', cultivar: 'Peru', common: 'Monstera obliqua', family: 'Araceae',
    origin: 'Pérou, Amazonie', rarity: 5, price: 260, rooted: null, stock: 1,
    text: 'La feuille qui a plus de trous que de limbe. Fine comme du papier de soie, lente, elle exige une humidité de serre. Souvent imitée, rarement vendue sous son vrai nom.',
    care: [3, 5, 3, 1],
    drawing: { shape: 'perforee', n: 3, l: .9, w: .5, trous: 1, c: '#3a7a3a', c2: '#64a456' }
  }
];

// Collector's drawer: opens when the herbarium has 5 specimens.
window.TIROIR_SECRET = [
  {
    id: 'mint', n: 41, cabinet: null, secret: true,
    latin: 'Monstera deliciosa', cultivar: 'Mint', common: 'Monstera menthe', family: 'Araceae',
    origin: 'Cultivar horticole', rarity: 5, sparkle: true, price: 220, rooted: null, stock: 1,
    text: 'Une panachure vert menthe, presque phosphorescente, qui couvre la feuille par plaques. Très peu de pieds stables circulent en Europe.',
    care: [4, 3, 3, 2],
    drawing: { shape: 'monstera', n: 2, l: 1.1, w: .72, c: '#2b5a33', c2: '#4f8a4c', pattern: ['menthe'], mc: '#bfe8c8' }
  },
  {
    id: 'ace-of-spades', n: 42, cabinet: null, secret: true,
    latin: 'Anthurium', cultivar: 'Ace of Spades', common: 'Anthurium as de pique', family: 'Araceae',
    origin: 'Hybride horticole', rarity: 4, price: 85, rooted: 110, stock: 2,
    text: 'Feuilles en as de pique, velours noir-vert et nervures argent. Un hybride de collection qui tient bien en appartement.',
    care: [3, 4, 3, 3],
    drawing: { shape: 'coeur', n: 2, l: 1, w: .62, c: '#121a14', c2: '#24302a', pattern: ['nervures', 'velours'], mc: '#d0dad2' }
  }
];

window.FOURNITURES = [
  { id: 'sphaigne', name: 'Sphaigne du Chili', detail: 'Sachet de 1 L, fibres longues', price: 6.5 },
  { id: 'porte-tubes', name: 'Porte-tubes en chêne', detail: '3 places, vis en laiton', price: 24 },
  { id: 'etiquettes', name: 'Étiquettes en zinc', detail: 'Lot de 10, à graver au crayon', price: 8 },
  { id: 'liege', name: 'Planche de liège naturel', detail: '30 cm, pour les plantes en écailles', price: 12 },
  { id: 'gel', name: 'Gel de bouturage', detail: 'Flacon de 25 ml', price: 7 }
];

// The seed library: sachets of medicinal plants, aligned with the Jardin de demain pharmacopoeia
// (same plants, same precautions). Prices are a first proposal, to be confirmed by the owner.
window.GRAINES = [
  { id: 'graines-camomille', name: 'Camomille romaine', latin: 'Chamaemelum nobile', detail: 'Sachet d\'environ 200 graines', price: 3.5, color: '#d9c98a',
    usage: 'Traditionnellement en infusion après le repas : digestion difficile, petites tensions nerveuses.',
    sowing: 'Semis de mars à mai, graines à peine couvertes, plein soleil.',
    precautions: 'À éviter en cas d\'allergie aux Astéracées (marguerite, arnica, armoise…).' },
  { id: 'graines-calendula', name: 'Souci officinal', latin: 'Calendula officinalis', detail: 'Sachet d\'environ 40 graines', price: 3, color: '#f08a1c',
    usage: 'Fleurs en macérat huileux ou en compresse : peaux sèches, petites irritations (usage externe).',
    sowing: 'Semis d\'avril à mai en place, il se ressème seul.',
    precautions: 'Allergie aux Astéracées. Usage externe à privilégier.' },
  { id: 'graines-lavande', name: 'Lavande vraie', latin: 'Lavandula angustifolia', detail: 'Sachet d\'environ 80 graines', price: 3.5, color: '#7e6fb0',
    usage: 'Épis en infusion ou en sachet près de l\'oreiller : nervosité légère, endormissement.',
    sowing: 'Semis en godets au printemps, germination lente (3 à 6 semaines).',
    precautions: 'Les fleurs ne sont pas l\'huile essentielle : celle-ci ne s\'avale pas sans avis.' },
  { id: 'graines-mauve', name: 'Mauve sylvestre', latin: 'Malva sylvestris', detail: 'Sachet d\'environ 100 graines', price: 3, color: '#b57ab0',
    usage: 'Fleurs en infusion : irritations de la gorge.',
    sowing: 'Semis d\'avril à juin, 1 cm de profondeur, mi-ombre ou soleil.',
    precautions: 'Les mucilages peuvent gêner l\'absorption d\'un médicament pris en même temps : espacer de deux heures.' },
  { id: 'graines-tilleul', name: 'Tilleul', latin: 'Tilia cordata', detail: 'Sachet de 15 graines (stratifiées)', price: 4.5, color: '#b8b06c',
    usage: 'Inflorescences en infusion : légère nervosité, sommeil, début de rhume.',
    sowing: 'Graines à stratifier au froid plusieurs mois : un arbre de patience.',
    precautions: 'Bien toléré. Choisir des fleurs récoltées loin des routes.' }
];

// ---------- English text ----------
// The French above is the source; the English lives here and is merged into { fr, en } objects read through
// i18n.pick() (French stays the fallback when an English text is missing).
(function () {
  const EN_CABINETS = {
    aroidees: { name: 'Aroids', alt: 'Glass cabinet with green neon lights, shelves filled with tubes of aroid cuttings.', subtitle: 'Araceae · humid tropical forests', text: 'Monstera, philodendrons, anthuriums. The leaves with holes, the velvets, the variegations that make collections. Green neons, damp sphagnum.' },
    hoyas: { name: 'Hoyas & wax plants', alt: 'Glass cabinet with amber neon lights, shelves filled with tubes of hoya cuttings.', subtitle: 'Apocynaceae · porcelain flowers', text: 'Leaves as thick as wax, vines that bloom in scented umbels in the evening. Sturdy cuttings that travel well.' },
    begonias: { name: 'Begonias & jewels', alt: 'Glass cabinet with blue neon lights, shelves filled with tubes of begonia cuttings.', subtitle: 'Begoniaceae, Orchidaceae · understorey and terrariums', text: 'Polka dots, spirals, black leaves and blue sheens. Most live best under a bell jar or in a terrarium: high humidity, soft light.' },
    curiosites: { name: 'Cabinet of curiosities', alt: 'Glass cabinet with plum neon lights, shelves filled with tubes of rare and curious plants.', subtitle: 'Scales, shells, living fossils', text: 'Plants that climb flat like roof tiles, crocodile-skin ferns, a lineage 400 million years old.' }
  };
  const EN_RARITIES = { 1: 'Common', 2: 'Uncommon', 3: 'Rare', 4: 'Very rare', 5: 'Archive specimen' };
  const EN_SUPPLIES = {
    sphaigne: { name: 'Chilean sphagnum', detail: '1 L bag, long fibres' },
    'porte-tubes': { name: 'Oak tube rack', detail: '3 slots, brass screws' },
    etiquettes: { name: 'Zinc labels', detail: 'Set of 10, to write on with a pencil' },
    liege: { name: 'Natural cork board', detail: '30 cm, for scale plants' },
    gel: { name: 'Rooting gel', detail: '25 ml bottle' }
  };
  const EN_SEEDS = {
    'graines-camomille': { name: 'Roman chamomile', detail: 'Packet of about 200 seeds', usage: 'Traditionally as an infusion after a meal: sluggish digestion, mild nervous tension.', sowing: 'Sow from March to May, seeds barely covered, full sun.', precautions: 'Avoid if allergic to Asteraceae (daisy, arnica, mugwort…).' },
    'graines-calendula': { name: 'Pot marigold', detail: 'Packet of about 40 seeds', usage: 'Flowers in an oil infusion or as a compress: dry skin, minor irritations (external use).', sowing: 'Sow in place from April to May; it self-seeds.', precautions: 'Allergy to Asteraceae. External use preferred.' },
    'graines-lavande': { name: 'True lavender', detail: 'Packet of about 80 seeds', usage: 'Flower spikes as an infusion or in a sachet by the pillow: mild nervousness, falling asleep.', sowing: 'Sow in small pots in spring, slow germination (3 to 6 weeks).', precautions: 'The flowers are not the essential oil: the oil must not be swallowed without advice.' },
    'graines-mauve': { name: 'Common mallow', detail: 'Packet of about 100 seeds', usage: 'Flowers as an infusion: sore throat.', sowing: 'Sow from April to June, 1 cm deep, part shade or sun.', precautions: 'The mucilage can hinder the absorption of a medicine taken at the same time: leave two hours between them.' },
    'graines-tilleul': { name: 'Lime tree', detail: 'Packet of 15 seeds (stratified)', usage: 'Flower clusters as an infusion: mild nervousness, sleep, the onset of a cold.', sowing: 'Seeds to stratify in the cold for several months: a tree for the patient.', precautions: 'Well tolerated. Choose flowers picked away from roads.' }
  };
  const EN_SPECIMENS = {
    'thai-constellation': ['Constellation monstera', 'Tissue-culture cultivar, Thailand', 'Cream variegation splashed like stars, stable because it was born in a laboratory. Every leaf is a different sky. The first fenestrations come around the third or fourth leaf.'],
    gloriosum: ['Velvet philodendron', 'Colombia', 'A creeper: the stem runs along the surface of the substrate and each velvety heart-shaped leaf is traced with ivory veins. Prefer a wide tray to a deep pot.'],
    warocqueanum: ['Queen anthurium', 'Colombia, humid forests of the Chocó', 'Narrow, hanging leaves in bottle-green velvet. An adult plant exceeds one metre. Epiphyte: sphagnum and air around the roots, never compact soil.'],
    melanochrysum: ['Black and gold philodendron', 'Colombia, Ecuador', 'Almost black velvet sprinkled with gold flecks you only see in raking light. A climber: give it a moss pole and the leaves double in size at each node.'],
    'pink-princess': ['Pink princess philodendron', 'Horticultural cultivar', 'Near-black burgundy leaves splashed with candy pink. The pink only holds with light: near a bright window, out of direct sun.'],
    tetrasperma: ['Mini monstera', 'Thailand, Malaysia', 'It is called a mini monstera, but it is not one. It climbs fast and splits its leaves very early. Often the first tube of a collection.'],
    'silvery-ann': ['Satin pothos', 'Southeast Asia', 'Matte leaves splashed with silver that shimmer under a lamp. Forgives missed waterings. The ideal tube to give away.'],
    'cebu-blue': ['Cebu blue pothos', 'Philippines, Cebu island', 'Young, its lance-shaped leaves have a metallic blue sheen. Adult, on a pole, they split like those of a monstera.'],
    'adansonii-albo': ['Variegated Monstera adansonii', 'Cultivar (species: Central and South America)', 'White variegation in half-moons or marbling, no two leaves alike. The white areas do not photosynthesise: slow growth, bright light essential.'],
    'spiritus-sancti': ['Holy Spirit philodendron', 'Brazil, Espírito Santo state', 'Only a handful of plants are known in the wild. Narrow, hanging leaves reaching 60 cm. Ours comes from cultivation, never from the forest.'],
    'krimson-queen': ['Variegated porcelain flower', 'Cultivar (species: East Asia, Australia)', 'Waxy leaves edged in cream, and new shoots come out pink. The umbel flowers smell strongly in the evening. Never cut the old peduncles: it blooms again on them.'],
    kerrii: ['Heart hoya', 'Southeast Asia', 'The Valentine’s Day heart leaf. Here it is a real cutting with a node: it will make a vine, not just a heart stuck in a pot.'],
    linearis: ['Needle hoya', 'Himalayas: Nepal, northern India, south-west China', 'Cascades of needle-like leaves covered in fine down. It likes coolness and humidity, and hates the dry air of radiators.'],
    callistophylla: ['Engraved hoya', 'Borneo', 'Large soft-green leaves crossed by a network of dark veins, like an ink engraving. Pale yellow flowers with a burgundy heart.'],
    'macrophylla-albo': ['Large-leaved edged hoya', 'Cultivar (species: Southeast Asia)', 'Broad, thick leaves edged in cream that turn pink in the sun. Vigorous and easy, the right sparkle to start with.'],
    sunrise: ['Sunrise hoya', 'Horticultural hybrid', 'In full light its leaves turn coppery red, like a sunrise. Scented pink umbels.'],
    imperialis: ['Imperial hoya', 'Borneo, Malay Peninsula', 'The largest flowers of the genus: up to 8 cm, purple with a cream crown. A demanding vine that wants constant warmth. Back with the November arrival.'],
    'dischidia-ovata': ['Watermelon dischidia', 'Australia (Queensland), New Guinea', 'Small leaves striped like a watermelon. A light epiphyte: it goes from the tube to a cork plaque without a hitch.'],
    'ceropegia-variegata': ['Variegated string of hearts', 'Cultivar (species: southern Africa)', 'The necklace of hearts, variegated pink and cream. Grows as a curtain, roots in a few days in water.'],
    clemensiorum: ['Clemens’ hoya', 'Borneo, highland forests', 'Giant leaves close to 30 cm, veined like a map. Few collectors in Europe own a healthy clone. This one has three nodes and two leaves.'],
    maculata: ['Polka-dot begonia', 'Cultivar (species: Brazil)', 'Angel-wing leaves, olive green with silver dots and blood-red undersides. Clusters of white flowers almost all year.'],
    pavonina: ['Peacock begonia', 'Malaysia, Cameron Highlands', 'In soft light its leaves turn electric blue. It is their chloroplasts, called iridoplasts, that reflect the blue. Terrarium essential.'],
    amphioxus: ['Amphioxus begonia', 'Borneo, Sabah', 'Narrow blade-like leaves, speckled and edged in red. Resting on its stem, it looks like an insect. Terrarium, soft light.'],
    escargot: ['Snail begonia', 'Horticultural cultivar', 'Silver and green spirals that coil like a shell. A leaf fragment laid on damp substrate is enough to make a new plant.'],
    darthvaderiana: ['Sarawak black begonia', 'Borneo, Sarawak', 'Black, almost matte leaves with a barely reddish centre. It lives in the gloom of the understorey: terrarium and soft light.'],
    ferox: ['Fierce begonia', 'China (Guangxi), Vietnam', 'Bumpy leaves covered in pointed apple-green blisters on an almost black background. Despite its name, it does not sting.'],
    'silver-skies': ['Silver flame violet', 'Cultivar (species: tropical South America)', 'Silvery velvet with bronze edges, small bright red flowers. It sends out stolons that can be rooted endlessly.'],
    pemphidius: ['Embossed nautilocalyx', 'Peru', 'Embossed, coppery leaves, like paper crumpled then unfolded. An understorey plant, it wants strong humidity.'],
    ludisia: ['Jewel orchid', 'Southeast Asia, southern China', 'An orchid grown for its leaves: burgundy velvet streaked with pink veins. It roots from stem pieces.'],
    'macodes-petola': ['Golden-veined jewel orchid', 'Indonesia, Philippines, Malaysia', 'Its veins catch the light like gold thread, a living circuit laid on green velvet. A true bell-jar plant: constant humidity, never sun.'],
    marcgravia: ['Scale-leaf marcgravia', 'Puerto Rico', 'A “scale” plant: its juvenile leaves press against their support like tiles. Let it climb a damp wooden board.'],
    cryptantha: ['Shield-leaf rhaphidophora', 'Papua New Guinea', 'Silver leaves veined in dark, pressed flat on their board like a shield. Slow at first, then it takes off.'],
    dubia: ['Monstera dubia, juvenile form', 'Central and South America', 'Young, it climbs flat with silver-marbled leaves. Adult, it lifts off and its leaves get holes. Here, it is delivered at the scale stage.'],
    'piper-crocatum': ['Pink pepper vine', 'Peru', 'An ornamental pepper: deep green heart-shaped leaves, silvery pink veins, purple undersides. A supple vine, easy in a hanging pot.'],
    prostrata: ['String of turtles', 'Brazil', 'Round leaves a few millimetres wide, marbled like a shell. It grows as a carpet or a cascade. Water sparingly.'],
    selaginella: ['Peacock spikemoss', 'Southeast Asia', 'Neither fern nor moss, but a lineage more than 400 million years old. In the shade, its fronds turn iridescent peacock blue.'],
    nanouk: ['Rainbow wandering jew', 'Horticultural cultivar', 'Pink, cream and green stripes on a fleshy stem. Grows fast and forgives everything. The tube you slip into the crate for the road.'],
    crocodyllus: ['Crocodile fern', 'Cultivar (species: Southeast Asia)', 'A strap-like frond, embossed and netted like reptile leather. Delivered as a rhizome division with its roots.'],
    'moon-valley': ['Moon valley pilea', 'Cultivar (species: Central and South America)', 'Leaves embossed like a lunar surface, apple green carved with bronze veins. Perfect in a terrarium.'],
    'obliqua-peru': ['Monstera obliqua', 'Peru, Amazonia', 'The leaf with more holes than blade. Thin as tissue paper, slow, it demands greenhouse humidity. Often imitated, rarely sold under its true name.'],
    mint: ['Mint monstera', 'Horticultural cultivar', 'A mint-green variegation, almost phosphorescent, covering the leaf in patches. Very few stable plants circulate in Europe.'],
    'ace-of-spades': ['Ace of spades anthurium', 'Horticultural hybrid', 'Spade-shaped leaves, black-green velvet and silver veins. A collector’s hybrid that does well indoors.']
  };

  const both = (fr, en) => (en == null ? fr : { fr, en });
  const lookup = (list, map, keys) => list.forEach((x) => {
    const e = map[x.id];
    if (e) keys.forEach((k) => { x[k] = both(x[k], e[k]); });
  });
  lookup(window.ARMOIRES, EN_CABINETS, ['name', 'alt', 'subtitle', 'text']);
  lookup(window.FOURNITURES, EN_SUPPLIES, ['name', 'detail']);
  lookup(window.GRAINES, EN_SEEDS, ['name', 'detail', 'usage', 'sowing', 'precautions']);
  [].concat(window.SPECIMENS, window.TIROIR_SECRET).forEach((p) => {
    const e = EN_SPECIMENS[p.id];
    if (!e) return;
    p.common = both(p.common, e[0]);
    if (typeof p.origin === 'string') p.origin = both(p.origin, e[1]);
    if (typeof p.text === 'string') p.text = both(p.text, e[2]);
  });
  Object.keys(window.RARETES).forEach((k) => { window.RARETES[k].name = both(window.RARETES[k].name, EN_RARITIES[k]); });
})();
