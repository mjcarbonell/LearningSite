const jokePacks = [
  {
    id: 'classic',
    name: 'Classic Giggles',
    unlockedBy: 0,
    description: 'Starter pack of kid-friendly one liners.',
    jokes: [
      {
        id: 'classic-1',
        setup: {
          it: 'Perché il libro di matematica era triste?',
          en: 'Why was the math book sad?',
        },
        punchline: {
          en: 'Because it had too many problems.',
          it: 'Perché aveva troppi problemi.',
        },
      },
      {
        id: 'classic-2',
        setup: {
          it: 'Perché la bicicletta è caduta?',
          en: 'Why did the bicycle fall over?',
        },
        punchline: {
          en: 'Because it was two tired.',
          it: 'Perché era troppo stanca.',
        },
      },
      {
        id: 'classic-3',
        setup: {
          it: 'Cosa ha detto il pomodoro all’insalata?',
          en: 'What did the tomato say to the salad?',
        },
        punchline: {
          en: 'Lettuce be friends!',
          it: 'Lasciamoci essere amici!',
        },
      },
      {
        id: 'classic-4',
        setup: {
          it: 'Perché l’arancia si è fermata in mezzo alla strada?',
          en: 'Why did the orange stop in the middle of the road?',
        },
        punchline: {
          en: 'Because it ran out of juice.',
          it: 'Perché aveva finito il succo.',
        },
      },
    ],
  },
  {
    id: 'animals',
    name: 'Animal Antics',
    unlockedBy: 30,
    description: 'Earn more laughs to unlock animal-themed silliness.',
    jokes: [
      {
        id: 'animals-1',
        setup: {
          it: 'Perché il gallo ha attraversato il parco giochi?',
          en: 'Why did the rooster cross the playground?',
        },
        punchline: {
          en: 'To get to the other slide.',
          it: 'Per arrivare all’altro scivolo.',
        },
      },
      {
        id: 'animals-2',
        setup: {
          it: 'Come chiami un cane mago?',
          en: 'What do you call a magical dog?',
        },
        punchline: {
          en: 'A labracadabrador.',
          it: 'Un labracadabrador.',
        },
      },
      {
        id: 'animals-3',
        setup: {
          it: 'Perché il pesce arrossì?',
          en: 'Why did the fish blush?',
        },
        punchline: {
          en: 'Because it saw the ocean’s bottom.',
          it: 'Perché ha visto il fondo dell’oceano.',
        },
      },
      {
        id: 'animals-4',
        setup: {
          it: 'Cosa ottieni combinando un serpente e una torta?',
          en: 'What do you get when you mix a snake and a pie?',
        },
        punchline: {
          en: 'A python.',
          it: 'Un pitone.',
        },
      },
    ],
  },
  {
    id: 'school',
    name: 'School Shenanigans',
    unlockedBy: 70,
    description: 'Top marks unlock the classroom comedy pack.',
    jokes: [
      {
        id: 'school-1',
        setup: {
          it: 'Perché lo studente ha mangiato i compiti?',
          en: 'Why did the student eat his homework?',
        },
        punchline: {
          en: 'Because the teacher said it was a piece of cake.',
          it: 'Perché la maestra ha detto che era una torta.',
        },
      },
      {
        id: 'school-2',
        setup: {
          it: 'Perché la penna è andata a scuola?',
          en: 'Why did the pen go to school?',
        },
        punchline: {
          en: 'To get a little brighter.',
          it: 'Per diventare un po’ più brillante.',
        },
      },
      {
        id: 'school-3',
        setup: {
          it: 'Cosa ha detto l’insegnante quando ha visto l’orologio ballare?',
          en: 'What did the teacher say when she saw the clock dancing?',
        },
        punchline: {
          en: 'Time to boogie.',
          it: 'È ora di ballare.',
        },
      },
      {
        id: 'school-4',
        setup: {
          it: 'Perché il gesso era felice?',
          en: 'Why was the chalk happy?',
        },
        punchline: {
          en: 'Because it felt so board.',
          it: 'Perché si sentiva così lavagna.',
        },
      },
    ],
  },
];

export default jokePacks;
