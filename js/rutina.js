const RUTINA_DATA = {
  dia1: {
    numero: "Día 1",
    diaSemana: "Lunes",
    titulo: "Empuje",
    subtitulo: "Pecho, Hombros y Tríceps",
    tiempoEstimado: "45–50 min",
    calentamiento: {
      titulo: "5 min Cardio + Aproximación",
      detalle: "5 minutos en bicicleta fija, escaladora o cinta inclinada a ritmo moderado + 1 o 2 series livianas del primer press."
    },
    ejercicios: [
      {
        id: "d1-e1",
        nombre: "Press inclinado con mancuernas o Smith",
        musculo: "Pectoral superior · Deltoide anterior",
        series: "3 series × 8 reps",
        descanso: "60–90s",
        gif: "", // Pegá acá la URL externa del GIF si querés reemplazar el local
        localImg: "img/Press Inclinado Mancuernas.gif"
      },
      {
        id: "d1-e2",
        nombre: "Press plano en Smith o máquina convergente",
        musculo: "Pectoral medio · Tríceps",
        series: "3 series × 8 reps",
        descanso: "60s",
        gif: "",
        localImg: "img/Press Plano en Smith.gif"
      },
      {
        id: "d1-e3",
        nombre: "Apertura en máquina (Peck Deck)",
        musculo: "Pectoral · Aislamiento",
        series: "3 series × 8 reps",
        descanso: "60s",
        gif: "",
        localImg: "img/Apertura en Maquina.gif"
      },
      {
        id: "d1-e4",
        nombre: "Press militar sentado",
        musculo: "Deltoide anterior y medio",
        series: "3 series × 8 reps",
        descanso: "60s",
        gif: "",
        localImg: "img/Press Militar Sentado con Barra.gif"
      },
      {
        id: "d1-e5",
        nombre: "Vuelos laterales con mancuernas",
        musculo: "Deltoide lateral",
        series: "3 series × 8 reps",
        descanso: "60s",
        gif: "",
        localImg: "img/Vuelos laterales con mancuernas.gif"
      },
      {
        id: "d1-e6",
        nombre: "Extensión de tríceps en polea con soga",
        musculo: "Tríceps",
        series: "3 series × 8 reps",
        descanso: "60s",
        gif: "",
        localImg: "img/Curl de Tricep en Polea.gif"
      }
    ]
  },

  dia2: {
    numero: "Día 2",
    diaSemana: "Miércoles",
    titulo: "Tirón",
    subtitulo: "Espalda, Deltoide Posterior y Bíceps",
    tiempoEstimado: "45–50 min",
    calentamiento: {
      titulo: "5 min Cardio + Activación Escapular",
      detalle: "5 minutos en bicicleta fija o escaladora + 1 o 2 series livianas de dorsalera para activar escápulas."
    },
    ejercicios: [
      {
        id: "d2-e1",
        nombre: "Jalón al pecho en dorsalera",
        musculo: "Dorsal ancho · Amplitud",
        series: "3 series × 8 reps",
        descanso: "60–90s",
        gif: "",
        localImg: "img/Dorsalera.gif"
      },
      {
        id: "d2-e2",
        nombre: "Remo bajo en polea con triángulo",
        musculo: "Espalda media · Densidad",
        series: "3 series × 8 reps",
        descanso: "60s",
        gif: "",
        localImg: "img/Remo Bajo Triangulo.gif"
      },
      {
        id: "d2-e3",
        nombre: "Remo a un brazo con mancuerna",
        musculo: "Dorsal y romboides",
        series: "3 series × 8 reps",
        descanso: "60s",
        gif: "",
        localImg: "img/remo-con-mancuerna-a-un-brazo.gif"
      },
      {
        id: "d2-e4",
        nombre: "Pull-over en polea alta con soga",
        musculo: "Dorsales · Aislamiento",
        series: "3 series × 8 reps",
        descanso: "60s",
        gif: "",
        localImg: "img/Pull over en polea alta con soga.gif"
      },
      {
        id: "d2-e5",
        nombre: "Face Pull en polea o posteriores",
        musculo: "Deltoide posterior y trapecio",
        series: "3 series × 8 reps",
        descanso: "60s",
        gif: "",
        localImg: "img/Face Pull.gif"
      },
      {
        id: "d2-e6",
        nombre: "Curl de bíceps en banco Scott",
        musculo: "Bíceps",
        series: "3 series × 8 reps",
        descanso: "60s",
        gif: "",
        localImg: "img/Banco Scott barra w.webp"
      }
    ]
  },

  dia3: {
    numero: "Día 3",
    diaSemana: "Viernes",
    titulo: "Piernas",
    subtitulo: "Cuádriceps, Isquiosurales y Gemelos",
    tiempoEstimado: "45–50 min",
    calentamiento: {
      titulo: "5 min Cardio + Movilidad de Cadera",
      detalle: "5 minutos en bicicleta fija o escaladora + 2 series de aproximación progresiva en sentadilla."
    },
    ejercicios: [
      {
        id: "d3-e1",
        nombre: "Sentadilla con barra libre",
        musculo: "Cuádriceps y glúteo",
        series: "3 series × 8 reps",
        descanso: "60–90s",
        gif: "",
        localImg: "img/Sentadilla barra libre.gif"
      },
      {
        id: "d3-e2",
        nombre: "Peso muerto rumano con mancuernas",
        musculo: "Isquiosurales y glúteo",
        series: "3 series × 8 reps",
        descanso: "60s",
        gif: "",
        localImg: "img/Peso muerto rumano con mancuernas.gif"
      },
      {
        id: "d3-e3",
        nombre: "Sillón de cuádriceps (Extensiones)",
        musculo: "Cuádriceps · Aislamiento",
        series: "3 series × 8 reps",
        descanso: "60s",
        gif: "",
        localImg: "img/Extension Cuadriceps.gif"
      },
      {
        id: "d3-e4",
        nombre: "Camilla de isquios",
        musculo: "Isquiosurales · Aislamiento",
        series: "3 series × 8 reps",
        descanso: "60s",
        gif: "",
        localImg: "img/Camilla de isquios.webp"
      },
      {
        id: "d3-e5",
        nombre: "Elevación de gemelos parado",
        musculo: "Gemelos",
        series: "3 series × 8 reps",
        descanso: "60s",
        gif: "",
        localImg: "img/Gemelos parado.gif"
      }
    ]
  },

  dia4: {
    numero: "Día 4",
    diaSemana: "Sáb / Dom · Extra",
    opcional: true,
    titulo: "Hombros & Brazos",
    subtitulo: "Refuerzo de Torso, Deltoides y Brazos",
    tiempoEstimado: "45 min",
    calentamiento: {
      titulo: "5 min Cardio + Movilidad Articular",
      detalle: "5 minutos en bicicleta o escaladora + rotaciones suaves de manguito rotador y codos."
    },
    ejercicios: [
      {
        id: "d4-e1",
        nombre: "Press inclinado con mancuernas",
        musculo: "Pectoral superior · Refuerzo",
        series: "3 series × 8 reps",
        descanso: "60s",
        gif: "",
        localImg: "img/Press Inclinado Mancuernas.gif"
      },
      {
        id: "d4-e2",
        nombre: "Dorsalera a una mano o agarre cerrado",
        musculo: "Dorsal y bíceps · Refuerzo",
        series: "3 series × 8 reps",
        descanso: "60s",
        gif: "",
        localImg: "img/Dorsalera a Una Mano.gif"
      },
      {
        id: "d4-e3",
        nombre: "Vuelos laterales con mancuernas",
        musculo: "Deltoide lateral",
        series: "3 series × 8 reps",
        descanso: "60s",
        gif: "",
        localImg: "img/Vuelos laterales con mancuernas.gif"
      },
      {
        id: "d4-e4",
        nombre: "Press francés con mancuernas",
        musculo: "Tríceps · Cabeza larga",
        series: "3 series × 8 reps",
        descanso: "60s",
        gif: "",
        localImg: "img/Press Frances con mancuernas.gif"
      },
      {
        id: "d4-e5",
        nombre: "Curl de bíceps martillo con soga",
        musculo: "Bíceps y braquial",
        series: "3 series × 8 reps",
        descanso: "60s",
        gif: "",
        localImg: "img/Curl de Bicep con Soga.gif"
      }
    ]
  }
};