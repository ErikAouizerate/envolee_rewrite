import type { PageDef } from '$lib/domain/content';
import { sitePage } from './site';
import { homePage } from './home';
import { honeysPage } from './honeys';
import { farmingPage } from './farming';
import { coursesPage } from './courses';
import { contactPage } from './contact';
import { legalPage } from './legal';

export const contentPages: PageDef[] = [
	sitePage,
	homePage,
	honeysPage,
	farmingPage,
	coursesPage,
	contactPage,
	legalPage
];

export function findPage(key: string): PageDef | undefined {
	return contentPages.find((page) => page.key === key);
}

export { sitePage, homePage, honeysPage, farmingPage, coursesPage, contactPage, legalPage };
