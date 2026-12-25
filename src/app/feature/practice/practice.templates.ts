import { Bilingual, Question, questionTemplates, Rng, Template } from '@wawjs/edu-practice';
import questions from '../../../data/practice/questions.json';

const bi = (en: string, ua: string): Bilingual => ({ en, ua });
const round = (n: number) => Math.round(n * 1e6) / 1e6;
/** A number as the English and the Ukrainian text show it (Ukrainian uses the decimal comma). */
const en = (n: number) => String(round(n)).replace('-', '−');
const ua = (n: number) => en(n).replace('.', ',');

/** "0,5 року", "1 рік", "3 роки", "27 років". */
const yearsUa = (n: number) => {
	if (!Number.isInteger(round(n))) return `${ua(n)} року`;
	const [tens, ones] = [round(n) % 100, round(n) % 10];
	const word = tens >= 11 && tens <= 14 ? 'років' : ones === 1 ? 'рік' : ones >= 2 && ones <= 4 ? 'роки' : 'років';
	return `${ua(n)} ${word}`;
};
const lightYearsUa = (n: number) => yearsUa(n).replace(' ', ' св. ');

const RATING = { 1: 1200, 2: 1500, 3: 1800 };

/** A problem with one number as its answer. `theory` is the lesson it practises, `group` its topic. */
const number = (id: string, theory: number, group: string, level: 1 | 2 | 3, make: (rng: Rng) => { text: Bilingual; answer: number; solution: Bilingual }): Template => ({
	id,
	theory,
	group,
	level,
	rating: RATING[level],
	kind: 'number',
	make: (rng) => {
		const problem = make(rng);
		return { ...problem, answer: round(problem.answer) };
	},
});

/** Square roots of the semi-major axis: a = k² and T = k³ are both short decimals. */
const ORBITS = [0.8, 1.1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9, 10];
/** Parallaxes in arcseconds whose distance in parsecs is a short number. */
const PARALLAXES = [0.5, 0.4, 0.25, 0.2, 0.125, 0.1, 0.08, 0.05, 0.04, 0.025, 0.02, 0.01, 0.008, 0.005];
/** Focal lengths in millimeters: [objective, eyepieces that divide it]. */
const TELESCOPES: [number, number[]][] = [
	[600, [5, 6, 10, 12, 20, 25]],
	[700, [5, 7, 10, 20, 25, 35]],
	[900, [6, 9, 10, 15, 20, 25]],
	[1000, [5, 8, 10, 20, 25, 40]],
	[1200, [6, 8, 10, 12, 15, 25]],
	[1500, [6, 10, 12, 15, 20, 25]],
	[2000, [8, 10, 16, 20, 25, 40]],
];
const YEARS = Array.from({ length: 401 }, (_, i) => 1700 + i);
const isLeap = (year: number) => (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

/** Problems with new numbers every time. The answer is always worked out from the numbers of the text. */
export const GENERATED: Template[] = [
	// 2. Units of distance
	number('au-to-km', 2, 'astronomy-as-a-science', 1, (rng) => {
		const a = rng.int(2, 400) / 10;
		return {
			text: bi(`A body is ${en(a)} AU from the Sun. How many million kilometers is that? Take 1 AU = 150 million km.`, `Тіло розташоване на відстані ${ua(a)} а. о. від Сонця. Скільки це мільйонів кілометрів? Вважайте, що 1 а. о. = 150 млн км.`),
			answer: a * 150,
			solution: bi(`Multiply by 150: ${en(a)} × 150 = ${en(a * 150)} million km.`, `Помножте на 150: ${ua(a)} × 150 = ${ua(a * 150)} млн км.`),
		};
	}),
	number('parsecs-to-light-years', 2, 'astronomy-as-a-science', 1, (rng) => {
		const d = rng.int(2, 200);
		return {
			text: bi(`The distance to a star is ${d} pc. How many light-years is that? Take 1 pc = 3.26 light-years and do not round.`, `Відстань до зорі дорівнює ${d} пк. Скільки це світлових років? Вважайте, що 1 пк = 3,26 св. року, відповідь не округлюйте.`),
			answer: d * 3.26,
			solution: bi(`Multiply by 3.26: ${d} × 3.26 = ${en(d * 3.26)} light-years.`, `Помножте на 3,26: ${d} × 3,26 = ${lightYearsUa(d * 3.26)}.`),
		};
	}),
	// 23. Culmination
	number('culmination-height', 23, 'the-celestial-sphere', 2, (rng) => {
		const lat = rng.int(44, 60);
		const dec = rng.int(-20, 40);
		const h = 90 - lat + dec;
		return {
			text: bi(`At what height, in degrees, does a star with declination ${en(dec)}° culminate (upper culmination) at latitude ${lat}° N?`, `На якій висоті (у градусах) відбувається верхня кульмінація зорі зі схиленням ${ua(dec)}° на широті ${lat}° пн. ш.?`),
			answer: h,
			solution: bi(`h = 90° − φ + δ = 90° − ${lat}° ${dec < 0 ? '−' : '+'} ${Math.abs(dec)}° = ${h}°.`, `h = 90° − φ + δ = 90° − ${lat}° ${dec < 0 ? '−' : '+'} ${Math.abs(dec)}° = ${h}°.`),
		};
	}),
	number('latitude-from-culmination', 23, 'the-celestial-sphere', 3, (rng) => {
		const lat = rng.int(35, 62);
		const dec = rng.int(-15, 30);
		const h = 90 - lat + dec;
		return {
			text: bi(`A star with declination ${en(dec)}° culminates south of the zenith at a height of ${h}° (upper culmination). What is the northern latitude of the place, in degrees?`, `Зоря зі схиленням ${ua(dec)}° кульмінує на південь від зеніту на висоті ${h}°. Яка північна широта місця (у градусах)?`),
			answer: lat,
			solution: bi(`From h = 90° − φ + δ: φ = 90° − ${h}° ${dec < 0 ? '−' : '+'} ${Math.abs(dec)}° = ${lat}°.`, `З формули h = 90° − φ + δ: φ = 90° − ${h}° ${dec < 0 ? '−' : '+'} ${Math.abs(dec)}° = ${lat}°.`),
		};
	}),
	// 30. Local time
	number('local-time-difference', 30, 'time-and-the-calendar', 2, (rng) => {
		const west = rng.int(20, 33);
		const diff = rng.int(2, 9);
		return {
			text: bi(`Two towns lie at longitudes ${west}° E and ${west + diff}° E. By how many minutes does their local solar time differ?`, `Два міста лежать на довготах ${west}° сх. д. та ${west + diff}° сх. д. На скільки хвилин відрізняється їхній місцевий сонячний час?`),
			answer: diff * 4,
			solution: bi(`The Earth turns by 1° in 4 minutes: ${diff} × 4 = ${diff * 4} minutes.`, `Земля повертається на 1° за 4 хвилини: ${diff} × 4 = ${diff * 4} хв.`),
		};
	}),
	number('universal-to-kyiv-time', 30, 'time-and-the-calendar', 2, (rng) => {
		const summer = rng.pick([true, false]);
		const ut = rng.int(1, 20);
		const shift = summer ? 3 : 2;
		return {
			text: bi(`An event in the sky begins at ${ut}:00 universal time in ${summer ? 'July' : 'January'}. What hour does a clock in Kyiv show then? (Kyiv: UTC+2 in winter, UTC+3 in summer.)`, `Небесне явище починається о ${ut}:00 за всесвітнім часом у ${summer ? 'липні' : 'січні'}. Яку годину тоді показує годинник у Києві? (Київ: UTC+2 узимку, UTC+3 влітку.)`),
			answer: ut + shift,
			solution: bi(`Add ${shift} hours: ${ut} + ${shift} = ${ut + shift}.`, `Додайте ${shift} год: ${ut} + ${shift} = ${ut + shift}.`),
		};
	}),
	// 35. Leap years
	{
		id: 'leap-year',
		theory: 35,
		group: 'time-and-the-calendar',
		level: 1,
		rating: RATING[1],
		kind: 'choice',
		make: (rng) => {
			const leap = rng.pick(YEARS.filter(isLeap));
			const century = rng.pick([1700, 1800, 1900, 2100]);
			const others = rng.shuffle(YEARS.filter((year) => !isLeap(year) && year % 100 !== 0)).slice(0, 2);
			const options = rng.shuffle([leap, century, ...others]).map(String);
			return {
				text: bi(`Which of these years is a leap year in the Gregorian calendar: ${options.join(', ')}?`, `Який із цих років високосний за григоріанським календарем: ${options.join(', ')}?`),
				options,
				answer: options.indexOf(String(leap)),
				solution: bi(
					`${leap} is divisible by ${leap % 400 === 0 ? '400' : '4 and not by 100'}. ${century} is divisible by 100 but not by 400, so it is not a leap year.`,
					`${leap} ділиться на ${leap % 400 === 0 ? '400' : '4 і не ділиться на 100'}. ${century} ділиться на 100, але не на 400, тому цей рік не високосний.`,
				),
			};
		},
	},
	// 48. Kepler's third law
	number('kepler-period', 48, 'motion-in-the-solar-system', 2, (rng) => {
		const k = rng.pick(ORBITS);
		const a = k * k;
		return {
			text: bi(`The semi-major axis of a small body’s orbit is ${en(a)} AU. Find its period around the Sun in years.`, `Велика піввісь орбіти малого тіла дорівнює ${ua(a)} а. о. Визначте період його обертання навколо Сонця в роках.`),
			answer: k ** 3,
			solution: bi(`T² = a³, so T = a × √a = ${en(a)} × ${en(k)} = ${en(k ** 3)} years.`, `T² = a³, тому T = a × √a = ${ua(a)} × ${ua(k)} = ${yearsUa(k ** 3)}.`),
		};
	}),
	number('kepler-axis', 48, 'motion-in-the-solar-system', 3, (rng) => {
		const k = rng.pick(ORBITS.filter((root) => root >= 1.5));
		return {
			text: bi(`A comet goes around the Sun in ${en(k ** 3)} years. Find the semi-major axis of its orbit in AU.`, `Період обертання комети навколо Сонця дорівнює ${yearsUa(k ** 3)}. Визначте велику піввісь її орбіти в а. о.`),
			answer: k * k,
			solution: bi(`a³ = T². The cube root of ${en(k ** 3)} is ${en(k)}, and its square is a = ${en(k * k)} AU.`, `a³ = T². Кубічний корінь із ${ua(k ** 3)} дорівнює ${ua(k)}, а його квадрат дає a = ${ua(k * k)} а. о.`),
		};
	}),
	// 53. Parallax
	number('parallax-to-parsecs', 53, 'motion-in-the-solar-system', 1, (rng) => {
		const p = rng.pick(PARALLAXES);
		return {
			text: bi(`The annual parallax of a star is ${en(p)}″. Find the distance to it in parsecs.`, `Річний паралакс зорі дорівнює ${ua(p)}″. Визначте відстань до неї в парсеках.`),
			answer: 1 / p,
			solution: bi(`r = 1 / π = 1 / ${en(p)} = ${en(1 / p)} pc.`, `r = 1 / π = 1 / ${ua(p)} = ${ua(1 / p)} пк.`),
		};
	}),
	number('parallax-to-light-years', 53, 'motion-in-the-solar-system', 3, (rng) => {
		const p = rng.pick(PARALLAXES);
		const ly = round(3.26 / p);
		return {
			text: bi(`The annual parallax of a star is ${en(p)}″. How many light-years away is it? Take 1 pc = 3.26 light-years and do not round.`, `Річний паралакс зорі дорівнює ${ua(p)}″. На якій відстані вона у світлових роках? Вважайте, що 1 пк = 3,26 св. року, відповідь не округлюйте.`),
			answer: ly,
			solution: bi(`r = 1 / π = 1 / ${en(p)} = ${en(1 / p)} pc, and ${en(1 / p)} × 3.26 = ${en(ly)} light-years.`, `r = 1 / π = 1 / ${ua(p)} = ${ua(1 / p)} пк, а ${ua(1 / p)} × 3,26 = ${lightYearsUa(ly)}.`),
		};
	}),
	// 71. Telescopes
	number('telescope-magnification', 71, 'telescopes-and-methods', 1, (rng) => {
		const [objective, eyepieces] = rng.pick(TELESCOPES);
		const eyepiece = rng.pick(eyepieces);
		return {
			text: bi(`The focal length of a telescope’s objective is ${objective} mm, of the eyepiece ${eyepiece} mm. What is the magnification?`, `Фокусна відстань об’єктива телескопа ${objective} мм, окуляра ${eyepiece} мм. Яке збільшення дає телескоп?`),
			answer: objective / eyepiece,
			solution: bi(`Divide: ${objective} / ${eyepiece} = ${en(objective / eyepiece)}.`, `Поділіть: ${objective} / ${eyepiece} = ${ua(objective / eyepiece)}.`),
		};
	}),
	number('telescope-eyepiece', 71, 'telescopes-and-methods', 2, (rng) => {
		const [objective, eyepieces] = rng.pick(TELESCOPES);
		const eyepiece = rng.pick(eyepieces);
		const times = objective / eyepiece;
		return {
			text: bi(`The focal length of a telescope’s objective is ${objective} mm. Which focal length, in millimeters, must the eyepiece have for a magnification of ${en(times)}?`, `Фокусна відстань об’єктива телескопа ${objective} мм. Якою має бути фокусна відстань окуляра (у міліметрах), щоб збільшення дорівнювало ${ua(times)}?`),
			answer: eyepiece,
			solution: bi(`f = F / magnification = ${objective} / ${en(times)} = ${eyepiece} mm.`, `f = F / збільшення = ${objective} / ${ua(times)} = ${eyepiece} мм.`),
		};
	}),
	// 168. Hubble's law
	number('hubble-speed', 168, 'galaxies', 2, (rng) => {
		const d = rng.int(2, 60) * 5;
		return {
			text: bi(`A galaxy is ${d} Mpc away. At what speed, in km/s, does it move away from us by Hubble’s law? Take H = 70 km/s per Mpc.`, `Відстань до галактики ${d} Мпк. З якою швидкістю (у км/с) вона віддаляється від нас за законом Габбла? Вважайте, що H = 70 км/с на 1 Мпк.`),
			answer: 70 * d,
			solution: bi(`v = H × r = 70 × ${d} = ${70 * d} km/s.`, `v = H × r = 70 × ${d} = ${70 * d} км/с.`),
		};
	}),
	number('hubble-distance', 168, 'galaxies', 2, (rng) => {
		const d = rng.int(2, 60) * 5;
		return {
			text: bi(`A galaxy moves away from us at ${70 * d} km/s. Find the distance to it in Mpc by Hubble’s law. Take H = 70 km/s per Mpc.`, `Галактика віддаляється від нас зі швидкістю ${70 * d} км/с. Визначте відстань до неї в Мпк за законом Габбла. Вважайте, що H = 70 км/с на 1 Мпк.`),
			answer: d,
			solution: bi(`r = v / H = ${70 * d} / 70 = ${d} Mpc.`, `r = v / H = ${70 * d} / 70 = ${d} Мпк.`),
		};
	}),
];

/** Everything the app can ask. */
export const TEMPLATES: Template[] = [...questionTemplates(questions as Question[]), ...GENERATED];
