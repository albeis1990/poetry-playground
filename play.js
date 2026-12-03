const rhymes = [
  { word: 'moon', options: ['moth', 'spoon', 'star'], rhyme: 'spoon', sound: 'oon', line: 'The moon floated in my soup like a silver spoon.' },
  { word: 'hill', options: ['still', 'hand', 'bell'], rhyme: 'still', sound: 'ill', line: 'Up on the hill, even the wind was still.' },
  { word: 'feet', options: ['floor', 'fit', 'sweet'], rhyme: 'sweet', sound: 'eet', line: 'Cool grass tickled my feet. The air smelled sweet.' },
  { word: 'rain', options: ['ring', 'train', 'cloud'], rhyme: 'train', sound: 'ain', line: 'Rain chased the last train down the tracks.' },
  { word: 'bright', options: ['night', 'branch', 'star'], rhyme: 'night', sound: 'ight', line: 'One bright window blinked in the night.' },
  { word: 'glow', options: ['glass', 'blue', 'snow'], rhyme: 'snow', sound: 'oh', line: 'A lantern threw its glow across the snow.' },
  { word: 'snack', options: ['snap', 'track', 'shell'], rhyme: 'track', sound: 'ack', line: 'I carried my snack along the twisting track.' },
  { word: 'seed', options: ['weed', 'sand', 'bed'], rhyme: 'weed', sound: 'eed', line: 'I tucked a seed beside a little weed.' },
];

const scenes = [
  {
    noun: 'Rain',
    instruction: 'Build a line that helps a reader hear the rain.',
    first: 'Choose a sound word',
    second: 'Choose a place',
    verbs: ['taps', 'drums', 'hisses'],
    endings: ['on the window', 'across the roof', 'in the puddles'],
    next: 'Say your line aloud. What kind of rain does your sound word suggest?',
  },
  {
    noun: 'The scarf',
    instruction: 'Build a line that helps a reader imagine how a scarf feels.',
    first: 'Choose a touch word',
    second: 'Choose what it touches',
    verbs: ['tickles', 'scratches', 'warms'],
    endings: ['my chin', 'my neck', 'my cheeks'],
    next: 'Imagine wearing the scarf. Which word best fits how it feels?',
  },
  {
    noun: 'Light',
    instruction: 'Build a line that helps a reader picture the light.',
    first: 'Choose how the light looks',
    second: 'Choose where it falls',
    verbs: ['shimmers', 'flickers', 'glitters'],
    endings: ['over the pond', 'between the trees', 'on the wall'],
    next: 'Picture your line. How does your word make the light move or change?',
  },
];

const lineBreakExamples = [
  {
    words: 'At the window the rain stops',
    options: [
      { after: 3, word: 'window', effect: '“At the window” sets the scene. The next line tells us what happens.' },
      { after: 5, word: 'rain', effect: '“Stops” stands on its own. That short last line can make the ending feel sudden.' },
    ],
  },
  {
    words: 'I open my hand and a seed rolls out',
    options: [
      { after: 4, word: 'hand', effect: 'The first line leaves the hand open. The seed appears on the next line, like a small surprise.' },
      { after: 7, word: 'seed', effect: 'The seed is already in view. “Rolls out” gives its movement a line of its own.' },
    ],
  },
  {
    words: 'The wind carries a paper boat across the puddle',
    options: [
      { after: 3, word: 'carries', effect: 'Ending on “carries” leaves us wondering what the wind carries.' },
      { after: 6, word: 'boat', effect: 'The first line shows the little boat. The next line follows its journey.' },
    ],
  },
];

const gameNames = {
  rhyme: 'Rhyme Match',
  senses: 'Senses Builder',
  linebreak: 'Line Break Lab',
};

function make(tag, className, label) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (label) element.textContent = label;
  return element;
}

function button(label, className, action) {
  const control = make('button', className, label);
  control.type = 'button';
  control.addEventListener('click', action);
  return control;
}

function pressed(buttons, index) {
  buttons.forEach((control, position) => {
    control.setAttribute('aria-pressed', String(position === index));
  });
}

export function mountPlay(root, { onWrite, startGame = 'rhyme' } = {}) {
  const nav = make('div', 'play-nav');
  nav.setAttribute('role', 'group');
  nav.setAttribute('aria-label', 'Choose a poetry game');
  const panel = make('div', 'play-panel');
  const rhymeState = { round: 0, selected: null };
  const sensesState = { round: 0, chosen: [-1, -1] };
  const breakState = { round: 0, selected: 0 };
  const gameButtons = Object.entries(gameNames).map(([name, title]) => (
    button(title, 'play-game-button', () => selectGame(name))
  ));

  nav.append(...gameButtons);
  root.replaceChildren(nav, panel);

  function roundView(instruction) {
    const prompt = make('p', 'play-prompt', instruction);
    prompt.tabIndex = -1;
    const feedback = make('p', 'play-feedback');
    feedback.setAttribute('role', 'status');
    const actions = make('div', 'play-actions');
    return { prompt, feedback, actions };
  }

  function nextRound(actions, label, changeRound) {
    actions.append(button(label, 'button button-secondary', () => {
      const nextPrompt = changeRound();
      nextPrompt.focus();
    }));
  }

  function offerLine(actions, label, getLine) {
    if (!onWrite) return;
    const write = button(label, 'button', () => onWrite(getLine()));
    actions.append(write);
    return write;
  }

  function renderRhyme() {
    const { word, options, rhyme, sound, line } = rhymes[rhymeState.round];
    const { prompt, feedback, actions } = roundView('Say the words. Which one ends in the same sound as ');
    prompt.append(make('strong', 'play-word', word), '?');
    const choices = make('div', 'play-choices');
    choices.setAttribute('role', 'group');
    choices.setAttribute('aria-label', `Choose the word that rhymes with ${word}`);
    const buttons = options.map((option, index) => button(option, 'play-choice', () => {
      rhymeState.selected = index;
      update();
    }));

    function update() {
      pressed(buttons, rhymeState.selected);
      const selected = options[rhymeState.selected];
      feedback.textContent = selected === rhyme
        ? `Yes! Say “${word}” and “${rhyme}.” Both end with the same “${sound}” sound.`
        : selected
          ? `Say “${word}” and “${selected}” slowly. Their ending sounds are different. Try another word.`
          : 'Tip: Listen from the vowel sound to the end of each word.';
    }

    choices.append(...buttons);
    nextRound(actions, 'Try another rhyme', () => {
      rhymeState.round = (rhymeState.round + 1) % rhymes.length;
      rhymeState.selected = null;
      return renderRhyme();
    });
    offerLine(actions, 'Try rhyme in a poem', () => line);
    panel.replaceChildren(prompt, choices, feedback, actions);
    update();
    return prompt;
  }

  function renderSenses() {
    const scene = scenes[sensesState.round];
    const { prompt, feedback, actions } = roundView(scene.instruction);
    const fields = make('div', 'play-senses');
    const preview = make('p', 'play-preview');

    const buttonGroups = [scene.verbs, scene.endings].map((words, group) => {
      const fieldset = make('fieldset', 'play-fieldset');
      const choices = make('div', 'play-choices');
      const buttons = words.map((word, index) => button(word, 'play-choice', () => {
        sensesState.chosen[group] = index;
        update();
      }));
      choices.append(...buttons);
      fieldset.append(make('legend', '', group === 0 ? scene.first : scene.second), choices);
      fields.append(fieldset);
      return buttons;
    });

    function getLine() {
      const [verb, ending] = sensesState.chosen;
      return `${scene.noun} ${scene.verbs[verb] ?? '…'} ${scene.endings[ending] ?? '…'}${ending < 0 ? '' : '.'}`;
    }

    function update() {
      buttonGroups.forEach((buttons, index) => pressed(buttons, sensesState.chosen[index]));
      preview.textContent = getLine();
      const [verb, ending] = sensesState.chosen;
      if (write) write.disabled = verb < 0 || ending < 0;
      if (verb >= 0 && ending >= 0) {
        feedback.textContent = `${getLine()} ${scene.next}`;
      } else if (verb >= 0 || ending >= 0) {
        feedback.textContent = `${getLine()} Pick a word or phrase for the other part.`;
      } else {
        feedback.textContent = 'Try one choice from each group. Change either one to see what happens.';
      }
    }

    nextRound(actions, 'Try another scene', () => {
      sensesState.round = (sensesState.round + 1) % scenes.length;
      sensesState.chosen = [-1, -1];
      return renderSenses();
    });
    const write = offerLine(actions, 'Take this idea to Write', getLine);
    panel.replaceChildren(prompt, fields, preview, feedback, actions);
    update();
    return prompt;
  }

  function renderBreaks() {
    const { words, options } = lineBreakExamples[breakState.round];
    const parts = words.split(' ');
    const { prompt, feedback, actions } = roundView('Move the line break, then read both versions aloud. What changes?');
    const choices = make('div', 'play-choices');
    choices.setAttribute('role', 'group');
    choices.setAttribute('aria-label', 'Choose where to put the line break');
    const preview = make('p', 'play-preview');
    const buttons = options.map((option, index) => button(`After “${option.word}”`, 'play-choice', () => {
      breakState.selected = index;
      update();
    }));

    function getLine() {
      const { after } = options[breakState.selected];
      return `${parts.slice(0, after).join(' ')}\n${parts.slice(after).join(' ')}`;
    }

    function update() {
      pressed(buttons, breakState.selected);
      preview.replaceChildren(...getLine().split('\n').flatMap((line, index) => (
        index === 0 ? [line] : [document.createElement('br'), line]
      )));
      feedback.textContent = options[breakState.selected].effect;
    }

    choices.append(...buttons);
    nextRound(actions, 'Try another poem', () => {
      breakState.round = (breakState.round + 1) % lineBreakExamples.length;
      breakState.selected = 0;
      return renderBreaks();
    });
    offerLine(actions, 'Take this idea to Write', getLine);
    panel.replaceChildren(prompt, choices, preview, feedback, actions);
    update();
    return prompt;
  }

  function selectGame(name) {
    const index = Object.keys(gameNames).indexOf(name);
    if (index < 0) return;
    pressed(gameButtons, index);
    const games = { rhyme: renderRhyme, senses: renderSenses, linebreak: renderBreaks };
    games[name]();
  }

  selectGame(Object.hasOwn(gameNames, startGame) ? startGame : 'rhyme');
  return { selectGame };
}
