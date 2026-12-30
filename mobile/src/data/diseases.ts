import { DiseaseInfo, MangoClassId } from '../types';

export const CLASS_ORDER_DEFAULT: MangoClassId[] = [
  'Anthracnose',
  'Bacterial Canker',
  'Cutting Weevil',
  'Die Back',
  'Gall Midge',
  'Healthy',
  'Powdery Mildew',
  'Sooty Mould',
];

export const DISEASES: Record<MangoClassId, DiseaseInfo> = {
  Anthracnose: {
    id: 'Anthracnose',
    nameFr: 'Anthracnose',
    scientificName: 'Colletotrichum gloeosporioides',
    category: 'Champignon',
    severity: 'high',
    severityLabel: 'Sévère',
    shortDescription:
      'Maladie fongique très fréquente provoquant des taches noires irrégulières sur les feuilles, fleurs et fruits.',
    symptoms: [
      'Taches brun foncé à noires, irrégulières, parfois entourées d’un halo jaune.',
      'Fusion des lésions entraînant le dessèchement et la perforation du limbe.',
      'Jeunes pousses flétries et noircissement des extrémités par temps humide.',
    ],
    causes:
      'Champignon favorisé par les pluies, la rosée prolongée, une humidité élevée (>80 %) et un feuillage trop dense.',
    treatments: [
      'Tailler et détruire les feuilles et rameaux fortement atteints (ne pas composter).',
      'Appliquer un fongicide à base de cuivre (bouillie bordelaise) selon les doses homologuées.',
      'En cas d’attaque forte, consulter un technicien agricole pour un traitement fongicide adapté (ex. azoxystrobine ou mancozèbe).',
    ],
    prevention: [
      'Élaguer la couronne pour améliorer la circulation d’air et l’ensoleillement.',
      'Éviter l’irrigation par aspersion sur le feuillage, surtout en fin de journée.',
      'Maintenir le verger propre en ramassant les feuilles mortes infectées.',
    ],
    icon: 'flame-outline',
  },

  'Bacterial Canker': {
    id: 'Bacterial Canker',
    nameFr: 'Chancre bactérien',
    scientificName: 'Xanthomonas citri pv. mangiferaeindicae',
    category: 'Bactérie',
    severity: 'high',
    severityLabel: 'Sévère',
    shortDescription:
      'Infection bactérienne causant des lésions anguleuses noires sur les feuilles et des craquelures sur les rameaux.',
    symptoms: [
      'Petites taches huileuses anguleuses délimitées par les nervures, devenant noires.',
      'Présence possible d’un halo jaune vif autour des lésions et d’un exsudat gommeux.',
      'Sur les rameaux : fissures sombres (chancres) et affaiblissement de la branche.',
    ],
    causes:
      'Bactérie pénétrant par les blessures (vent, grêle, insectes, outils de taille non désinfectés) et propagée par les éclaboussures de pluie.',
    treatments: [
      'Retirer et brûler immédiatement les rameaux et feuilles infectés.',
      'Désinfecter les sécateurs entre chaque arbre (alcool à 70 % ou eau de Javel diluée).',
      'Appliquer des pulvérisations préventives à base d’hydroxyde ou d’oxychlorure de cuivre.',
    ],
    prevention: [
      'Installer des brise-vents pour limiter les blessures mécaniques sur les feuilles.',
      'Privilégier des plants greffés certifiés indemnes et des variétés tolérantes.',
      'Éviter de tailler par temps pluvieux ou très humide.',
    ],
    icon: 'warning-outline',
  },

  'Cutting Weevil': {
    id: 'Cutting Weevil',
    nameFr: 'Charançon coupe-feuilles',
    scientificName: 'Deporaus marginatus',
    category: 'Insecte',
    severity: 'medium',
    severityLabel: 'Modérée',
    shortDescription:
      'Coléoptère qui découpe net les jeunes feuilles tendres, ralentissant la croissance des nouvelles pousses.',
    symptoms: [
      'Découpe nette et droite de la jeune feuille, laissant souvent le pétiole nu.',
      'Rougissement ou brunissement de la partie sectionnée qui chute au sol.',
      'Présence possible de petits coléoptères sombres au niveau des jeunes pousses.',
    ],
    causes:
      'La femelle pond dans les jeunes feuilles molles puis sectionne le limbe à la base ; les larves se développent dans les feuilles tombées.',
    treatments: [
      'Ramasser et détruire rapidement les feuilles fraîchement coupées tombées au sol.',
      'Utiliser une lutte raisonnée (pièges ou pulvérisations ciblées recommandées localement) lors de la poussée foliaire.',
      'Privilégier les produits respectueux des pollinisateurs (éviter de traiter en pleine floraison).',
    ],
    prevention: [
      'Surveiller les arbres dès l’apparition des nouvelles pousses tendres.',
      'Travailler légèrement le sol sous la canopée pour exposer les nymphes.',
      'Favoriser les auxiliaires naturels (oiseaux, insectes prédateurs).',
    ],
    icon: 'bug-outline',
  },

  'Die Back': {
    id: 'Die Back',
    nameFr: 'Dépérissement (Die Back)',
    scientificName: 'Lasiodiplodia theobromae',
    category: 'Champignon',
    severity: 'high',
    severityLabel: 'Sévère',
    shortDescription:
      'Dessèchement progressif des feuilles et des rameaux partant de l’extrémité vers le tronc.',
    symptoms: [
      'Brunissement et enroulement des feuilles en commençant par la pointe et les bords.',
      'Rameaux qui sèchent et noircissent depuis l’extrémité (descente vers la base).',
      'Fissures d’écorce et parfois exsudat brunâtre sur le bois atteint.',
    ],
    causes:
      'Champignon opportuniste qui s’installe sur des arbres stressés (sécheresse, blessures, sol mal drainé, carences).',
    treatments: [
      'Tailler les branches sèches 10 à 15 cm en dessous de la zone nécrosée jusqu’au bois sain.',
      'Désinfecter les outils et appliquer un mastic fongicide ou une pâte cuprique sur les plaies.',
      'Corriger l’irrigation et la fertilisation pour réduire le stress de l’arbre.',
    ],
    prevention: [
      'Assurer un arrosage régulier en période sèche et un bon drainage en saison des pluies.',
      'Éviter les blessures sur le tronc et les grosses branches.',
      'Apporter une fumure équilibrée (compost, potassium, oligo-éléments).',
    ],
    icon: 'trending-down-outline',
  },

  'Gall Midge': {
    id: 'Gall Midge',
    nameFr: 'Cécidomyie des feuilles',
    scientificName: 'Procontarinia matteiana',
    category: 'Insecte',
    severity: 'medium',
    severityLabel: 'Modérée',
    shortDescription:
      'Petit moucheron dont les larves créent des boursouflures (galles) verruqueuses sur le feuillage.',
    symptoms: [
      'Petites bosses circulaires (galles) vert clair, jaunes ou brunâtres sur la feuille.',
      'Déformation et perforation des feuilles lorsque les larves émergent.',
      'Chute prématurée du feuillage en cas de forte infestation.',
    ],
    causes:
      'Larves se développant à l’intérieur des tissus des jeunes feuilles après la ponte des femelles adultes.',
    treatments: [
      'Éliminer les jeunes pousses très touchées avant la sortie des adultes.',
      'Poser des pièges collants jaunes pour suivre la présence des insectes adultes.',
      'En forte infestation, demander conseil pour un traitement autorisé (ex. huile de neem ou insecticide ciblé au stade jeune feuille).',
    ],
    prevention: [
      'Maintenir une canopée aérée et bien éclairée.',
      'Inspecter régulièrement les jeunes pousses après les premières pluies.',
      'Éviter les excès d’engrais azotés qui multiplient les pousses tendres vulnérables.',
    ],
    icon: 'radio-button-on-outline',
  },

  Healthy: {
    id: 'Healthy',
    nameFr: 'Feuille saine',
    scientificName: 'Mangifera indica',
    category: 'Saine',
    severity: 'healthy',
    severityLabel: 'Saine',
    shortDescription:
      'Aucun symptôme visible de maladie ou de ravageur majeur. La feuille présente une coloration homogène.',
    symptoms: [
      'Limbe vert uniforme, lisse et ferme sans taches ni boursouflures.',
      'Nervures nettes, sans halo jaune, ni poudre blanche, ni dépôt noir.',
      'Bords intacts sans découpe ni dessèchement.',
    ],
    causes: 'Bon état phytosanitaire général et bonnes conditions culturales.',
    treatments: [
      'Aucun traitement nécessaire.',
      'Continuer la surveillance régulière (1 fois toutes les 2 semaines en saison humide).',
    ],
    prevention: [
      'Conserver un arrosage adapté et une bonne aération de la couronne.',
      'Maintenir le sol paillé et propre au pied de l’arbre.',
      'Désinfecter les outils avant toute taille d’entretien.',
    ],
    icon: 'checkmark-circle-outline',
  },

  'Powdery Mildew': {
    id: 'Powdery Mildew',
    nameFr: 'Oïdium (blanc)',
    scientificName: 'Oidium mangiferae',
    category: 'Champignon',
    severity: 'medium',
    severityLabel: 'Modérée',
    shortDescription:
      'Champignon formant un feutrage poudreux blanchâtre à grisâtre sur les jeunes feuilles et fleurs.',
    symptoms: [
      'Poudre blanche ou grisâtre visible à la surface des feuilles, surtout jeunes pousses et inflorescences.',
      'Enroulement, jaunissement puis brunissement et chute des jeunes feuilles.',
      'Baisse importante de la nouaison si les fleurs sont atteintes.',
    ],
    causes:
      'Favorisé par des températures douces (20–28 °C), des nuits fraîches et humides suivies de journées sèches et venteuses.',
    treatments: [
      'Appliquer du soufre mouillable (éviter en forte chaleur >30 °C pour ne pas brûler le feuillage).',
      'Des pulvérisations de bicarbonate de potassium ou d’huile horticole légère peuvent limiter les foyers débutants.',
      'En cas d’attaque étendue sur floraison, utiliser un fongicide homologué recommandé localement.',
    ],
    prevention: [
      'Tailler pour éviter les zones ombragées et confinées dans le houppier.',
      'Surveiller activement dès le début de la floraison et du débourrement.',
      'Limiter les excès d’azote qui produisent un feuillage trop sensible.',
    ],
    icon: 'snow-outline',
  },

  'Sooty Mould': {
    id: 'Sooty Mould',
    nameFr: 'Fumagine',
    scientificName: 'Capnodium / Meliola spp.',
    category: 'Champignon',
    severity: 'low',
    severityLabel: 'Faible à modérée',
    shortDescription:
      'Dépôt noir velouté ressemblant à de la suie qui réduit la photosynthèse de la feuille.',
    symptoms: [
      'Couche noire poudreuse ou croûteuse sur la face supérieure des feuilles.',
      'La pellicule part légèrement au frottement sans nécrose directe du tissu dessous.',
      'Présence quasi systématique d’insectes suceurs (cochenilles, pucerons, cicadelles) et de miellat collant.',
    ],
    causes:
      'Champignon superficiel qui se nourrit du miellat sucré sécrété par des insectes piqueurs-suceurs.',
    treatments: [
      'Traiter en priorité la cause : cochenilles, pucerons ou aleurodes (ex. savon noir dilué ou huile horticole/neem).',
      'Laver le feuillage à l’eau savonneuse douce (rincer légèrement) pour décoller la couche noire.',
      'Contrôler les fourmis qui protègent les insectes producteurs de miellat.',
    ],
    prevention: [
      'Inspecter le revers des feuilles pour détecter rapidement les insectes suceurs.',
      'Aérer le verger par une taille annuelle adaptée.',
      'Favoriser les coccinelles et autres prédateurs naturels.',
    ],
    icon: 'cloud-outline',
  },
};

export const DISEASE_LIST: DiseaseInfo[] = CLASS_ORDER_DEFAULT.map((id) => DISEASES[id]);
