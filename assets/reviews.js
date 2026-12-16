/* Avis clients affichés sur l'accueil et les fiches produit (rendu : script.js, bloc « customer reviews »).
   RÈGLE : uniquement de VRAIS avis de clients, recopiés tels quels (on peut raccourcir, jamais réécrire), avec leur
   source : avis Google, commentaire public Instagram / Facebook / TikTok, message privé ou WhatsApp (avec l'accord du
   client), ou avis laissé sur le site via « Laisser un avis » (onglet « Avis » du Google Sheet, après vérification).
   Jamais d'avis inventé, ni de note ajoutée à un avis qui n'en a pas.
   Liste vide : la section « Avis clients » n'apparaît nulle part et aucune note n'est déclarée à Google.

   Un avis = une ligne :
     { name: 'Prénom', city: 'Casablanca', product: 'rs100-professional', productName: 'RS100 Professional',
       text: 'Le message du client.', source: 'whatsapp', phoneTail: '707' }

     name         prénom (+ initiale famille si connue ; ne pas inventer)                              obligatoire
     text         l'avis, mot pour mot                                                                   obligatoire (sauf si img)
     source       'google' | 'site' | 'instagram' | 'facebook' | 'whatsapp' | 'tiktok'                   obligatoire
     rating       note 1 à 5 : SEULEMENT si la source en donne une (Google, avis du site)               facultatif
                  -> étoiles affichées + note moyenne ajoutée aux données structurées de la fiche du modèle
     url          lien public vers l'avis ou le commentaire (https://…)                                 facultatif, recommandé
     city         ville                                                                                  facultatif
     date         'AAAA-MM' ou 'AAAA-MM-JJ'                                                              facultatif
     product      début de l'adresse de la fiche (ex. 'rs100-professional') : l'avis passe en premier sur ces fiches   facultatif
     productName  nom du produit affiché sous l'avis (ex. 'RS100 Professional')                          facultatif
     phoneTail    3 derniers chiffres uniquement (affichés •••NNN) — jamais le numéro complet            facultatif
     img          capture d'écran du message (dans assets/reviews/, numéro et photo de profil masqués)   facultatif
*/
window.KOBG_REVIEWS = [
  {
    name: 'Ali',
    city: 'Rabat',
    product: 'rs100-professional-noir',
    productName: 'RS100 Professional Noir 14 oz',
    source: 'whatsapp',
    phoneTail: '707',
    text: 'Merci beaucoup vraiment la qualité top padding wa3er j’avais des problèmes au poignet et falanges daba walo je ressens rien qualité professionelles tbarkellah merci beaucoup.'
  },
  {
    name: 'Zouhair',
    city: 'Casablanca',
    product: 'rs100-professional-blanc',
    productName: 'RS100 Professional Blanc 16 oz',
    source: 'whatsapp',
    phoneTail: '302',
    text: 'Akhe tbarkelah elikum ahssen qualité khdit mn maghreb lah yser likum ❤️ 🙏'
  },
  {
    name: 'Abdelillah',
    city: 'Casablanca',
    product: 'rs100-professional-rouge',
    productName: 'RS100 Professional Rouge 16 oz',
    source: 'whatsapp',
    phoneTail: '952',
    text: 'Les gants Machalah professionnel saraha Hta fel lebssa dyalhom comfort w mehkoumin saraha'
  },
  {
    name: 'Anouar',
    city: 'Casablanca',
    product: 'rs100-professional-vert',
    productName: 'RS100 Professional Vert 16 oz',
    source: 'whatsapp',
    phoneTail: '899',
    text: 'Laynawrak khouya lahoma barik service mezyan khouya ligat rival lahoma barik khouya laykemel belkhyr🫡'
  },
  {
    name: 'Brahim',
    city: 'Al Hoceima',
    product: 'rb10-intelli-shock-noir-or',
    productName: 'RB10 Intelli-Shock Doré L',
    source: 'whatsapp',
    phoneTail: '822',
    text: 'خويا راه وصلاتني السلعة اللهم بارك'
  },
  {
    name: 'Rayan',
    city: 'Casablanca',
    product: 'rs100-professional-vert',
    productName: 'RS100 Professional Vert 14 oz',
    source: 'whatsapp',
    phoneTail: '210',
    text: 'Merci beaucoup Knockout Boxing Gear les gants rivals sont top et le service rien à dire💯'
  }
];
