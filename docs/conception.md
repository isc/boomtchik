# Boomtchik — proposition de conception

*Version 1, 20 décembre 2026. Validée le même jour : les décisions sont au §13, et le prototype du monde 1 est dans `public/`.*

Boomtchik est une appli open source qui apprend la batterie électronique à un enfant
débutant, en jouant. Le premier joueur est un jeune enfant, qui lit déjà les portées au piano,
et son parent ne connaît pas plus que lui le nom des éléments : ils apprennent ensemble.
Le kit de référence est un Roland TD-02K ; l'appli reste générique (tout kit qui parle
MIDI).

Maquettes des trois pistes d'identité : [maquettes/identites.html](maquettes/identites.html)
(captures : [piste A](maquettes/piste-a.png), [piste B](maquettes/piste-b.png),
[piste C](maquettes/piste-c.png)).

## 1. Les partis pris

1. **La batterie répond.** Chaque coup sur un pad produit une réaction à l'écran en
   moins d'un battement de cils, et l'élément touché se nomme. C'est le socle du
   niveau 1 et de tous les retours d'erreur : un mauvais pad n'est pas une faute, c'est
   l'élément touché qui se présente (« Moi, c'est le tom basse ! »).
2. **La voix avant le texte.** Un jeune enfant ne lit pas les consignes. Tout se dit
   à voix haute (clips enregistrés, pas de synthèse du navigateur) et se montre. Le texte
   à l'écran est pour le parent.
3. **Pas d'échec, des crans.** Un défi ne se « perd » pas : il se rejoue un cran plus
   bas (tempo, nombre d'éléments) et finit toujours par une étoile au moins.
4. **Le tempo est le sujet.** Les notes, l'enfant sait les lire ; ce qui lui manque est
   la pulsation. Dès le monde 2, tout est jugé dans le temps, avec un retour qui dit
   *trop tôt* ou *trop tard* et pas seulement *raté*.
5. **Les vraies choses, tout de suite.** Les vrais noms (caisse claire, charleston,
   ride), la vraie portée de batterie dès le monde 3. Le jeu habille, il ne remplace pas.
6. **Court.** Des défis de 30 à 60 secondes, une séance de 5 à 8 minutes. La régularité
   compte plus que la durée.

## 2. Identité : trois pistes

### Ce qui ne change pas d'une piste à l'autre

- **Un code formes et couleurs par élément**, le même sur tous les écrans : plan de la
  batterie, grille, portée. Les fûts sont **ronds**, les cymbales sont **en croix ou en
  étoile** — exactement la convention de la portée de batterie (têtes de note rondes pour
  les fûts, croix pour les cymbales). L'enfant apprend la notation sans le savoir dès le
  premier écran.

  | Élément | Couleur | Forme |
  |---|---|---|
  | Grosse caisse | bleu | grand rond |
  | Caisse claire | rouge | rond |
  | Tom 1 (aigu) | vert | petit rond |
  | Tom 2 (médium) | turquoise | petit rond |
  | Tom basse | violet | rond |
  | Charleston | jaune | croix |
  | Crash | orange | étoile |
  | Ride | rose | croix |

- **L'écran dispose les éléments comme le kit**, vus du tabouret : charleston à gauche,
  ride à droite, grosse caisse en bas. Ce qu'on voit correspond à ce qu'on a devant soi.
- **Les retours de timing ne passent pas par la couleur seule** (elle est prise par les
  éléments) : *à temps* = éclat doré sur la cible ; *en avance* / *en retard* = la marque
  du coup se pose à gauche / à droite de la cible, avec une petite flèche ; *mauvais pad*
  = l'élément touché se montre et dit son nom.

### Piste A — « La bande à Boom et Tchik » (recommandée)

Chaque élément est un **personnage** dont le nom est le bruit qu'il fait : **Boom** la
grosse caisse, **Tak** la caisse claire, **Tchik** le charleston, **Tom** et **Tam** les
deux toms, **Doum** le tom basse, **Pschitt** la crash, **Ding** la ride. Le nom de l'appli
est celui du duo de tête.

- **Pourquoi c'est plus qu'un habillage :** les batteurs chantent vraiment leurs rythmes
  (« boum tchak »). Les noms des personnages sont donc une **langue pour dire un rythme à
  voix haute** avant de le jouer : « Boom, Tchik, Tak, Tchik ». C'est l'étape « rythme à
  la voix » de la pédagogie enfant, sans vocabulaire supplémentaire (« ta », « ti-ti »).
- **Le vrai nom suit toujours le surnom** : « Tak, la caisse claire ». Le parent a une
  fiche par élément (nom, place, rôle).
- **Graphisme :** papier découpé et gouache, fond crème, aplats vifs, ombres franches,
  des yeux et une bouche sur des formes simples. **Son :** les personnages parlent avec
  de petites voix, les jingles sont faits à la bouche (beatbox).
- **Récompenses :** la bande s'agrandit (un élément rencontré rejoint la scène), des
  accessoires de scène, un **concert** en fin de monde.
- **Risque :** que l'enfant retienne « Tak » et pas « caisse claire ». Parade : les défis
  du monde 1 demandent tour à tour le surnom et le vrai nom, et le journal du parent
  suit les deux.

### Piste B — « Le monstre-batterie »

**Une seule mascotte, et c'est la batterie elle-même** : la grosse caisse est sa bouche,
les toms ses yeux, les cymbales ses oreilles. On la chatouille, on la réveille, elle
grogne ou rit selon l'endroit touché.

- **Graphisme :** arcade, fond nuit, traits néon, gros chiffres de combo. **Son :**
  rock, synthés, voix de monstre gentil.
- **Récompenses :** une tournée (le garage, la fête de l'école, la grande scène), des
  déguisements pour le monstre.
- **Force :** la correspondance écran ↔ kit est maximale, l'énergie aussi.
- **Risque :** le ton « jeu vidéo » pousse à taper fort et vite plutôt qu'en mesure ;
  un seul personnage, donc pas de langue pour chanter les rythmes ; passer du monstre à
  la portée demande un pont de plus.

### Piste C — « Gommettes »

**Aucun personnage** : des formes et des couleurs pures, façon matériel Montessori. Les
éléments sont des gommettes, les récompenses un **album d'autocollants** à remplir.

- **Graphisme :** papier kraft et blanc, géométrie, étiquettes manuscrites. **Son :**
  discret, bois et clochettes, une voix d'adulte posée.
- **Force :** le plus simple à produire et à tenir dans le temps ; la grille et la
  portée sont déjà dans le style ; ne vieillit pas avec l'enfant.
- **Risque :** c'est la piste la plus proche d'Arabesque, donc la moins « personnalité »
  — ce que la demande veut justement éviter.

### Recommandation

**La piste A**, en lui greffant la meilleure idée de B : la bande est disposée à l'écran
comme le kit. C'est la seule piste où l'identité sert la pédagogie (les noms qui se
chantent), elle tient le nom de l'appli, et elle se décline sans effort sur la portée
(un personnage devient une tête de note, ronde ou en croix, à sa place).

## 3. Le parcours

Sept mondes. Chacun se termine par un **concert** : un morceau court qui réunit ce qu'il
a appris. Les numéros de défis sont indicatifs.

### Monde 0 — « Bonjour la batterie »

Jeu libre : on tape partout, chaque élément saute et dit son nom. Sert aussi, sans le
dire, à **reconnaître le kit** : l'appli note quelle note MIDI envoie chaque pad
(§6), donc aucun réglage à faire à la main sur un kit inconnu. Ce bac à sable reste
accessible en permanence.

### Monde 1 — « Qui est qui ? » (nommer et trouver)

Trois éléments d'abord (grosse caisse, caisse claire, charleston), puis les toms, puis
les cymbales.

1. **La rencontre** — un élément se présente, on le tape trois fois.
2. **« Tape sur… »** — la voix nomme, l'enfant trouve. Mauvais pad : l'élément touché se
   présente, la consigne revient.
3. **« Qui a joué ? »** — l'appli fait sonner un élément *par le module lui-même*
   (elle lui envoie la note), écran caché : l'enfant retrouve lequel à l'oreille.
4. **« Jacques a dit »** — des suites de 2, 3 puis 4 éléments à refaire de mémoire, sans
   tempo.
5. **Fort et doux** — « réveille Boom tout doucement », « maintenant très fort » : la
   vélocité devient un jeu.
6. **Les secrets** — le charleston qui s'ouvre et se ferme au pied, la cymbale qu'on
   étouffe à la main.

Les défis 1 à 5 sont en place. Choix faits en les écrivant :

- **« Qui a joué ? »** n'a pas de rideau : rien ne bouge à l'écran quand l'élément sonne,
  ce qui suffit à ne pas le trahir. À trois, puis à six, sans le tom 2 ni la ride, trop
  proches du tom 1 et de la crash.
- **Un rebond n'est pas un deuxième essai** : le même mauvais pad retouché en moins de 200 ms ne
  compte qu'une fois. Sinon l'indice, prévu après deux erreurs, venait dès la première.
- **Un voisin secoué n'est pas un essai** : si un pad frôlé arrive juste avant le bon coup, plus
  fort, la réponse compte comme trouvée du premier coup.
- **Le son joué est celui du pad** : l'appli renvoie au module la dernière note que le pad a
  lui-même envoyée. Le charleston en a une ouvert et une autre fermé, une cymbale une au
  centre et une autre au bord, et elles ne sonnent pas pareil.
- **On peut répondre aussitôt** : le jeu écoute de nouveau un dixième de seconde après le dernier
  son qu'il joue. Plus tard, le premier coup d'un enfant pressé se perdait, et le deuxième
  passait pour une erreur.
- **« Jacques a dit »** : un coup à côté fait réécouter la suite et la reprendre au début ;
  après deux, chaque élément est montré à son tour. Deux coups de suite sur le même pad
  sont pris pour un rebond de la baguette : aucune suite ne répète un élément.
- **Fort et doux** : doux jusqu'à une force MIDI de 55, fort à partir de 85 (valeurs de
  départ, à régler avec lui). Chaque essai raté rapproche la limite de 15, pour que
  personne ne reste bloqué. Sur les fûts seulement.

### Monde 2 — « Le battement » (la pulsation, avant de lire)

1. **Marcher au pas** — un seul élément, sur chaque temps, avec un repère visuel qui
   marche. Fenêtre de tolérance large au début.
2. **L'écho** — l'appli joue une mesure, l'enfant la rejoue (noires, deux croches,
   silence), d'abord dite à la voix.
3. **À deux** — alterner deux éléments, puis deux mains ensemble.
4. **Le tunnel** — la pulsation se tait une mesure, puis deux (le « Quiet Count » du
   module) : le personnage entre dans un tunnel, l'enfant garde le pas, on voit à la
   sortie s'il est resté dedans.
5. **L'échelle** — le même motif, un cran plus vite à chaque passage propre.

> **Le tempo de départ n'est pas « lent ».** Le tempo spontané d'un jeune enfant est
> rapide, et se caler sur une pulsation lente lui est plus difficile que sur une vive.
> Le défi « tape comme tu veux » mesure son tempo naturel ; l'échelle part de là et
> s'en écarte **dans les deux sens** pour la pulsation (plus vite, et plus lent). Pour
> les motifs de coordination (monde 4), elle part bas et monte, comme le mode strict
> d'Arabesque. À confirmer avec lui dès le premier essai.

Les cinq défis sont en place, en onze niveaux. Choix faits en les écrivant :

- **Tchik donne le pas**, joué par le module, charleston fermé : un son court, sans le retard
  du Bluetooth audio. Il ne s'arrête que dans le tunnel.
- **Quatre temps comptés, toujours juste avant le tour de l'enfant**, y compris après une mesure
  écoutée : une seule règle. Ils se voient : quatre marches numérotées avant la mesure, que
  Tchik monte une à une ; la mesure s'allume quand il y entre. Au début, il attendait en
  sautillant sur la première note, et c'était une invitation à la jouer à chaque temps compté.
  La voix l'explique au premier tour, et une fois de plus par défi à qui joue pendant le compte.
- **Une piste sous la scène** : Tchik y saute d'un temps à l'autre, et chaque coup laisse sa
  marque là où il est tombé. À temps, la pierre devient dorée ; sinon, une flèche la montre.
  Dans l'écho, les pierres apparaissent à l'écoute et restent : c'est déjà une ligne de la
  grille du monde 3.
- **Fenêtre** : ± 150 ms, ± 120 ms avec des croches. Les coups en trop comptent contre, sinon
  taper partout tomberait toujours juste.
- **Un cran plus bas** : sous la moitié de coups à temps, le tour revient une fois, avec 30 ms
  de plus. La voix dit ce qui a surtout manqué : trop vite, trop lent, ou pas assez de coups.
- **À deux** : une ligne de piste par élément, à écouter d'abord. Chacun son tour, puis
  ensemble, puis le pied à chaque temps et la caisse claire un temps sur deux. Là où deux
  éléments tombent ensemble, le filtre des pads qui vibrent à côté est levé pour ces deux-là :
  il prendrait la deuxième main pour un écho de la première.
- **Le tunnel** : deux temps sans pulsation, puis quatre, six et huit. Il cache aussi les
  marques, et aucun éclat ne salue les coups : on découvre à la sortie.
- **L'échelle** : 8 à la noire de plus (ou de moins, quand elle descend) après un tour à 80 %
  juste, un cran en arrière sous la moitié, et jamais de tour rejoué. La descente est un
  défi à part entière : tenir un tempo lent est plus difficile.
- **Tempo de départ** fixe, de 92 à 124 : le défi « tape comme tu veux », qui mesurerait le
  tempo naturel de l'enfant, reste à faire.
- Le rythme n'est pas encore dit à la voix avant d'être joué.

### Monde 3 — « Les signes » (de la grille à la portée)

1. **La grille** — une ligne par élément, une case par temps, les éléments à leur
   couleur. On joue ce qui s'allume.
2. **Chacun chez soi** — les lignes de la grille *glissent* à leur place sur les cinq
   lignes : la grille devient portée sous ses yeux. Pour un enfant qui lit la clé de
   sol, un pont tout fait : la grosse caisse habite « sur le fa », la caisse claire
   « sur le do ».
3. **Lecture éclair** — une note sur la portée, taper le bon élément.
4. **Rythmes écrits** — noires, croches, blanches, soupirs (qu'il connaît), un élément
   puis deux voix (mains hampes en haut, pieds hampes en bas).

Les quatre défis sont en place, avec un concert, en treize niveaux. Choix faits en les écrivant :

- **On lit avant d'entendre.** La mesure est écrite, regardée au moins 2,5 s, puis jouée avec
  la pulsation du monde 2. L'appli ne la joue d'abord qu'au deuxième essai, quand moins de la
  moitié des coups étaient à temps ; la note qui sonne grossit.
- **Les maisons** : un défi de plus, calqué sur « La rencontre ». Chaque élément montre sa
  place, dite avec le nom qu'elle a en clé de sol (« la maison de Tak, c'est le do du
  milieu »). Trois à la fois : les trois interlignes du bas, puis au-dessus, puis ride et crash.
- **Chacun chez soi** : les notes partent de la grille et glissent à leur place.
- **Lecture éclair** en notes noires : la couleur donnerait la réponse, puisqu'elle est aussi
  sur la scène. Elle revient avec l'indice, après deux erreurs, et quand c'est trouvé.
- **Les partitions** gardent la couleur jusqu'à la dernière, « des grands », toute noire, qui
  finit sur la crash.
- **Les silences** ne sont écrits que là où personne ne joue : un soupir par voix ferait deux
  silences sous un seul coup. Ni blanches ni rondes : un coup de tambour n'a pas de durée.
- Le charleston donne encore le pas : il n'est à jouer que dans « les maisons » et la lecture
  éclair, pas dans une mesure. C'est le travail du monde 4.
- **Le concert** : quatre phrases écrites, en couleur, qui reprennent ce que le monde a appris,
  sans rien de nouveau, et finissent sur la crash. Chaque phrase se lit encore avant d'être
  jouée ; les enchaîner sans arrêt reste à faire.

### Monde 4 — « Boom boom tchik » (le premier vrai rythme)

Construire un rythme par couches, chacune validée à son tempo avant d'ajouter la
suivante : le charleston seul, puis la grosse caisse dessous, puis la caisse claire.
En 2/4 d'abord (la mesure qu'il connaît), puis en 4/4 : le rythme rock de base. Le
concert du monde s'appelle « Boom boom tchik ».

En place, en cinq niveaux : Tchik et Boom, Tchik et Tak, les trois ensemble, l'échelle, le
concert. Choix faits en les écrivant :

- **Le charleston à chaque temps**, par-dessus la pulsation, qui continue de sonner : l'enfant
  joue avec Tchik, et l'entend encore s'il s'arrête. Les croches au charleston viendront plus tard.
- **Deux couches à la fois d'abord** : le charleston avec le pied, puis avec l'autre main, avant
  les trois. La couche ajoutée tombe une fois par mesure, puis un temps sur deux.
- **Entendu d'abord, et écrit sur la portée** : le geste est nouveau, la lecture ne l'est plus.
  Seul le concert se lit sans avoir été entendu.
- **En 4/4 tout de suite**, et non en 2/4 : le rythme se répète tous les deux temps, c'est le
  même geste, et la portée garde la mesure du monde 3.
- **L'échelle** part de 84 et monte de 8 en 8.

### Monde 5 — « Le groupe » (jouer avec les autres)

L'enfant est à la batterie d'un vrai groupe : Basile la basse, Gaspard la guitare, Clara le
clavier, et le public. Chaque chanson se joue d'un bout à l'autre, trois fois plus difficile.

En place, une première chanson, en quatre défis : la balance, puis *Le rock du garage* avec
Boom seul, avec le rythme du monde 4 (Tchik au refrain), avec un roulement en fin de phrase
et Pschitt au début de la suivante. Choix faits en les écrivant :

- **La musique ne s'arrête jamais** : ni reprise, ni décompte entre deux phrases de quatre
  mesures. On ne recommence pas une chanson parce qu'on a raté une mesure.
- **Le groupe est le score.** La basse joue seule au début ; chaque phrase tenue (la moitié des
  coups en place) fait entrer le suivant, chaque phrase perdue en fait sortir un. Rien ne le
  dit pendant la musique : on l'entend, et on le voit s'endormir ou se réveiller.
- **Un coup en plus n'est pas une faute** quand l'élément n'est pas écrit : on a le droit
  d'ajouter une cymbale.
- **La balance mesure le retard du son.** Le groupe sort de la tablette, parfois en Bluetooth,
  donc en retard sur la batterie. L'enfant tape Tak avec Tchik, que la batterie joue
  elle-même, puis avec Basile, que la tablette joue : l'écart entre les deux est le retard,
  sans qu'aucun adulte ait rien à régler. À rejouer quand on change d'enceinte ou de casque.
- **Le monde s'ouvre tôt**, après le monde 2, sans attendre la fin du 4 : c'est lui qui donne
  envie. Seuls les défis à plusieurs éléments attendent « Le premier rythme ».
- **Une grille pour Boom seul, la portée ensuite** : quatre mesures d'un coup, pour voir venir
  le roulement.
- **Les musiciens ne sont ni ronds ni en croix, ni d'une couleur de la bande** : le code du §2
  reste celui de la batterie. Bois, ardoise, ivoire.
- **La musique est originale** et écrite en notes (`scripts/songs/`), un fichier par instrument.
  Les airs connus sont protégés ; restent les chansons traditionnelles, à arranger de même :
  *Promenons-nous dans les bois*, *Sors, sors, escargot*.

À venir : un morceau dansant, une comptine en version rock, et une scène libre, sans étoiles,
où le groupe joue et l'enfant tape ce qu'il veut.

### Monde 6 et suivants (plus tard)

Les roulements d'un tom à l'autre ; les croches au charleston, ouvert ou fermé, jouer doux au
couplet et fort au refrain ; puis une tournée : d'autres styles (reggae, disco, valse), des
chansons entières, un solo. Non détaillés ici.

## 4. La boucle de jeu

- **La séance = le concert du jour.** L'appli propose 3 à 5 défis : une révision de ce
  qui était fragile, un ou deux nouveaux, et un « plaisir » (chanson ou jeu libre).
  L'enfant peut aussi choisir sur la carte.
- **Le défi.** Consigne dite et montrée → démonstration (jouée par le module, avec ses
  sons) → à lui → verdict immédiat à chaque coup → étoiles.
- **Suivant ou rejouer, depuis le tabouret.** Sous le résultat, la grosse caisse passe au défi
  suivant et la caisse claire rejoue celui-ci, après une seconde de silence : un enfant content
  tape partout. Sous trois étoiles, c'est « rejouer » qui est mis en avant.
- **Les étoiles.** Une étoile pour avoir fini, deux pour « presque tout juste », trois
  pour « propre ». Jamais zéro. Les seuils se resserrent de monde en monde.
- **L'échelle de tempo.** Un passage propre (au moins 90 % des coups dans la fenêtre,
  aucun oublié) = un cran de plus (+4 à la noire). Trois passages ratés de suite =
  l'appli redescend d'elle-même d'un cran, sans commentaire. Règles reprises du mode
  strict d'Arabesque, sauf la descente, qui y est proposée et ici automatique.
- **Fenêtres de jugement** (valeurs de départ, à régler avec lui) : *pile* ± 60 ms,
  *bien* ± 120 ms, au-delà *en avance* ou *en retard* jusqu'à la moitié de la
  subdivision, puis *oublié*.
- **La série de jours.** Une flamme qui grandit, avec un **joker par semaine** : un jour
  manqué ne remet pas à zéro. Aucune notification culpabilisante.
- **Réécouter.** Le module accepte les notes qu'on lui envoie : l'appli peut **rejouer
  ce que l'enfant vient de jouer, sur la vraie batterie**. « Écoute ton concert » est
  une récompense, et un outil pour le parent.
- **Jouer à deux.** Un profil par joueur, parent compris : un prénom, un personnage de la
  bande pour visage, ses étoiles. À plusieurs, l'appli demande « Qui joue ? » en s'ouvrant. Ce
  que l'appli sait de la batterie vaut pour tous. Plus tard : un mode « à toi, à
  moi » où l'on se répond.

## 5. La notation, fixée une fois pour toutes

Clé de percussion, cinq lignes. Convention la plus répandue (celle du guide de la
Percussive Arts Society) :

| Élément | Place | Tête |
|---|---|---|
| Charleston au pied | sous la 1re ligne | croix |
| Grosse caisse | 1er interligne (le « fa » de la clé de sol) | ronde |
| Tom basse | 2e interligne (« la ») | ronde |
| Caisse claire | 3e interligne (« do ») | ronde |
| Tom 2 | 4e ligne (« ré ») | ronde |
| Tom 1 | 4e interligne (« mi ») | ronde |
| Ride | 5e ligne (« fa ») | croix |
| Charleston | au-dessus de la 5e ligne (« sol ») | croix ; « o » ouvert, « + » fermé |
| Crash | 1re ligne supplémentaire au-dessus (« la ») | croix |

Trois vues du même motif, dans cet ordre d'apprentissage : **à la voix** (« Boom Tchik
Tak Tchik »), **en grille**, **sur la portée**. Les têtes de note gardent la couleur de
leur élément tant que l'enfant en a besoin, puis passent au noir (réglage par monde).

Les motifs s'écrivent dans un format texte lisible, proche des tablatures de batterie,
pour que n'importe qui puisse proposer un niveau :

```
tempo 96, mesure 2/4, pas = croche
CH | x x x x |
CC | . . o . |
GC | o . . . |
```

Ce format est la source ; la grille et la portée en sont deux dessins. L'import de
partitions MusicXML (de vrais morceaux) viendra plus tard, par conversion vers ce format.

## 6. Le matériel et le MIDI

### Ce que dit la doc d'implémentation MIDI du TD-02 (v1.00)

| Fait | Conséquence |
|---|---|
| Canal 10 d'usine. Les numéros de note sont réglables par kit ; la doc ne liste pas les valeurs d'usine. | Le monde 0 les apprend en écoutant. Un profil « Roland TD-02 » sera rempli à la première séance sur le vrai kit. |
| Note On avec vélocité 1–127 ; le Note Off part tout seul 0,1 s après. | On ne juge que les Note On. La vélocité sert au jeu fort/doux et au journal. |
| Pédale de charleston : contrôleur n° 4, de 0 (ouvert) à 90 (fermé), envoyé juste avant chaque coup. La note change selon ouvert/fermé. | Ouvert/fermé se lit de deux façons, robustes l'une et l'autre. |
| Étouffement d'une cymbale : pression polyphonique 127, puis 0 au relâchement. | Le défi « étouffe la crash » est faisable. |
| **Le module joue les notes qu'on lui envoie** (celles de son kit), change de kit sur un Program Change, s'étouffe sur une pression polyphonique. | Démonstrations et « réécoute » avec les vrais sons, dans le casque de l'enfant. |
| Ni horloge MIDI, ni start/stop. Par SysEx : le kit courant, le son et le volume du métronome, les réglages de pads (sensibilité, seuil, courbe) — pas le tempo. | L'appli tient le tempo seule. Possible plus tard : un « réglage enfant » de la sensibilité des pads depuis l'appli. |
| Répond à la demande d'identité (SysEx). | Détection automatique du TD-02, si le navigateur accorde le SysEx. |

### Brancher

- **Sans fil (visé pour la famille) :** tablette ou téléphone ↔ Boss BT-DUAL, MIDI dans
  les deux sens et son de l'appli vers le module. L'enfant entend tout dans son casque
  filaire branché au module. L'appairage MIDI se fait **dans l'appli** (sur iOS, la
  feuille système que l'appli iOS d'Arabesque ouvre déjà).
- **Par câble USB :** le plus précis pour le MIDI ; le son de l'appli passe alors par
  l'entrée MIX IN du module ou par le Bluetooth audio.
- **Sans batterie :** des pads à l'écran et les touches du clavier. Pour développer,
  tester, et essayer l'appli sans matériel.

### Le son et le retard

Trois sources arrivent dans le même casque : le kit (immédiat), les notes que l'appli
envoie au module (quelques millisecondes), et le son de l'appli — voix, mélodie, clic —
qui en Bluetooth audio arrive avec un retard de l'ordre d'un à deux dixièmes de seconde.
Ce retard est constant, donc il se compense :

- **un réglage unique, la balance du monde 5** : l'enfant tape la caisse claire avec la
  batterie puis avec la basse, l'appli en déduit le décalage et lance désormais la musique en
  avance d'autant ;
- **le clic et les démonstrations peuvent passer par le module** (une note MIDI), sans
  retard audible ; seules la voix et la mélodie ont besoin du son de l'appli.

L'horloge de référence est celle du moteur audio ; chaque coup MIDI est daté à
l'arrivée et ramené sur cette horloge avant d'être jugé.

### Générique

Un élément a un identifiant canonique (`kick`, `snare`, `hihat`, `tom1`…). Un **profil de
kit** fait la correspondance notes → éléments : General MIDI par défaut, TD-02 en
référence, et l'apprentissage du monde 0 pour tout le reste. Un kit à qui il manque un
élément (pas de tom 2) saute simplement les défis qui le demandent.

## 7. Architecture technique

- **Un site statique, sans étape de build**, en modules ES, comme Arabesque : tout ce que
  le navigateur charge vit dans `public/`, les bibliothèques sont copiées dans
  `public/vendor/`. Déploiement sur GitHub Pages, une préversion par pull request.
- **Rendu en SVG et animations CSS** pour la scène, les personnages, la grille et la
  portée : net à toutes les tailles, facile à diriger, lisible par les tests. Un
  **dessinateur de portée maison** (petit : cinq lignes, neuf places, des valeurs
  jusqu'à la double croche, deux voix) plutôt qu'OpenSheetMusicDisplay — c'est ce qui
  permet les têtes de note colorées et animées, et la grille qui se transforme en portée.
- **Cœur en fonctions pures, testées** (Vitest) : lecture d'un motif, horloge, jugement
  d'un coup, échelle de tempo, étoiles, série, choix des défis du jour. La scène ne fait
  que dessiner ce que le cœur décide.
- **Audio :** Web Audio pour le clic, la voix (clips) et la mélodie ; quelques
  échantillons de batterie libres pour le mode sans kit.
- **Voix :** clips générés une fois à partir d'un fichier de textes, et versionnés
  (`voice/fr/…`). Générateur : Voxtral (Mistral), dont la licence permet une appli
  publiée ; pas le moteur local essayé d'abord, dont les poids sont en usage non commercial.
  Français d'abord, anglais prévu dans la structure dès le départ.
- **Données :** tout reste sur l'appareil (IndexedDB), un espace par profil. Pas de
  compte, pas de mesure d'audience. Une synchro entre appareils (Supabase, projet à
  part) viendra si le besoin se confirme.
- **Outillage : Node seul** (serveur de développement, Vitest, tests navigateur avec
  Playwright et un faux kit MIDI). Pas de Ruby, contrairement à Arabesque : une seule
  pile à installer pour qui veut contribuer.
- **iPhone et iPad :** Safari n'a pas Web MIDI. Une appli iOS enveloppe le site, comme
  pour Arabesque (WKWebView + pont CoreMIDI), reprise presque telle quelle. Elle charge
  le site en ligne plutôt que d'en embarquer une copie : chaque nouveauté du jeu arrive
  sur l'iPad sans repasser par Xcode (`ios/README.md`).
- **Mise à jour sans fermer l'appli** : une fois par minute au plus, la page regarde si le site
  a changé (`js/update.js`). Elle se recharge alors d'elle-même, sur la carte des défis, ou
  entre deux défis en reprenant au suivant ; jamais pendant un défi.
- **Android et ordinateur :** le site dans Chrome, installable (PWA), Web MIDI natif.

```
public/
  index.html      la carte : mondes, étoiles, série
  play.html       la scène de jeu
  parent.html     le journal du parent
  js/midi/        connexion, profils de kit, apprentissage, faux kit
  js/engine/      motif, horloge, jugement, échelle de tempo
  js/game/        défis, séance du jour, étoiles, série
  js/render/      scène, personnages, grille, portée
  js/audio/       voix, clic, mélodie, échantillons
  js/store/       profils, stockage, journal des coups
  levels/         les motifs et les mondes, en texte
  voice/fr/       les clips de voix
ios/              l'enveloppe iOS
test/             tests unitaires et navigateur
docs/             ce document, les maquettes
```

## 8. Ce qui vient d'Arabesque

| D'Arabesque | Dans Boomtchik |
|---|---|
| `public/js/midi.js` : connexion au chargement, branchement à chaud, feuille d'appairage iOS, faux clavier de test | Repris et étendu : horodatage de chaque message, contrôleur 4, pression polyphonique, **sortie** (notes et changement de kit vers le module) |
| `ios/` : `MIDIBridge.swift`, `webmidi-shim.js`, écran de nouvelle tentative, maintien de l'écran allumé | Repris presque tel quel ; l'horodatage CoreMIDI remonte jusqu'à la page pour un jugement plus fin |
| `tempoTrainer.js` : passage propre à 90 %, série de passages, tempo plus lent après des échecs | Les règles, réglées pour un enfant : un cran par passage propre, descente automatique |
| `strictMatching.js` : jugement pur et testable, classes *à temps / en avance / en retard / faux / manqué* | Le principe et le vocabulaire ; le moteur est réécrit (éléments au lieu de hauteurs, pas d'ornements) |
| `metronomeClick.js` : clic Web Audio, subdivision des temps lents | Repris |
| `noteLog.js` : journal compact de chaque touche | Le format, pour le journal des coups que lit le journal du parent |
| `profiles.js`, `storage.js` : un espace de données par personne | Repris |
| Service worker, version estampillée, déploiement Pages avec préversions et file `queue: max` | Repris |
| `i18n.js`, `errorLog.js`, bouton de retour utilisateur | Repris quand le besoin arrive |
| Règle CSS : jamais de hauteur en `vh`/`dvh` | Appliquée dès le premier écran |
| OpenSheetMusicDisplay, MusicXML, doigtés, bibliothèque, Alpine pour la page de jeu, serveur et tests Ruby, charte graphique | **Non repris** |

## 9. Le journal du parent

Derrière un appui long (hors de portée d'un enfant pressé) :

- **Régularité :** calendrier des jours joués, série en cours, minutes par jour.
- **Progression :** étoiles par monde, tempo atteint par motif.
- **Le tempo :** part des coups à temps, et la tendance — *il presse* ou *il traîne* —
  par élément et par tempo.
- **Les deux mains :** dans les exercices à doigté imposé (droite-gauche-droite-gauche
  sur un même pad), la force et la ponctualité de chaque main. **Limite à connaître :**
  le kit ne dit pas quelle main a frappé ; hors de ces exercices, l'appli ne peut pas le
  savoir.
- **Les noms :** quels éléments sont trouvés du premier coup, lesquels sont encore
  confondus.

## 10. Licence et vie privée

- **Code : MIT**, comme Arabesque.
- **Illustrations, sons, voix, niveaux : CC BY-SA 4.0** — réutilisables, à condition de
  citer et de repartager à l'identique. Le **nom « Boomtchik » et les personnages comme
  marque** ne sont pas concédés.
- **Aucune donnée d'enfant** dans le dépôt, et rien ne quitte l'appareil. Pas de compte. Une
  exception : l'appli iOS, que seule la famille du premier joueur a, envoie chez elle
  son **carnet de séance**, ce qui est demandé et frappé, pour régler le jeu sur ce qui se
  passe vraiment (2 janvier 2027). À remplacer par un choix avant de la donner à d'autres.

## 11. Les étapes

1. **Le socle** — dépôt, licence, squelette statique, connexion MIDI avec profil de kit,
   mode sans batterie, premier personnage à l'écran qui réagit à un coup.
2. **Prototype jouable du niveau 1** — le monde 0 (jeu libre) et les défis 1 et 2 du
   monde 1 (« la rencontre », « tape sur… ») sur les trois premiers éléments puis les
   huit, avec voix, étoiles et fin de défi. Jouable dans Chrome sur ordinateur ou
   Android, kit branché en USB, et sans kit.
3. **L'enveloppe iOS**, pour jouer sur iPad ou iPhone en Bluetooth.
   Entre-temps, **la suite du monde 1** : à l'oreille, de mémoire, fort et doux.
4. **Le monde 2** — moteur de timing, les cinq défis : en place. Restent le réglage du
   retard, le tempo naturel et le concert.
5. **Le journal du parent**, la série de jours, la séance du jour.
6. **Le monde 3** — la grille et la portée : en place, avec son concert.
7. **Le monde 4** — le premier rythme : en place, avec son concert.
8. **Le monde 5** — le groupe : une première chanson en place, d'autres à venir.

## 12. À vérifier sur le vrai kit

À la première séance avec la batterie branchée, avant d'écrire le monde 2 :

- les numéros de note d'usine de chaque pad (y compris bord de cymbale et charleston
  ouvert/fermé/pied) ;
- la version du module (≥ 1.01 pour le MIDI sans fil) ;
- MIDI et audio Bluetooth **en même temps** par le BT-DUAL, et le retard réel de l'audio ;
- ~~le module joue-t-il bien les notes qu'on lui envoie ?~~ Oui (2 janvier 2027) ;
- le retard aller-retour du MIDI sans fil : les réglages donnent le décalage habituel du
  dernier défi en rythme. S'il est le même à chaque fois, le retirer avant de juger ;
- la force d'un coup doux et d'un coup fort de l'enfant (réglages, « force » de la
  dernière note reçue) ;
- l'étouffement des cymbales du TD-02K (envoie-t-il bien la pression polyphonique ?) ;
- Chrome sur Android voit-il le BT-DUAL en Bluetooth MIDI, ou faut-il le câble USB ?

## 13. Décisions prises (20 décembre 2026)

1. **Identité : la piste A**, « La bande à Boom et Tchik », la bande disposée comme le kit.
2. **Appareil : un iPad sur le pupitre.** L'enveloppe iOS (étape 3) passe donc juste
   après le prototype ; en attendant, l'iPad joue en touchant l'écran.
3. **Voix : générée** par Voxtral, une prise par réplique, versionnée.
4. **Licence : MIT** pour le code, **CC BY-SA 4.0** pour le reste, nom et personnages
   réservés.
5. **Pile : site statique sans build**, outillage Node seul.
6. **Domaine `boomtchik.app`** : à déposer avant la première mise en ligne.

Une retouche depuis les maquettes : la crash s'appelle **Pschitt** et non « Pschh ».
La voix de synthèse ne sait pas dire « Pschh » (elle sautait le mot), alors que
« pschitt » est une onomatopée du dictionnaire, qu'elle prononce et qu'un enfant répète.
