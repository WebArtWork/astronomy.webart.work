import { Rank } from '@wawjs/edu-practice';

/** A learner starts at 1000; questions are rated 1200, 1500 and 1800 by level. */
export const RANKS: Rank[] = [
	{ name: 'Stargazer', nameUa: 'Спостерігач', from: 0 },
	{ name: 'Spotter', nameUa: 'Шукач зір', from: 1100 },
	{ name: 'Navigator', nameUa: 'Навігатор', from: 1250 },
	{ name: 'Astronomer', nameUa: 'Астроном', from: 1450 },
	{ name: 'Astrophysicist', nameUa: 'Астрофізик', from: 1650 },
	{ name: 'Cosmologist', nameUa: 'Космолог', from: 1850 },
];
