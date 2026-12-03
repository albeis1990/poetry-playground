import { mountPlay } from './play.js';
import { mountStudio } from './studio.js';

const poems = [
  {
    title: 'Rain Drums',
    form: 'Free verse',
    motif: '☂',
    lines: [
      'One drop taps',
      'the lid of the bin.',
      'Then the whole sky',
      'drums',
      'on every roof at once.',
    ],
    question: 'Why does “drums” get a line of its own?',
    reveal: 'A line break is where one line ends and the next begins. Putting “drums” on a line of its own draws your eye to the word. Read it aloud and try a short pause before you say it.',
    revision: 'Move “drums” to the end of the previous line. Read both versions aloud. Where does the rain sound louder to you?',
    game: 'linebreak',
    action: 'Try the Line Break Lab',
  },
  {
    title: 'After the Rain',
    form: 'Acrostic',
    motif: '❋',
    lines: [
      'Pigeons peck crumbs by the gate.',
      'A swing squeaks into the sky.',
      'Rainwater glitters on the slide.',
      'Kids race the shadows home.',
    ],
    initials: true,
    question: 'Which words let you hear the park?',
    reveal: '“A swing squeaks” lets you imagine a sound. Poets can use words to help you see, hear, smell, taste, or feel a scene. An acrostic also spells a word with its first letters. Read the large letters from top to bottom.',
    revision: 'Swap in a sight or sound from a park you know. Keep the first letter of that line.',
    game: 'senses',
    action: 'Try Senses Builder',
  },
  {
    title: 'On a Foggy Morning',
    form: 'Haiku',
    motif: '☁',
    lines: [
      'Fog hides the school gate',
      'A bike bell rings down the lane',
      'A red scarf floats past',
    ],
    question: 'What do you hear before you see the scarf?',
    reveal: 'You hear the bike bell before you see the scarf. Those two small details capture a moment. This English example has five syllables in the first line, seven in the second, and five in the last.',
    revision: 'Replace the scarf with another detail you might see through the fog. Read your new last line aloud.',
    game: 'senses',
    action: 'Try Senses Builder',
  },
  {
    title: 'The Puddle Race',
    form: 'Rhyming poem',
    motif: '✧',
    lines: [
      'My yellow boots are tied up tight.',
      'A puddle catches morning light.',
      'I jump. The silver sky breaks free.',
      'Two little waves run back to me.',
    ],
    question: 'Which words sound alike at the ends of lines?',
    reveal: 'Say “tight” and “light,” then “free” and “me.” Each pair ends with the same sound, so those words rhyme. Notice how the pairs can have different spellings.',
    revision: 'Try saying “tree” instead of “me.” It still rhymes with “free.” How does it change what happens in the poem?',
    game: 'rhyme',
    action: 'Try Rhyme Match',
  },
];

const screens = new Map(
  [...document.querySelectorAll('[data-screen]')].map((screen) => [screen.dataset.screen, screen]),
);
const studio = mountStudio(document.querySelector('#studio-root'));
const play = mountPlay(document.querySelector('#play-root'), {
  onWrite(line) {
    if (line) studio.useLine(line);
    navigate('write');
  },
});

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function mountReading(root) {
  const booklist = makeElement('div', 'reading-picker');
  booklist.setAttribute('role', 'group');
  booklist.setAttribute('aria-label', 'Choose a poem');
  const content = makeElement('div', 'reading-layout');
  content.id = 'reading-page';

  const buttons = poems.map((poem, index) => {
    const button = makeElement('button', 'reading-choice', poem.title);
    button.type = 'button';
    button.setAttribute('aria-controls', content.id);
    button.addEventListener('click', () => showPoem(index));
    booklist.append(button);
    return button;
  });
  root.append(booklist, content);

  function showPoem(index) {
    const poem = poems[index];
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    const paper = makeElement('article', 'reading-paper');
    const motif = makeElement('span', 'reading-motif', poem.motif);
    motif.setAttribute('aria-hidden', 'true');
    const poemTitle = makeElement('h2', 'reading-title', poem.title);
    poemTitle.id = 'selected-poem-title';
    paper.setAttribute('aria-labelledby', poemTitle.id);
    paper.append(makeElement('p', 'reading-form', poem.form), poemTitle, motif);

    const verse = makeElement('p', 'reading-verse');
    poem.lines.forEach((line, lineIndex) => {
      if (poem.initials) {
        verse.append(makeElement('span', 'poem-acrostic-line', line));
      } else {
        if (lineIndex) verse.append(document.createElement('br'));
        verse.append(line);
      }
    });
    paper.append(verse);

    const note = makeElement('div', 'reading-notes');
    const details = makeElement('details', 'reading-discovery');
    details.append(
      makeElement('summary', '', poem.question),
      makeElement('p', '', poem.reveal),
    );
    const revision = makeElement('div', 'reading-revision');
    revision.append(makeElement('h3', '', 'Try it aloud'), makeElement('p', '', poem.revision));
    const action = makeElement('button', 'button', poem.action);
    action.type = 'button';
    action.addEventListener('click', () => {
      play.selectGame(poem.game);
      navigate('play');
    });
    note.append(makeElement('h2', '', 'Look a little closer'), details, revision, action);
    content.replaceChildren(paper, note);
  }
  showPoem(0);
}

function routeName() {
  const hash = window.location.hash.slice(1);
  return screens.has(hash) ? hash : 'home';
}

function showScreen(name, focusHeading = true) {
  for (const [id, screen] of screens) screen.hidden = id !== name;
  for (const link of document.querySelectorAll('.nav-link')) {
    if (link.hash === `#${name}`) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  document.title = name === 'home'
    ? 'Poetry Playground'
    : `${screens.get(name).querySelector('h1').textContent} · Poetry Playground`;
  if (focusHeading) {
    screens.get(name).querySelector('h1').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

function navigate(name) {
  if (window.location.hash !== `#${name}`) history.pushState(null, '', `#${name}`);
  showScreen(name);
}

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const name = link.hash.slice(1);
  if (name === 'main') {
    event.preventDefault();
    document.querySelector('#main').focus();
    return;
  }
  if (!screens.has(name)) return;
  event.preventDefault();
  navigate(name);
});
window.addEventListener('hashchange', () => showScreen(routeName()));

mountReading(document.querySelector('#reading-root'));
showScreen(routeName(), false);
