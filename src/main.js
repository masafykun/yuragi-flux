import './style.css';
import { Field } from './field.js';

const field = new Field(document.getElementById('c'));

const modeButtons = [...document.querySelectorAll('#modes button')];
const wordBtn = document.getElementById('word');

function selectMode(mode) {
  field.setMode(mode);
  modeButtons.forEach((b) => b.classList.toggle('is-active', b.dataset.mode === mode));
  wordBtn.hidden = mode !== 'morph';
}

modeButtons.forEach((b) => b.addEventListener('click', () => selectMode(b.dataset.mode)));
wordBtn.addEventListener('click', () => field.nextWord());
document.getElementById('palette').addEventListener('click', () => field.cyclePalette());

window.addEventListener('keydown', (e) => {
  if (e.key === '1') selectMode('flow');
  else if (e.key === '2') selectMode('constellation');
  else if (e.key === '3') selectMode('morph');
  else if (e.key === ' ') { e.preventDefault(); field.cyclePalette(); }
});

// Fade out the hint after first interaction.
const hint = document.querySelector('.sub');
window.addEventListener('pointerdown', () => hint && hint.classList.add('is-faded'), { once: true });
