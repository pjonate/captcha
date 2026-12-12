const processes = [
  {
    id: 'remote-support',
    number: '01',
    title: 'Analista de Soporte Técnico Remoto',
    department: 'Soporte técnico',
    applicantsCount: 2,
    autoRejections: 2,
    offer: 'Importante empresa de servicios busca Analista de Soporte Remoto. Requisitos: Contar con movilización propia (excluyente), residir en comunas del sector oriente o centro de la ciudad (excluyente), disponibilidad para llamadas telefónicas sorpresa, manejo avanzado de KPIs y stakeholders en entorno agile, y computador de última generación propio. Buscamos gente joven y dinámica.',
    auditFindings: [
      {
        category: 'Territorial',
        title: 'Comuna como requisito excluyente',
        detail: 'La residencia en una zona específica no demuestra la capacidad de realizar soporte remoto.',
      },
      {
        category: 'Socioeconómica',
        title: 'Movilización y computador propios',
        detail: 'Exigir recursos personales puede excluir postulantes por su situación económica. Evaluar si la empresa puede proveer el equipo.',
      },
      {
        category: 'Accesibilidad',
        title: 'Llamadas telefónicas sorpresa',
        detail: 'El contacto sin aviso puede penalizar preferencias de comunicación. Ofrecer alternativas escritas y coordinar las entrevistas.',
      },
      {
        category: 'Relevancia del cargo',
        title: 'Edad y jerga como filtros',
        detail: '“Gente joven y dinámica” alude a edad; “stakeholders” y “agile” deberían traducirse a tareas y competencias observables.',
      },
    ],
    candidates: [
      {
        id: 'camilo',
        name: 'Camilo',
        initials: 'CA',
        age: '29 años',
        email: '',
        role: 'Postulante · Soporte técnico',
        experience: 'Experiencia no informada',
        status: 'Descarte ATS a revisar',
        location: 'Coronel, Biobío',
        summary: 'Se postuló desde un teléfono móvil y solicita un formulario liviano. Pide que la empresa provea el computador de trabajo si es seleccionado.',
        cvSummary: 'Técnico de soporte TI con experiencia en atención de incidentes de hardware y software, soporte remoto y documentación de soluciones para usuarios.',
        educationHistory: [
          {
            title: 'Técnico de Nivel Superior en Conectividad y Redes',
            institution: 'CFT Lota Arauco',
            period: '2015–2017',
            detail: 'Formación en redes, sistemas operativos y soporte a usuarios.',
          },
        ],
        professionalHistory: [
          {
            title: 'Técnico de Soporte TI',
            company: 'Soporte Sur · Concepción',
            period: '2022–2025',
            details: [
              'Atendió solicitudes de soporte de hardware y software, registrando cada caso hasta su resolución.',
              'Asistió a usuarios de forma remota y documentó soluciones recurrentes.',
            ],
          },
          {
            title: 'Asistente de Mesa de Ayuda',
            company: 'Servicios Biobío · Coronel',
            period: '2019–2022',
            details: [
              'Realizó diagnóstico inicial de problemas de conectividad, cuentas y estaciones de trabajo.',
            ],
          },
        ],
        technicalSkills: ['Soporte remoto', 'Windows', 'Redes básicas', 'Gestión de tickets', 'Atención a usuarios'],
        auditLabel: 'Comuna y equipo propio',
        adjustmentRequest: 'Postulo desde teléfono móvil; requiero formulario liviano y que la empresa provea el computador de trabajo en caso de ser seleccionado.',
        atsReason: 'Descartado automáticamente por filtro geográfico (comuna) y falta de equipamiento propio.',
        shieldResponse: 'No descartar por comuna ni por no tener computador propio. Son condiciones que la organización puede revisar para un puesto remoto.',
        shieldActions: [
          'Mantener la candidatura y evaluar las competencias de soporte con los mismos criterios del resto.',
          'Ofrecer un formulario accesible desde móvil y confirmar si la empresa puede proporcionar el equipo.',
          'Definir disponibilidad horaria solo si es necesaria para las funciones del cargo.',
        ],
        avatarColor: 'avatar-blue',
      },
      {
        id: 'valeria',
        name: 'Valeria',
        initials: 'VA',
        age: '41 años',
        email: '',
        role: 'Postulante · Soporte técnico',
        experience: '8 años en soporte',
        status: 'Descarte ATS a revisar',
        location: 'Ubicación no informada',
        summary: 'Cuenta con ocho años de experiencia en soporte. Prefiere recibir instrucciones y realizar entrevistas por escrito, en lugar de atender llamadas inesperadas.',
        cvSummary: 'Especialista en soporte técnico con ocho años de experiencia en mesas de ayuda, resolución de incidentes y acompañamiento a usuarios en entornos de trabajo digitales.',
        educationHistory: [
          {
            title: 'Técnico de Nivel Superior en Redes y Soporte Computacional',
            institution: 'Instituto Profesional Santo Tomás',
            period: '2015–2017',
            detail: 'Estudios en redes, sistemas operativos y atención de incidentes.',
          },
          {
            title: 'Fundamentos de ITIL para soporte',
            institution: 'Formación continua',
            period: '2020',
            detail: 'Curso de gestión de solicitudes e incidentes de servicio.',
          },
        ],
        professionalHistory: [
          {
            title: 'Analista de Soporte Técnico Nivel 2',
            company: 'Servicios Digitales Andinos',
            period: '2022–2026',
            details: [
              'Resolvió incidentes escalados de aplicaciones y acceso, y coordinó seguimiento con equipos técnicos.',
              'Preparó guías de solución y acompañó a usuarios durante cambios de herramientas.',
            ],
          },
          {
            title: 'Agente de Mesa de Ayuda',
            company: 'Red de Atención Sur',
            period: '2018–2022',
            details: [
              'Atendió solicitudes de primer nivel, registró tickets y explicó soluciones de forma clara.',
            ],
          },
        ],
        technicalSkills: ['Soporte nivel 1 y 2', 'Gestión de incidentes', 'Sistemas operativos', 'Documentación', 'Atención a usuarios'],
        auditLabel: 'Preferencia de contacto',
        adjustmentRequest: 'Prefiero instrucciones y entrevistas por escrito (chat o correo electrónico) en lugar de llamadas telefónicas inesperadas.',
        atsReason: 'No responde contacto telefónico de pre-filtro.',
        shieldResponse: 'No interpretar la falta de respuesta a una llamada sorpresa como falta de interés o capacidad. No es necesario solicitar ni inferir un diagnóstico.',
        shieldActions: [
          'Contactar por correo o chat, y acordar previamente el canal y horario de entrevista.',
          'Evaluar su experiencia con los mismos criterios funcionales del puesto.',
          'Registrar la preferencia de comunicación solo para organizar el proceso.',
        ],
        avatarColor: 'avatar-lilac',
      },
    ],
  },
  {
    id: 'logistics',
    number: '02',
    title: 'Operario/a Logístico y Control de Inventario',
    department: 'Operaciones y logística',
    applicantsCount: 2,
    autoRejections: 2,
    offer: 'Buscamos Operario/a Logístico y Control de Inventario. Debe dominar ERP cloud, reporting ejecutivo y cross-functional workflows. Proceso de selección: test online con tiempo límite estricto de 10 minutos. Idealmente recién egresado con alta energía para turnos rotativos.',
    auditFindings: [
      {
        category: 'Sesgo etario',
        title: '“Recién egresado” y “alta energía”',
        detail: 'Estas expresiones pueden funcionar como filtros por edad. Sustituirlas por tareas, competencias y requisitos de turnos justificados.',
      },
      {
        category: 'Claridad',
        title: 'Jerga corporativa en los requisitos',
        detail: 'Explicar con lenguaje claro qué sistema de inventario se usa y qué tareas concretas se esperan.',
      },
      {
        category: 'Accesibilidad',
        title: 'Prueba de lectura con límite estricto',
        detail: 'Diez minutos pueden medir velocidad de lectura en vez de aptitud para el cargo. Prever tiempo adicional e instrucciones por pasos.',
      },
    ],
    candidates: [
      {
        id: 'hector',
        name: 'Don Héctor',
        initials: 'DH',
        age: '56 años',
        email: '',
        role: 'Postulante · Operaciones logísticas',
        experience: '15 años en bodega',
        status: 'Descarte ATS a revisar',
        location: 'Ubicación no informada',
        summary: 'Cuenta con quince años de experiencia en bodega. Solicita instrucciones en español claro, sin anglicismos y organizadas paso a paso.',
        cvSummary: 'Operario de bodega con quince años de experiencia en recepción, almacenamiento y control de inventario. Experto en mantener registros claros y apoyar el flujo diario de productos.',
        educationHistory: [
          {
            title: 'Enseñanza media completa',
            institution: 'Liceo Industrial de Talcahuano',
            period: '1984–1988',
            detail: 'Formación general y técnico-práctica.',
          },
          {
            title: 'Operaciones de bodega y control de inventario',
            institution: 'Capacitación laboral',
            period: '2012',
            detail: 'Curso de recepción, almacenamiento seguro y registro de existencias.',
          },
        ],
        professionalHistory: [
          {
            title: 'Encargado de Control de Inventario',
            company: 'Centro de Abastecimiento del Biobío',
            period: '2017–2026',
            details: [
              'Registró entradas y salidas, revisó diferencias de stock y participó en inventarios periódicos.',
              'Coordinó preparación de pedidos y orden de productos con el equipo de bodega.',
            ],
          },
          {
            title: 'Operario de Bodega',
            company: 'Distribuidora Costa Sur',
            period: '2011–2017',
            details: [
              'Realizó recepción, clasificación, almacenamiento y despacho de mercadería.',
            ],
          },
        ],
        technicalSkills: ['Control de inventario', 'Recepción y despacho', 'Preparación de pedidos', 'Registro de stock', 'Seguridad en bodega'],
        auditLabel: 'Lenguaje e instrucciones',
        adjustmentRequest: 'Requiero instrucciones en español claro sin anglicismos y paso a paso.',
        atsReason: 'Perfil no alineado con competencias digitales ni perfil etario del cargo.',
        shieldResponse: 'No usar la edad ni la familiaridad con jerga como sustitutos de las competencias del puesto. Su experiencia en bodega debe revisarse con criterios funcionales.',
        shieldActions: [
          'Reformular las instrucciones en español claro, con pasos breves y ejemplos.',
          'Evaluar tareas relevantes de inventario sin exigir dominio de términos corporativos.',
          'Identificar qué capacitación sobre el sistema de inventario ofrece la empresa.',
        ],
        avatarColor: 'avatar-peach',
      },
      {
        id: 'sofia',
        name: 'Sofía',
        initials: 'SO',
        age: '24 años',
        email: '',
        role: 'Postulante · Técnica en logística',
        experience: 'Técnica en logística',
        status: 'Descarte ATS a revisar',
        location: 'Ubicación no informada',
        summary: 'Técnica en logística. Solicita tiempo adicional en pruebas cronometradas y que las instrucciones se presenten en pasos cortos.',
        cvSummary: 'Técnica en logística con formación reciente y experiencia práctica en control de existencias, preparación de pedidos y uso de planillas para seguimiento de inventario.',
        educationHistory: [
          {
            title: 'Técnico de Nivel Superior en Logística',
            institution: 'INACAP',
            period: '2021–2023',
            detail: 'Formación en almacenamiento, inventarios, abastecimiento y distribución.',
          },
        ],
        professionalHistory: [
          {
            title: 'Asistente de Control de Inventario',
            company: 'Logística Puerto Norte',
            period: '2024–2026',
            details: [
              'Actualizó registros de stock y apoyó conteos cíclicos para detectar diferencias.',
              'Preparó pedidos y verificó productos contra órdenes de despacho.',
            ],
          },
          {
            title: 'Práctica Profesional en Operaciones',
            company: 'Centro de Distribución Regional',
            period: '2023',
            details: [
              'Apoyó tareas de recepción, etiquetado y ubicación de productos en bodega.',
            ],
          },
        ],
        technicalSkills: ['Control de inventario', 'Planillas de cálculo', 'Preparación de pedidos', 'Recepción de mercadería', 'Registro de datos'],
        auditLabel: 'Tiempo de evaluación',
        adjustmentRequest: 'Necesito 50 % de tiempo adicional en pruebas de lectura cronometradas e instrucciones divididas en pasos cortos.',
        atsReason: 'Puntaje insuficiente por respuestas incompletas dentro del límite de 10 minutos.',
        shieldResponse: 'No tomar el resultado de una prueba sin ajustes como medida concluyente de aptitud. No es necesario pedir ni inferir un diagnóstico.',
        shieldActions: [
          'Ofrecer el 50 % de tiempo adicional solicitado y dividir las instrucciones en pasos cortos.',
          'Revisar la prueba con las condiciones ajustadas antes de tomar una decisión.',
          'Asegurar que la evaluación mida tareas del cargo y no solo velocidad de lectura.',
        ],
        avatarColor: 'avatar-green',
      },
    ],
  },
]

export async function getRecruitmentProcesses() {
  return processes
}
