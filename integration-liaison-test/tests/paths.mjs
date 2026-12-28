import {existsSync} from 'node:fs';
// Supports the delivered site/ archive and the integrated repository layout.
export const siteRootURL=existsSync(new URL('../site/index.html',import.meta.url))?new URL('../site/',import.meta.url):new URL('../../',import.meta.url);
