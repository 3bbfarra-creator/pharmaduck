/* Link previews per page (2026-12-04, owner's request).
   WhatsApp, Telegram, Facebook and the rest fetch a link without running JavaScript, so they only ever saw
   index.html, and every page shared as «الملخصات الجامدة» with the home picture. After the build this writes one
   copy of index.html per route in share-pages.json (/pathophys → pathophys.html, /medchem/1 → medchem/1.html)
   with that page's title, description and picture (public/og/<slug>.jpg). The app itself is the same file, so
   nothing changes for visitors.
   Serving: public/.htaccess sends /pathophys to pathophys.html when that file exists (Hostinger); Cloudflare
   (the test site) does it by itself.
   A page whose `flag` (a SHOW_* constant in src/App.jsx) is not `true` stays hidden on pharmaduck.com: it gets no
   HTML copy and its picture is removed from the build, so a shared link doesn't advertise it. On the test site
   (VITE_TEST_SITE=1) every page gets its preview. */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

// bump after redrawing the pictures (tools/make-og-images.py): WhatsApp keeps a picture per address
const OG_V = '20261227a';   // a: دواء اليوم وخمّن الدواء (المدخل الثاني لنفس الصفحة بيغلب الأول لما ينفتح العلم) · 20261216a: تصميم الدواء (drug-design.jpg) · 20261214a: خلّي الـ PDF بيبحث (pdf-search.jpg) · 20261212b: علم السموم 7 ألعاب · a: علم السموم (toxicology.jpg) · c: مستشفى البطة بقسم التشخيص (duck-hospital.jpg)
const SITE = 'https://pharmaduck.com';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function setMeta(html, attr, key, value) {
	const re = new RegExp(`(<meta\\s+${attr}="${key.replace(/[.:]/g, '\\$&')}"\\s+content=")[^"]*(")`);
	if (re.test(html)) return html.replace(re, `$1${esc(value)}$2`);
	return html.replace('</head>', `\t<meta ${attr}="${key}" content="${esc(value)}" />\n\t</head>`);
}

export default function sharePagesPlugin({ root }) {
	let outDir;
	return {
		name: 'pd:share-pages',
		apply: 'build',
		configResolved(cfg) { outDir = path.resolve(cfg.root, cfg.build.outDir); },
		closeBundle() {
			const { pages } = JSON.parse(fs.readFileSync(path.join(root, 'share-pages.json'), 'utf8'));
			const app = fs.readFileSync(path.join(root, 'src/App.jsx'), 'utf8');
			const testSite = process.env.VITE_TEST_SITE === '1';
			const shown = (flag) => !flag || testSite || new RegExp(`const ${flag} = true;`).test(app);
			const base = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
			let n = 0;
			for (const p of pages) {
				if (!shown(p.flag)) {
					fs.rmSync(path.join(outDir, 'og', `${p.slug}.jpg`), { force: true });
					continue;
				}
				const img = `${SITE}/og/${p.slug}.jpg?v=${OG_V}`;
				for (const route of p.routes) {
					let html = base.replace(/<title>[^<]*<\/title>/, `<title>${esc(p.title)}</title>`);
					html = setMeta(html, 'name', 'description', p.desc);
					html = setMeta(html, 'property', 'og:title', p.title);
					html = setMeta(html, 'property', 'og:description', p.desc);
					html = setMeta(html, 'property', 'og:url', SITE + route);
					html = setMeta(html, 'property', 'og:image', img);
					html = setMeta(html, 'property', 'og:image:type', 'image/jpeg');
					html = setMeta(html, 'name', 'twitter:title', p.title);
					html = setMeta(html, 'name', 'twitter:description', p.desc);
					html = setMeta(html, 'name', 'twitter:image', img);
					const file = path.join(outDir, `${route.slice(1)}.html`);
					fs.mkdirSync(path.dirname(file), { recursive: true });
					fs.writeFileSync(file, html);
					n++;
				}
			}
			console.log(`[share-pages] ${n} pages with their own link preview`);
		}
	};
}
