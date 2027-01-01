/* The departments of the school as on okatanass.com, and the subjects that clearly belong to one of them. Anything else (Computer Science,
   Technical Studies, Home Economics, Life Skills…) belongs to the department that the office recorded for the teacher.
   The website has the same list: src/services/roles.js. */
const RULES = [
  ['Mathematics and Natural Sciences', /math|physics|physical sci|chemi|biolog|life sci|natural sci|agric/i],
  ['Social Science and Commerce', /geograph|histor|development|account|entrepren|business|commerc|^econom|social|religio/i],
  ['Languages', /english|oshi|language|literature|reading|afrikaans|german|french|portuguese/i],
];
export const departmentOf = subject => RULES.find(r => r[1].test(subject || ''))?.[0] || '';
