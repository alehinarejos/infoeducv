export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface PracticalGuide {
  slug: string;
  badge: string;
  title: string;
  metaTitle: string;
  description: string;
  readingTime: string;
  updatedAt: string;
  sections: GuideSection[];
  relatedLinks: { label: string; href: string }[];
}

export const PRACTICAL_GUIDES: PracticalGuide[] = [
  {
    slug: 'admision-escolar-telematricula-gva',
    badge: 'Admisión y Matrícula GVA',
    title: 'Admisión Escolar y Telematricula.es en la Comunitat Valenciana: Guía Paso a Paso',
    metaTitle: 'Telematricula.es GVA: Guía de Admisión Escolar, Fechas y Solicitud',
    description:
      'Todo lo que necesitas saber para solicitar plaza en colegios públicos y concertados, ESO, Bachillerato y FP en la Comunitat Valenciana a través de adminova.gva.es (Telematricula).',
    readingTime: '6 min de lectura',
    updatedAt: '2026-12-01',
    sections: [
      {
        heading: '1. ¿Qué centros participan en el proceso de admisión de Telematricula (Adminova)?',
        paragraphs: [
          'En la Comunitat Valenciana, todos los centros públicos (CEIP, IES, CIPFP y Escuelas Infantiles de la Generalitat) y los centros privados concertados gestionan su admisión anual mediante un único procedimiento telemático centralizado por la Conselleria d’Educació (conocido como Telematricula.es / Adminova).',
          'Los colegios y centros de Formación Profesional estrictamente privados gestionan su reserva de plaza de forma directa en sus propias secretarías durante todo el año.',
        ],
      },
      {
        heading: '2. Fases habituales del calendario de admisión escolar',
        paragraphs: [
          'Aunque las fechas exactas se publican cada primavera en el Diari Oficial de la Generalitat Valenciana (DOGV), el proceso sigue siempre una secuencia ordenada por etapas educativas:',
        ],
        bullets: [
          'Publicación de vacantes provisionales y áreas de influencia de cada municipio o distrito escolar.',
          'Obtención de la «Clave de Admisión» electrónica mediante DNI/NIE, certificado digital o Cl@ve.',
          'Presentación telemática de solicitudes para Educación Infantil y Primaria (habitualmente en mayo).',
          'Presentación telemática para ESO y Bachillerato (segunda mitad de mayo) y Ciclos Formativos de FP (finales de mayo / junio).',
          'Listas provisionales de admitidos, plazo de reclamaciones, listas definitivas y formalización de matrícula presencial o telemática.',
        ],
      },
      {
        heading: '3. Cómo preparar tu lista de centros preferentes con éxito',
        paragraphs: [
          'El sistema permite ordenar hasta 10 opciones de colegios o institutos por orden real de preferencia. Es fundamental anotar el código oficial de 8 dígitos de cada centro (por ejemplo, 46012345 en Valencia, 03012345 en Alicante o 12012345 en Castellón), disponible en cada ficha de InfoEdu CV.',
          'Recomendamos incluir siempre varias alternativas dentro de tu área de influencia o municipio limítrofe para evitar asignaciones de oficio en caso de empate o alta demanda en tu primera opción.',
        ],
      },
      {
        heading: '4. Documentación que conviene revisar con antelación',
        paragraphs: [
          'Durante la solicitud telemática no suele ser necesario adjuntar PDFs gracias a la verificación automática entre administraciones, salvo circunstancias específicas que deberás acreditar en el momento de formalizar la matrícula:',
        ],
        bullets: [
          'Empadronamiento familiar actualizado o contrato laboral que acredite domicilio del puesto de trabajo.',
          'Existencia de hermanos o hermanas ya matriculados en el centro solicitado o en un centro adscrito.',
          'Título de familia numerosa, monoparental o certificado de discapacidad si aplica puntuación adicional.',
          'Requisito académico previo en el caso de Bachillerato y Ciclos de FP de Grado Medio o Superior.',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Calcular puntos del baremo escolar GVA', href: '/guias/baremo-puntos-colegios-gva' },
      { label: 'Colegios e Institutos en Valencia', href: '/provincia/valencia' },
      { label: 'Colegios e Institutos en Alicante', href: '/provincia/alicante' },
      { label: 'Colegios e Institutos en Castellón', href: '/provincia/castellon' },
    ],
  },
  {
    slug: 'baremo-puntos-colegios-gva',
    badge: 'Baremo y Puntuación',
    title: 'Cómo Funciona el Baremo de Puntos para Colegios e Institutos de la GVA',
    metaTitle: 'Baremo de Puntos Colegios GVA: Proximidad, Hermanos, Renta y Desempate',
    description:
      'Conoce cómo se calculan los puntos de admisión escolar en Valencia, Alicante y Castellón: hermanos en el centro, distrito único o área de influencia, renta familiar y criterios específicos.',
    readingTime: '5 min de lectura',
    updatedAt: '2026-12-01',
    sections: [
      {
        heading: '1. ¿Cuándo se aplica el baremo de puntos?',
        paragraphs: [
          'Si un colegio público, concertado o instituto tiene más plazas vacantes que solicitudes recibidas, todos los alumnos entran directamente sin necesidad de baremar. El baremo oficial entra en juego únicamente cuando la demanda supera a las vacantes ofertadas en un nivel concreto (especialmente frecuente en Infantil 3 años, 1.º de ESO y 1.º de Bachillerato).',
        ],
      },
      {
        heading: '2. Criterios prioritarios de puntuación en la Comunitat Valenciana',
        paragraphs: [
          'La normativa autonómica de admisión pondera factores familiares, geográficos y socioeconómicos para garantizar la conciliación y la cercanía escolar:',
        ],
        bullets: [
          'Hermanos/as matriculados en el centro: es el criterio de mayor peso individual para facilitar la conciliación familiar.',
          'Proximidad del domicilio familiar o laboral: puntúa máximo si el domicilio o lugar de trabajo de alguno de los progenitores se ubica en el área de influencia (o municipio con distrito único), y con puntuación intermedia en áreas limítrofes.',
          'Renta per cápita de la unidad familiar: tramos progresivos calculados automáticamente a partir de los datos tributarios.',
          'Progenitores trabajadores en el propio centro docente.',
        ],
      },
      {
        heading: '3. Criterios complementarios y circunstancias específicas',
        paragraphs: [
          'Además de los criterios generales, suman puntos adicionales las siguientes situaciones acreditadas oficialmente:',
        ],
        bullets: [
          'Condición legal de familia numerosa o familia monoparental (categoría general o especial).',
          'Discapacidad reconocida en el alumno/a, progenitores o hermanos/as.',
          'Parto múltiple, acogimiento familiar o condición de víctima de violencia de género o terrorismo.',
          'Circunstancia específica fijada de forma transparente por el consejo escolar o titularidad del centro (hasta 1 punto según convocatoria vigente).',
        ],
      },
      {
        heading: '4. Consejo práctico: utiliza la geolocalización antes de elegir',
        paragraphs: [
          'En ciudades divididas por distritos escolares (como València, Alacant, Castelló de la Plana o Elx) o municipios con área única, ubicar los colegios más cercanos a tu código postal marca la diferencia. Usa el botón «Mi ubicación» y el comparador de InfoEdu CV para guardar tus 4 mejores opciones y verificar su distancia real.',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Guía paso a paso de Telematricula.es', href: '/guias/admision-escolar-telematricula-gva' },
      { label: 'Abrir buscador por código postal y ubicación', href: '/' },
      { label: 'Ver centros en València capital', href: '/municipio/valencia' },
      { label: 'Ver centros en Alacant / Alicante', href: '/municipio/alacant' },
    ],
  },
  {
    slug: 'formacion-profesional-fp-comunitat-valenciana',
    badge: 'Orientación FP',
    title: 'Estudiar Formación Profesional (FP) en la Comunitat Valenciana: Grados, Acceso y Salidas',
    metaTitle: 'Guía FP Comunitat Valenciana: Grado Básico, Medio, Superior y FP Dual',
    description:
      'Guía práctica sobre la Formación Profesional en la Comunitat Valenciana: diferencias entre FP Básica, Grado Medio y Grado Superior, vías de acceso, cupos y familias con mayor empleabilidad.',
    readingTime: '7 min de lectura',
    updatedAt: '2026-12-01',
    sections: [
      {
        heading: '1. Estructura actual de la Formación Profesional (FP Dual)',
        paragraphs: [
          'Con el despliegue de la nueva Ley de Ordenación e Integración de la Formación Profesional, todos los ciclos formativos de Grado Básico, Grado Medio y Grado Superior en la Comunitat Valenciana incorporan formación práctica en empresa desde un enfoque dual (general o intensivo), aumentando notablemente la inserción laboral de los titulados.',
          'Actualmente más de 460 institutos (IES), Centros Integrados Públicos de FP (CIPFP) y centros privados/concertados imparten más de 210 titulaciones oficiales agrupadas en 26 familias profesionales.',
        ],
      },
      {
        heading: '2. Requisitos de acceso según el grado',
        paragraphs: [
          'Cada nivel de FP cuenta con vías directas de acceso y pruebas específicas para quienes no disponen de la titulación previa:',
        ],
        bullets: [
          'Ciclos de Grado Básico (FP Básica): dirigidos a jóvenes de 15 a 17 años propuestos por el equipo docente tras cursar 3.º de ESO (o excepcionalmente 2.º de ESO). Permiten obtener el título de Graduado en ESO y de Técnico Básico.',
          'Ciclos de Grado Medio (Técnico): acceso directo con el título de Graduado en ESO, Título Profesional Básico o superando la prueba de acceso a Grado Medio (a partir de 17 años).',
          'Ciclos de Grado Superior (Técnico Superior): acceso directo con el título de Bachiller, un título de Técnico de Grado Medio, titulación universitaria o mediante prueba de acceso a Grado Superior (a partir de 19 años). Da acceso directo a la universidad.',
        ],
      },
      {
        heading: '3. Familias profesionales con mayor oferta y demanda en la Comunitat Valenciana',
        paragraphs: [
          'En las provincias de Valencia, Alicante y Castellón destacan por volumen de plazas e inserción laboral cinco grandes áreas: Informática y Comunicaciones (ciclos DAW, DAM, ASIR y SMR), Sanidad (TCAE, Laboratorio Clínico, Imagen para el Diagnóstico, Higiene Bucodental), Administración y Gestión (AF y GA), Electricidad/Automatización Industrial (ARI, IEA) y Comercio y Marketing.',
          'Además de los institutos públicos gratuitos (sujetos a nota media del expediente cuando hay alta demanda), existen numerosos centros concertados y privados autorizados por la GVA con modalidades presenciales y semipresenciales.',
        ],
      },
      {
        heading: '4. Cómo encontrar dónde estudiar tu ciclo exacto',
        paragraphs: [
          'En InfoEdu CV puedes escribir directamente las siglas de tu ciclo (por ejemplo, «DAW», «DAM», «TCAE», «ASIR» o «TEI») en el buscador principal o navegar por las 26 familias profesionales para comparar qué institutos públicos y centros privados lo imparten cerca de tu municipio.',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Explorar las 26 Familias Profesionales de FP', href: '/fp' },
      { label: 'FP Informática y Comunicaciones (DAW, DAM, ASIR)', href: '/fp/informatica-y-comunicaciones' },
      { label: 'FP Sanidad (TCAE, Laboratorio, Diagnóstico)', href: '/fp/sanidad' },
      { label: 'FP Administración y Gestión', href: '/fp/administracion-y-gestion' },
    ],
  },
];
