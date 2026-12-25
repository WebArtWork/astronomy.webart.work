// Checks every question with its options in several orders, and thousands of problems made by code. Run: npm run check:practice
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { checkQuestions, checkRounds, checkTemplates } from '@wawjs/edu-practice/testing';
import { build } from 'esbuild';

/** How many questions every theory needs. */
const PER_THEORY = 8;

/** Reads the numbers back from the text of a problem and works the answer out another way. */
const numbersIn = (p) => (p.text.en.replaceAll('−', '-').match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
const solvers = {
	'au-to-km': (p) => numbersIn(p)[0] / (1 / 150),
	'parsecs-to-light-years': (p) => numbersIn(p)[0] * 3 + numbersIn(p)[0] * 0.26,
	'culmination-height': (p) => { const [dec, lat] = numbersIn(p); return dec - (lat - 90); },
	'latitude-from-culmination': (p) => { const [dec, h] = numbersIn(p); return dec + (90 - h); },
	'local-time-difference': (p) => { const [a, b] = numbersIn(p); return ((b - a) / 360) * 1440; },
	'universal-to-kyiv-time': (p) => numbersIn(p)[0] + (p.text.en.includes('July') ? 3 : 2),
	'leap-year': (p) => p.options.findIndex((year) => new Date(Date.UTC(+year, 1, 29)).getUTCDate() === 29),
	'kepler-period': (p) => Math.sqrt(numbersIn(p)[0] ** 3),
	'kepler-axis': (p) => Math.cbrt(numbersIn(p)[0] ** 2),
	'parallax-to-parsecs': (p) => 1 / numbersIn(p)[0],
	'parallax-to-light-years': (p) => 3.26 / numbersIn(p)[0],
	'telescope-magnification': (p) => numbersIn(p)[0] / numbersIn(p)[1],
	'telescope-eyepiece': (p) => numbersIn(p)[0] / numbersIn(p)[1],
	'hubble-speed': (p) => numbersIn(p)[0] * 70,
	'hubble-distance': (p) => numbersIn(p)[0] / 70,
};

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const json = async (file) => JSON.parse(await readFile(path.join(root, file), 'utf8'));
const dir = await mkdtemp(path.join(root, 'node_modules/.check-practice-'));
const outfile = path.join(dir, 'templates.mjs');
try {
	await build({
		entryPoints: [path.join(root, 'src/app/feature/practice/practice.templates.ts')],
		outfile,
		bundle: true,
		format: 'esm',
		platform: 'node',
		logLevel: 'error',
	});
	const { GENERATED, TEMPLATES } = await import(pathToFileURL(outfile).href);
	const { questions } = checkQuestions(await json('src/data/practice/questions.json'), {
		theories: (await json('src/data/theory/theories-index.json')).map(({ n }) => n),
		perTheory: PER_THEORY,
	});
	const { problems } = GENERATED.length ? checkTemplates(GENERATED, { solvers }) : { problems: 0 };
	const { rounds } = checkRounds(TEMPLATES);
	console.log(`Checked ${questions} questions, ${problems} generated problems and ${rounds} races.`);
} finally {
	await rm(dir, { recursive: true, force: true });
}
