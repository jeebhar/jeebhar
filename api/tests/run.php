<?php

/**
 * Dependency-free tests for the API's pure logic. Run: php api/tests/run.php
 * (CI runs this too.) Exit code is non-zero on the first failure.
 */

declare(strict_types=1);

require_once __DIR__ . '/../src/bootstrap.php';

use Jeebhar\ContentValidator;
use Jeebhar\HttpError;

$failures = 0;
$test = static function (string $name, callable $body) use (&$failures): void {
    try {
        $body();
        echo "  ok  $name\n";
    } catch (Throwable $error) {
        $failures++;
        echo "  FAIL $name — {$error->getMessage()}\n";
    }
};
$assert = static function (bool $condition, string $message): void {
    if (!$condition) {
        throw new RuntimeException($message);
    }
};

$seed = json_decode((string) file_get_contents(__DIR__ . '/../seed/default-content.json'), true);

$test('seed content passes validation', function () use ($seed, $assert) {
    $clean = (new ContentValidator())->validate($seed);
    $assert(count($clean['services']) === 4, 'expected 4 services');
});

$test('seed has German text for every English hero field', function () use ($seed, $assert) {
    foreach (['heroEyebrow', 'heroHeading', 'heroSubheading'] as $key) {
        $assert($seed[$key]['de'] !== '', "$key.de is empty");
    }
});

$test('a bare string is accepted as English and German defaults to empty', function () use ($seed, $assert) {
    $seed['heroHeading'] = 'Plain heading';
    $clean = (new ContentValidator())->validate($seed);
    $assert($clean['heroHeading'] === ['en' => 'Plain heading', 'de' => ''], 'not normalised');
});

$test('English is required, German is optional', function () use ($seed, $assert) {
    $seed['services'][0]['title'] = ['en' => '', 'de' => 'Nur Deutsch'];
    try {
        (new ContentValidator())->validate($seed);
        $assert(false, 'should have thrown');
    } catch (HttpError $error) {
        $assert($error->details[0]['field'] === 'services.0.title.en', 'wrong field: ' . $error->details[0]['field']);
    }
});

$test('relative and absolute image refs are allowed, other strings are not', function () use ($seed, $assert) {
    $seed['work'][0]['imageUrl'] = '/uploads/a.jpg';
    (new ContentValidator())->validate($seed);
    $seed['work'][0]['imageUrl'] = 'javascript:alert(1)';
    try {
        (new ContentValidator())->validate($seed);
        $assert(false, 'should have thrown');
    } catch (HttpError $error) {
        $assert($error->details[0]['field'] === 'work.0.imageUrl', 'wrong field');
    }
});

$test('unknown keys are dropped and missing items get ids', function () use ($seed, $assert) {
    $seed['evil'] = 'x';
    unset($seed['work'][0]['_id']);
    $clean = (new ContentValidator())->validate($seed);
    $assert(!isset($clean['evil']), 'unknown key kept');
    $assert(strlen($clean['work'][0]['_id']) === 12, 'no id generated');
});

$test('complete() fills a fully empty document without throwing', function () use ($assert) {
    $clean = (new ContentValidator())->complete([]);
    $assert($clean['mediaKitUrl'] === '/brand/media-kit.pdf', 'default missing');
    $assert($clean['reels'] === [], 'reels not empty');
});

$test('region: valid values kept, missing or unknown become "all"', function () use ($seed, $assert) {
    $seed['work'][0]['region'] = 'in';
    $seed['work'][1]['region'] = 'mars';
    unset($seed['reels'][0]['region']);
    $clean = (new ContentValidator())->validate($seed);
    $assert($clean['work'][0]['region'] === 'in', 'in kept');
    $assert($clean['work'][1]['region'] === 'all', 'unknown not defaulted');
    $assert($clean['reels'][0]['region'] === 'all', 'missing not defaulted');
});

// ---------------------------------------------------------------- PageRenderer

$domains = [
    'primary' => 'jeebhar.com',
    'sites' => [
        ['host' => 'jeebhar.com', 'defaultLanguage' => 'en'],
        ['host' => 'jeebhar.in', 'defaultLanguage' => 'en'],
        ['host' => 'jeebhar.de', 'defaultLanguage' => 'de'],
    ],
];
$template = '<!doctype html><html lang="en"><head><title>Old</title>'
    . "<meta\n name=\"description\"\n content=\"old\" />"
    . '<meta property="og:title" content="old" /></head><body><div id="root"></div></body></html>';
$page = static fn (string $host, string $path = '/') =>
    (new Jeebhar\PageRenderer($domains))->render($template, (new ContentValidator())->complete($seed), $host, $path);

$test('jeebhar.de is served in German with the German title', function () use ($page, $assert) {
    $html = $page('www.jeebhar.de')['html'];
    $assert(str_contains($html, '<html lang="de">'), 'lang not de');
    $assert(str_contains($html, '<title>Jeebhar | Indische Food- &amp; Reise-Influencer in Deutschland</title>'), 'German title missing');
    $assert(str_contains($html, '<h2>Unsere Leistungen</h2>'), 'German snapshot missing');
});

$test('the static English tags of index.html are replaced, not duplicated', function () use ($page, $assert) {
    $html = $page('jeebhar.de')['html'];
    $assert(substr_count($html, '<title>') === 1, 'title count');
    $assert(!str_contains($html, 'content="old"'), 'old meta left in');
    $assert(substr_count($html, 'name="description"') === 1, 'description count');
});

$test('every domain links to all three versions and to x-default', function () use ($page, $assert) {
    $html = $page('jeebhar.in')['html'];
    foreach (['hreflang="en" href="https://jeebhar.com/"', 'hreflang="en-IN" href="https://jeebhar.in/"', 'hreflang="de" href="https://jeebhar.de/"', 'hreflang="x-default" href="https://jeebhar.com/"'] as $link) {
        $assert(str_contains($html, $link), "missing $link");
    }
    $assert(str_contains($html, '<link rel="canonical" href="https://jeebhar.in/" />'), 'canonical');
});

$test('an unknown host (Bluehost temp domain) behaves as the primary', function () use ($page, $assert) {
    $html = $page('xwl.oee.mybluehost.me')['html'];
    $assert(str_contains($html, '<link rel="canonical" href="https://jeebhar.com/" />'), 'canonical not primary');
});

$test('the business is described as JSON-LD with socials and services', function () use ($page, $assert) {
    $html = $page('jeebhar.com')['html'];
    $assert(preg_match('#<script type="application/ld\+json">(.*?)</script>#s', $html, $m) === 1, 'no JSON-LD');
    $data = json_decode($m[1], true);
    $org = $data['@graph'][0];
    $assert($org['@type'] === 'ProfessionalService', 'type');
    $assert(in_array('https://www.instagram.com/jeebhar/', $org['sameAs'], true), 'instagram sameAs');
    $assert(count($org['hasOfferCatalog']['itemListElement']) === 4, 'services');
    $assert($org['address']['addressLocality'] === 'Offenbach', 'address');
});

$test('the content is embedded for the app, and cannot break out of its script', function () use ($seed, $domains, $template, $assert) {
    $evil = $seed;
    $evil['heroHeading'] = ['en' => '</script><script>alert(1)</script>', 'de' => ''];
    $html = (new Jeebhar\PageRenderer($domains))->render($template, (new ContentValidator())->complete($evil), 'jeebhar.com', '/')['html'];
    $assert(!str_contains($html, '<script>alert(1)'), 'script injection');
    $assert(str_contains($html, '<script id="jeebhar-content" type="application/json">'), 'embedded content');
    $assert(str_contains($html, '&lt;/script&gt;&lt;script&gt;alert(1)'), 'snapshot not escaped');
});

$test('unknown paths are 404 and noindex', function () use ($page, $assert) {
    $result = $page('jeebhar.com', '/does-not-exist');
    $assert($result['status'] === 404, 'status');
    $assert(str_contains($result['html'], 'name="robots" content="noindex"'), 'noindex');
    $assert($page('jeebhar.com', '/?utm_source=x')['status'] === 200, 'query string on home');
});

$test('the About section is in the crawlable copy, in the domain language', function () use ($page, $assert) {
    $de = $page('jeebhar.de')['html'];
    $assert(str_contains($de, '<section id="about"><h2>Hallo, wir sind Poornima &amp; Devaji</h2>'), 'German about');
    $assert(substr_count(explode('<section id="services"', $de)[0], '<p>') >= 3, 'about paragraphs');
});

$test('each domain renders its region: .de European work, .in Indian + everywhere, .com all', function () use ($page, $assert) {
    // Seed: cuisine cards and reels are Europe, brand cards (Accor, ...) everywhere.
    // Only the crawlable copy: the embedded JSON holds everything on purpose
    // (visitors can switch region in the app).
    $snapshot = static fn (string $html): string =>
        explode('<script id="jeebhar-content"', explode('<div id="root">', $html, 2)[1])[0];
    $de = $snapshot($page('jeebhar.de')['html']);
    $in = $snapshot($page('jeebhar.in')['html']);
    $com = $snapshot($page('jeebhar.com')['html']);
    $assert(str_contains($de, 'Südindisch') && str_contains($de, 'Accor'), '.de misses European or everywhere work');
    $assert(str_contains($in, 'Accor hotels'), '.in misses work tagged everywhere');
    $assert(!str_contains($in, 'Nepali Momo House'), '.in shows European work');
    $assert(!str_contains($in, 'instagram.com/reel/DQWG611DCCr'), '.in shows a European reel');
    $assert(str_contains($com, 'Nepali Momo House') && str_contains($com, 'instagram.com/reel/DQWG611DCCr'), '.com not complete');
});

$test('robots.txt and sitemap.xml point at the requesting domain and list all versions', function () use ($domains, $assert) {
    $renderer = new Jeebhar\PageRenderer($domains);
    $assert(str_contains($renderer->robots('www.jeebhar.in'), 'Sitemap: https://jeebhar.in/sitemap.xml'), 'robots sitemap');
    $assert(str_contains($renderer->robots('jeebhar.in'), 'Disallow: /api/'), 'robots api');
    $xml = $renderer->sitemap('jeebhar.de', '2026-11-25');
    $assert(simplexml_load_string($xml) !== false, 'sitemap is not valid XML');
    $assert(str_contains($xml, '<loc>https://jeebhar.de/</loc>'), 'loc');
    $assert(substr_count($xml, 'xhtml:link') === 4, 'alternates');
});

$test('landing pages: 200, indexable, own title, canonical and hreflang on every domain', function () use ($page, $assert) {
    $de = $page('jeebhar.de', '/influencer-germany/');
    $assert($de['status'] === 200, 'status');
    $assert(!str_contains($de['html'], 'noindex'), 'noindex');
    $assert(str_contains($de['html'], '<title>Indische Influencer in Deutschland für Marken | Jeebhar</title>'), 'German title');
    $assert(str_contains($de['html'], 'rel="canonical" href="https://jeebhar.de/influencer-germany"'), 'canonical');
    $assert(str_contains($de['html'], 'hreflang="en-IN" href="https://jeebhar.in/influencer-germany"'), 'hreflang');
    $assert(str_contains($de['html'], '<h2>Wen Sie mit uns erreichen</h2>'), 'heading markup');
    $assert(substr_count($de['html'], '<h1>') === 1, 'one h1');
    $assert(str_contains($de['html'], 'href="/influencer-india"'), 'links to the other pages');
    $assert($page('jeebhar.com', '/influencer-mars')['status'] === 404, 'unknown landing page');
    $assert(str_contains($page('jeebhar.com')['html'], '<a href="/influencer-germany">'), 'linked from home');
});

$test('jeebhar.in has its own title; blank falls back to the general one', function () use ($seed, $domains, $template, $page, $assert) {
    $assert(str_contains($page('jeebhar.in')['html'], '<title>' . $seed['seoTitleIndia']['en'] . '</title>'), 'India title');
    $seed['seoTitleIndia'] = ['en' => '', 'de' => ''];
    $html = (new Jeebhar\PageRenderer($domains))->render($template, (new ContentValidator())->complete($seed), 'jeebhar.in', '/')['html'];
    $assert(str_contains($html, '<title>' . htmlspecialchars($seed['seoTitle']['en']) . '</title>'), 'fallback');
});

$test('the site name for Google is the brand, not the page title', function () use ($page, $assert) {
    foreach (['/', '/influencer-europe'] as $path) {
        preg_match('#<script type="application/ld\+json">(.*?)</script>#s', $page('jeebhar.de', $path)['html'], $m);
        $site = array_values(array_filter(json_decode($m[1], true)['@graph'], static fn (array $n): bool => $n['@type'] === 'WebSite'))[0];
        $assert($site['name'] === 'Jeebhar' && $site['alternateName'] === 'jeebhar.de', "site name on $path");
    }
});

$test('sitemap.xml lists the landing pages', function () use ($seed, $domains, $assert) {
    $xml = simplexml_load_string((new Jeebhar\PageRenderer($domains))->sitemap('jeebhar.in', '2026-12-26', $seed));
    $assert($xml !== false && count($xml->url) === 4, 'url count');
    $assert((string) $xml->url[1]->loc === 'https://jeebhar.in/influencer-germany', 'loc');
});

$test('landing page addresses: only a-z, 0-9 and hyphens', function () use ($seed, $assert) {
    $seed['landingPages'][0]['slug'] = '../api';
    try {
        (new ContentValidator())->validate($seed);
    } catch (HttpError $error) {
        $assert($error->details[0]['field'] === 'landingPages.0.slug', 'field');
        return;
    }
    throw new RuntimeException('accepted');
});

$test('Impressum: § 5 DDG details from the content, VAT ID, VSBG, no OS platform', function () use ($seed, $assert) {
    $content = (new ContentValidator())->complete($seed);
    $de = Jeebhar\LegalPages::render('impressum', 'de', $content);
    $assert($de !== null && $de['title'] === 'Impressum', 'title');
    foreach (['Jeebhar', 'Inhaber: Devaji Patil', 'Pirazzistraße 41', '63067 Offenbach am Main', 'Deutschland', 'DE457260292', '§ 18 Abs. 2 MStV', 'Verbraucherschlichtungsstelle', 'mailto:'] as $needle) {
        $assert(str_contains($de['html'], $needle), "missing: $needle");
    }
    $assert(!str_contains($de['html'], 'ec.europa.eu/consumers/odr'), 'OS platform link (abolished 2025)');
    $en = Jeebhar\LegalPages::render('impressum', 'en', $content);
    $assert(str_contains($en['html'], 'Germany') && str_contains($en['html'], 'legally binding'), 'English version');
    $assert(Jeebhar\LegalPages::render('agb', 'de', $content) === null, 'unknown page');
});

$test('legal texts escape content values', function () use ($seed, $assert) {
    $seed['legal']['ownerName'] = '<img src=x onerror=alert(1)>';
    $html = Jeebhar\LegalPages::render('datenschutz', 'de', (new ContentValidator())->complete($seed))['html'];
    $assert(!str_contains($html, '<img src=x'), 'not escaped');
});

$test('/impressum and /datenschutz are served (200, noindex) with the text in the page', function () use ($page, $assert) {
    $impressum = $page('jeebhar.de', '/impressum');
    $assert($impressum['status'] === 200, 'status');
    $assert(str_contains($impressum['html'], '<title>Impressum – Jeebhar</title>'), 'title');
    $assert(str_contains($impressum['html'], 'content="noindex, follow"'), 'noindex');
    $assert(str_contains($impressum['html'], '<main class="legal-page"><h1>Impressum</h1>'), 'snapshot');
    $assert(str_contains($impressum['html'], 'rel="canonical" href="https://jeebhar.de/impressum"'), 'canonical');
    $privacy = $page('jeebhar.com', '/datenschutz?lang=de');
    $assert(str_contains($privacy['html'], '<html lang="de">') && str_contains($privacy['html'], 'Datenschutzerklärung'), '?lang=de');
    $assert(str_contains($page('jeebhar.com', '/datenschutz/')['html'], 'Privacy policy'), 'English on .com, trailing slash');
});

$test('content saved before a release gets new fields from the seed, saved fields win', function () use ($assert) {
    $dir = sys_get_temp_dir() . '/jeebhar-repo-' . bin2hex(random_bytes(4));
    mkdir($dir);
    $seedFile = __DIR__ . '/../seed/default-content.json';
    $old = json_decode((string) file_get_contents($seedFile), true);
    unset($old['legal']);
    $old['brandName'] = 'Saved brand';
    $old['aboutTitle'] = ['en' => '', 'de' => ''];
    file_put_contents("$dir/content.json", json_encode($old));
    $content = (new Jeebhar\ContentRepository($dir, $seedFile))->get();
    unlink("$dir/content.json");
    rmdir($dir);
    $assert($content['legal']['vatId'] === 'DE457260292', 'missing block not filled from seed');
    $assert($content['brandName'] === 'Saved brand', 'saved value overwritten');
    $assert($content['aboutTitle']['en'] === '', 'saved empty value overwritten');
});

echo $failures === 0 ? "All API tests passed.\n" : "$failures test(s) failed.\n";
exit($failures === 0 ? 0 : 1);
