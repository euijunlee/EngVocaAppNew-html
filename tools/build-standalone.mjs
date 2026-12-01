import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file, encoding = 'utf8') => readFile(path.join(root, file), encoding);

const assetFiles = [
  'icon-192.png',
  'icon_vocabulary.png',
  'icon_wrong_answer.png',
  'icon_quiz.png',
  'icon_flashcard.png',
  'illust_student.png',
  'illust_student_male.png',
  'illust_essential_deck.png',
  'illust_my_vocabulary.png',
  'illust_wrong_answer.png',
  'illust_correct_result.png'
];

const dataUri = async (file) => {
  const bytes = await read(file, null);
  return `data:image/png;base64,${bytes.toString('base64')}`;
};

let template = await read('index.template.html');
let css = await read('css/app.css');
let vocabulary = await read('data/vocabulary-data.js');
let bundle = await read('js/app.bundle.js');

const assets = new Map();
for (const file of assetFiles) assets.set(`assets/${file}`, await dataUri(`assets/${file}`));
for (const [relativePath, uri] of assets) bundle = bundle.replaceAll(relativePath, uri);

const icon192 = assets.get('assets/icon-192.png');
const appleTouchIcon = await dataUri('assets/apple-touch-icon.png');
css = css.replaceAll('</style', '<\\/style');
vocabulary = vocabulary.replaceAll('</script', '<\\/script');
bundle = bundle.replaceAll('</script', '<\\/script');

const html = template
  .replaceAll('{{ICON_192}}', icon192)
  .replace('{{APPLE_TOUCH_ICON}}', appleTouchIcon)
  .replace('{{APP_CSS}}', css)
  .replace('{{VOCABULARY_DATA}}', vocabulary)
  .replace('{{APP_BUNDLE}}', bundle);

await Promise.all([
  writeFile(path.join(root, 'index.html'), html, 'utf8'),
  writeFile(path.join(root, 'VocaBloom.html'), html, 'utf8')
]);
console.log(`Built index.html + VocaBloom.html (${(Buffer.byteLength(html) / 1024 / 1024).toFixed(2)} MiB each)`);
