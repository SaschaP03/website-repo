import { defineConfig } from 'astro/config';

// Static Site config – erzeugt beim Build reines HTML/CSS/JS in dist/
export default defineConfig({
  site: 'https://eureseite.de', // TODO: eigene Domain eintragen
  output: 'static',
});
