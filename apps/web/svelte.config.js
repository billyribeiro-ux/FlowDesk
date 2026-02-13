import adapterVercel from '@sveltejs/adapter-vercel';
import adapterStatic from '@sveltejs/adapter-static';

const isMobile = process.env.BUILD_TARGET === 'mobile';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	kit: {
		adapter: isMobile
			? adapterStatic({ pages: 'build', assets: 'build', fallback: 'index.html' })
			: adapterVercel(),
		alias: {
			$components: 'src/lib/components',
			$stores: 'src/lib/stores',
			$api: 'src/lib/api',
			$animations: 'src/lib/animations',
			$utils: 'src/lib/utils'
		}
	}
};

export default config;
