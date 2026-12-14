import { createApplicationPage } from '@sellgar/app/next';

export const dynamic = 'force-dynamic';

const applicationPage = createApplicationPage();

export const { generateMetadata } = applicationPage;
export default applicationPage.Page;
