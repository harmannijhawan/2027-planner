import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays,
  buildMonthGrid,
  getCountdownTo2027,
  getDaysInMonth,
  getWeekdayOfDate,
  isLeapYear,
} from './calendar2027';

test('2027 calendar month lengths and leap year check are accurate', () => {
  assert.equal(isLeapYear(2027), false);
  assert.equal(isLeapYear(2028), true);
  assert.equal(getDaysInMonth(2027, 0), 31); // Jan
  assert.equal(getDaysInMonth(2027, 1), 28); // Feb
  assert.equal(getDaysInMonth(2027, 3), 30); // Apr
  assert.equal(getDaysInMonth(2027, 11), 31); // Dec
  assert.equal(getDaysInMonth(2028, 1), 29); // Feb leap year
});

test('2027 key dates fall on exact weekdays', () => {
  assert.equal(getWeekdayOfDate(2027, 0, 1), 5); // Jan 1, 2027 is Friday
  assert.equal(getWeekdayOfDate(2027, 1, 14), 0); // Feb 14, 2027 is Sunday
  assert.equal(getWeekdayOfDate(2027, 6, 4), 0); // Jul 4, 2027 is Sunday
  assert.equal(getWeekdayOfDate(2027, 9, 31), 0); // Oct 31, 2027 is Sunday
  assert.equal(getWeekdayOfDate(2027, 11, 25), 6); // Dec 25, 2027 is Saturday
  assert.equal(getWeekdayOfDate(2027, 11, 31), 5); // Dec 31, 2027 is Friday
});

test('buildMonthGrid aligns Monday and Sunday starts properly', () => {
  const monGrid = buildMonthGrid(2027, 0, 'monday');
  assert.equal(monGrid.length, 35);
  assert.equal(monGrid[0].dateKey, '2026-12-28'); // Monday
  assert.equal(monGrid[4].dateKey, '2027-01-01'); // Friday
  assert.equal(monGrid[34].dateKey, '2027-01-31'); // Sunday

  const sunGrid = buildMonthGrid(2027, 0, 'sunday');
  assert.equal(sunGrid.length, 42);
  assert.equal(sunGrid[0].dateKey, '2026-12-27'); // Sunday
  assert.equal(sunGrid[5].dateKey, '2027-01-01'); // Friday
});

test('addDays handles month and year boundaries cleanly', () => {
  assert.equal(addDays('2027-01-31', 1), '2027-02-01');
  assert.equal(addDays('2027-02-28', 1), '2027-03-01');
  assert.equal(addDays('2027-12-31', 1), '2028-01-01');
});

test('getCountdownTo2027 computes remaining time accurately', () => {
  const target = new Date('2027-01-01T00:00:00').getTime();
  const oneDayAhead = target - (2 * 86400 + 3 * 3600 + 4 * 60 + 5) * 1000;
  const cd = getCountdownTo2027(oneDayAhead);
  assert.equal(cd.isPast, false);
  assert.equal(cd.days, 2);
  assert.equal(cd.hours, 3);
  assert.equal(cd.minutes, 4);
  assert.equal(cd.seconds, 5);
  assert.equal(getCountdownTo2027(target + 1000).isPast, true);
});
