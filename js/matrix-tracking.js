(function () {
    'use strict';

    var MATRIX_HOSTS = {
        'traktoken.com': 'traktoken',
        'www.traktoken.com': 'traktoken',
        'pagegrok.org': 'pagegrok',
        'www.pagegrok.org': 'pagegrok',
        'quantfull.com': 'quantfull',
        'www.quantfull.com': 'quantfull',
        'v.quantfull.com': 'alpha101-3d',
        'k.quantfull.com': 'k-online',
        'vibe-coding-101.kuhung.me': 'vibe-coding-101',
        'pi.kuhung.me': 'pi-guide',
        'skills.kuhung.me': 'ai-skills',
        'baku.kuhung.me': 'baku',
        'benchmark-for-llm.kuhung.me': 'llm-benchmark',
        'jev.kuhung.me': 'jev-guide',
        'askjev.kuhung.me': 'ask-jev',
        'synthetic.kuhung.me': 'would-they-buy',
        'visits.kuhung.me': 'visits',
        'leeonchain.com': 'leeonchain',
        'www.leeonchain.com': 'leeonchain',
        'fanren.kuhung.me': 'fanren-graph',
        'meg.kuhung.me': 'meg-archive',
        'keda.kuhung.me': 'isochrone-map',
        'wuzi.kuhung.me': 'scratchwork',
        'xsnap.kuhung.me': 'xsnap',
        'fuji-lut.kuhung.me': 'fuji-lut',
        'av.kuhung.me': 'audio-visualizer',
        'sakura.kuhung.me': 'sakura-epub',
        'tap.kuhung.me': 'tap-typing',
        'h2l.kuhung.me': 'h2l-tierlist',
        'gta6.kuhung.me': 'gta6-map',
        'podcast.kuhung.me': 'podcast',
        'sri.kuhung.me': 'sri-test',
        'sritest.org': 'sri-test',
        'www.sritest.org': 'sri-test',
        'caimaobing.com': 'caimaobing',
        'www.caimaobing.com': 'caimaobing',
        'usdt-wallet-deeplook.vercel.app': 'usdt-deeplook',
        'mpeg-zip.vercel.app': 'mpeg-zip'
    };

    var MATRIX_GITHUB_REPOS = {
        '/kuhung/agy-menubar': 'agy-menubar',
        '/kuhung/rag-in-langgraph': 'rag-in-langgraph',
        '/kuhung/jlpt-push': 'jlpt-push',
        '/kuhung/benchmark-for-llm': 'llm-benchmark',
        '/kuhung/baku': 'baku'
    };

    function resolveTarget(urlObj) {
        if (!urlObj || !urlObj.hostname) return '';
        var host = urlObj.hostname.toLowerCase();
        if (MATRIX_HOSTS[host]) return MATRIX_HOSTS[host];
        if (host === 'github.com' || host === 'www.github.com') {
            var path = (urlObj.pathname || '').toLowerCase().replace(/\/+$/, '');
            var segments = path.split('/').filter(Boolean);
            if (segments.length >= 2) {
                var repoKey = '/' + segments[0] + '/' + segments[1];
                if (MATRIX_GITHUB_REPOS[repoKey]) {
                    return MATRIX_GITHUB_REPOS[repoKey];
                }
            }
        }
        return '';
    }

    function resolveSurface(link) {
        if (link.dataset && link.dataset.matrixSurface) {
            return link.dataset.matrixSurface;
        }
        if (link.closest('.post-matrix-cta')) return 'post_mid_cta';
        if (link.closest('.product-grid')) return 'home_featured_card';
        if (link.closest('.product-rows')) return 'home_featured_row';
        if (link.closest('.projects-index')) return 'projects_card';
        if (link.closest('.site-footer')) return 'footer';
        if (link.closest('.post-content')) return 'post_body';
        return 'other';
    }

    function appendUtm(link, urlObj, surface) {
        if (urlObj.protocol !== 'http:' && urlObj.protocol !== 'https:') return urlObj.toString();
        if (!urlObj.searchParams.has('utm_source')) {
            urlObj.searchParams.set('utm_source', 'kuhung.me');
            if (!urlObj.searchParams.has('utm_medium')) {
                urlObj.searchParams.set('utm_medium', 'blog');
            }
            if (!urlObj.searchParams.has('utm_content')) {
                urlObj.searchParams.set('utm_content', surface);
            }
            link.href = urlObj.toString();
        }
        return urlObj.toString();
    }

    function handleLinkInteraction(event) {
        if (event.type === 'auxclick' && event.button !== 1) return;
        var link = event.target && event.target.closest ? event.target.closest('a[href]') : null;
        if (!link) return;
        var rawHref = link.getAttribute('href') || '';
        if (!rawHref || rawHref.charAt(0) === '#' || rawHref.indexOf('mailto:') === 0 || rawHref.indexOf('javascript:') === 0) {
            return;
        }

        var urlObj;
        try {
            urlObj = new URL(link.href, window.location.origin);
        } catch (err) {
            return;
        }

        var targetProduct = (link.dataset && link.dataset.matrixTarget) || resolveTarget(urlObj);
        if (!targetProduct) return;

        var surface = resolveSurface(link);
        var finalUrl = appendUtm(link, urlObj, surface);

        if (typeof window.gtag === 'function') {
            try {
                window.gtag('event', 'matrix_outbound_click', {
                    target_product: targetProduct,
                    target_domain: urlObj.hostname.toLowerCase(),
                    surface: surface,
                    page_path: window.location.pathname,
                    link_url: finalUrl
                });
            } catch (err) {
                // Keep outbound navigation resilient if gtag throws.
            }
        }
    }

    document.addEventListener('click', handleLinkInteraction, true);
    document.addEventListener('auxclick', handleLinkInteraction, true);
})();
