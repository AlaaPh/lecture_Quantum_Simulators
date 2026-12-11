// All parts of the workbook, grouped by the exercise they belong to. The order is the order of the course.
// A group is { id, title, about, demo, notes, parts }: demo is the interactive page of that exercise, if there is one,
// and notes its notes for the students as a PDF (source in notes/, built by tools/make_notes.sh).
import { three } from './three.js';
import { chain } from './chain.js';
import { rk } from './rk.js';
import { beam } from './beam.js';
import { ssh } from './ssh.js';
import { kspace } from './kspace.js';
import { zak } from './zak.js';
import { zakcode } from './zakcode.js';
import { onsite } from './onsite.js';
import { pump } from './pump.js';
import { chern } from './chern.js';
import { glass } from './glass.js';
import { guide } from './guide.js';
import { coupler } from './coupler.js';
import { sshbpm } from './sshbpm.js';
import { round } from './round.js';

export const GROUPS = [
  { id: 'ex1', title: 'Exercise 1', about: 'the state, the matrix H and the chain', demo: 'index.html', parts: [three, chain] },
  { id: 'ex2', title: 'Exercise 2', about: 'moving the light, and the SSH chain', demo: 'exercise2.html', parts: [rk, beam, ssh] },
  { id: 'ex3', title: 'Exercise 3', about: 'the SSH chain in k-space', demo: 'exercise3.html', parts: [kspace, zak, zakcode, onsite] },
  { id: 'ex4', title: 'Exercise 4', about: 'Thouless pump and Chern number', demo: null, parts: [pump, chern] },
  { id: 'ex5', title: 'Exercise 5', about: 'beam propagation: from the wave equation to the SSH chain', demo: null, notes: 'notes/exercise5_bpm.pdf', parts: [glass, guide, coupler, sshbpm, round] },
];
export const PARTS = GROUPS.flatMap((g) => g.parts);
export const groupOf = (part) => GROUPS.find((g) => g.parts.includes(part));
export const questions = (part) => part.steps.filter((s) => s.type !== 'info').length;
export const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
