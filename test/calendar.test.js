import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildCalendarIcs, DEFAULT_WEEK_DAYS, escapeIcsText, foldIcsLine } from '../public/data.js';

const NOW = new Date(2027, 0, 6, 10, 0, 0); // Wed 6 Jan 2027, local time

function build(overrides = {}) {
  return buildCalendarIcs({
    displayName: 'Test Runner, Jr.',
    weekDays: DEFAULT_WEEK_DAYS,
    struggleWindows: [
      { id: 'late', pingTime: '20:55', trapTime: '21:00', title: 'Late ping; test', preAction: 'Water, then bed', inMomentCue: 'x', enabled: true },
    ],
    targetRace: 'Pocantico Hills Half Marathon (Sat, Nov 13)',
    parkrunInfo: {
      startHour: 23,
      startMin: 30,
      registerUrl: 'https://example.org/register',
      events: [{ name: 'Test parkrun', location: 'Park Lane, London', coffee: 'Cafe, by the gate' }],
    },
    now: NOW,
    ...overrides,
  });
}

function unfold(ics) {
  return ics.replace(/\r\n /g, '');
}

test('every event has the required DTSTAMP (regression)', () => {
  const lines = unfold(build()).split('\r\n');
  const events = lines.filter((l) => l === 'BEGIN:VEVENT').length;
  const stamps = lines.filter((l) => l.startsWith('DTSTAMP:')).length;
  assert.ok(events > 0);
  assert.equal(stamps, events);
  assert.match(lines.find((l) => l.startsWith('DTSTAMP:')), /^DTSTAMP:\d{8}T\d{6}Z$/);
});

test('times never overflow: a 20:55 ping ends at 21:05 (regression: was "2065")', () => {
  const lines = unfold(build()).split('\r\n');
  const start = lines.findIndex((l) => l.startsWith('SUMMARY:Coach Ping: Late ping'));
  const block = lines.slice(start - 6, start + 1).join('\n');
  assert.match(block, /DTSTART:20270106T205500/);
  assert.match(block, /DTEND:20270106T210500/);
  for (const l of lines.filter((x) => /^DT(START|END):/.test(x))) {
    const [, hh, mm] = l.match(/T(\d\d)(\d\d)\d\d$/);
    assert.ok(Number(hh) < 24 && Number(mm) < 60, `bad time in ${l}`);
  }
});

test('parkrun ending after midnight rolls to the next day', () => {
  const lines = unfold(build()).split('\r\n');
  const i = lines.findIndex((l) => l.startsWith('SUMMARY:🌳 Test parkrun'));
  const block = lines.slice(i - 6, i).join('\n');
  assert.match(block, /DTSTART:20270109T233000/); // Saturday
  assert.match(block, /DTEND:20270110T003000/);
});

test('commas and semicolons in text are escaped', () => {
  const ics = unfold(build());
  assert.match(ics, /DESCRIPTION:Test Runner\\, Jr\./);
  assert.match(ics, /SUMMARY:Coach Ping: Late ping\\; test/);
  assert.match(ics, /LOCATION:Park Lane\\, London/);
});

test('no line is longer than 75 octets, and the file ends with CRLF', () => {
  const ics = build();
  for (const line of ics.split('\r\n')) {
    assert.ok(Buffer.byteLength(line, 'utf8') <= 75, `too long: ${line}`);
  }
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'));
});

test('escapeIcsText', () => {
  assert.equal(escapeIcsText('a,b;c\\d\ne'), 'a\\,b\\;c\\\\d\\ne');
  assert.equal(escapeIcsText(undefined), '');
});

test('foldIcsLine keeps short lines and folds long ones without splitting characters', () => {
  assert.equal(foldIcsLine('SUMMARY:short'), 'SUMMARY:short');
  const long = `DESCRIPTION:${'☕'.repeat(40)}`;
  const folded = foldIcsLine(long);
  for (const part of folded.split('\r\n')) assert.ok(Buffer.byteLength(part) <= 75);
  assert.equal(folded.replace(/\r\n /g, ''), long);
});
