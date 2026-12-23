// Pure game rules. Loaded by index.html.
const TEAM_SIZES = {
  5: [2, 3, 2, 3, 3],
  6: [2, 3, 4, 3, 4],
  7: [2, 3, 3, 4, 4],
  8: [3, 4, 4, 5, 5],
  9: [3, 4, 4, 5, 5],
  10: [3, 4, 4, 5, 5],
};

// Seats are array indexes, increasing clockwise. dir: 1 = clockwise, -1 = anti-clockwise.
function newGame(names, first, dir, roles = {}) {
  if (!TEAM_SIZES[names.length]) throw new Error('5-10 players');
  if (!(first in names) || (dir !== 1 && dir !== -1)) throw new Error('bad leader');
  return { names, first, dir, roles, proposals: 0, rejects: 0, phase: 'night', team: [], results: [], log: [], winner: null };
}

function finishNight(g) {
  if (g.phase !== 'night') throw new Error('not night');
  return { ...g, phase: 'team' };
}

// seat reached after moving `steps` places from `from` in direction `dir`
const seatAfter = (from, dir, steps, n) => (((from + dir * steps) % n) + n) % n;
const leader = g => seatAfter(g.first, g.dir, g.proposals, g.names.length);

const teamSize = (g, q = g.results.length) => TEAM_SIZES[g.names.length][q];
const failsNeeded = (g, q = g.results.length) => (g.names.length >= 7 && q === 3 ? 2 : 1);

function propose(g, team) {
  if (g.phase !== 'team' || new Set(team).size !== teamSize(g)) throw new Error('bad team');
  return { ...g, team: [...team], phase: 'vote' };
}

// votes: one boolean per seat, true = approve. A tie is a rejection.
function vote(g, votes) {
  if (g.phase !== 'vote' || votes.length !== g.names.length || !votes.every(v => typeof v === 'boolean')) throw new Error('bad votes');
  const approved = votes.filter(Boolean).length * 2 > votes.length;
  const entry = { quest: g.results.length, leader: leader(g), team: g.team, votes: [...votes], approved, fails: null };
  const next = { ...g, log: [...g.log, entry], proposals: g.proposals + 1 };
  if (approved) return { ...next, rejects: 0, phase: 'mission' };
  const rejects = g.rejects + 1;
  if (rejects === 5) return { ...next, rejects, team: [], phase: 'over', winner: 'evil' };
  return { ...next, rejects, team: [], phase: 'team' };
}

function mission(g, fails) {
  if (g.phase !== 'mission' || !Number.isInteger(fails) || fails < 0 || fails > g.team.length) throw new Error('bad fails');
  const results = [...g.results, fails < failsNeeded(g)];
  const log = [...g.log.slice(0, -1), { ...g.log[g.log.length - 1], fails }];
  const next = { ...g, results, log, team: [], phase: 'team' };
  if (results.filter(r => !r).length === 3) return { ...next, phase: 'over', winner: 'evil' };
  if (results.filter(r => r).length === 3) return { ...next, phase: 'assassin' };
  return next;
}

function assassinate(g, winner) {
  if (g.phase !== 'assassin' || !['good', 'evil'].includes(winner)) throw new Error('bad winner');
  return { ...g, phase: 'over', winner };
}