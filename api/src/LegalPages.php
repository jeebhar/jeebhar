<?php

declare(strict_types=1);

namespace Jeebhar;

/**
 * The Impressum and privacy policy (Datenschutzerklärung), as HTML.
 *
 * One source for both places that show them: the server-rendered pages
 * /impressum and /datenschutz (PageRenderer) and the app (GET /api/legal).
 * Names, address and contact data come from the content (`legal` and
 * `contact`), so the texts never drift from what the editor holds.
 *
 * German is the legally binding version; English is a courtesy translation.
 * The texts describe what this site actually does (hosting at Bluehost,
 * contact form stored on the server and emailed via Gmail, images from
 * Unsplash, fonts self-hosted, language/region in localStorage, no cookies,
 * no tracking). Change them when the site's behaviour changes.
 *
 * Not legal advice: have them checked before relying on them.
 */
final class LegalPages
{
    public const SLUGS = ['impressum', 'datenschutz'];

    private const UPDATED = ['de' => 'Stand: November 2026', 'en' => 'Last updated: November 2026'];

    /**
     * @param array<string, mixed> $content complete site content
     * @return array{title: string, html: string}|null null for an unknown page
     */
    public static function render(string $slug, string $lang, array $content): ?array
    {
        $lang = $lang === 'de' ? 'de' : 'en';
        $legal = (array) ($content['legal'] ?? []);
        $contact = (array) ($content['contact'] ?? []);

        $country = $legal['country'] ?? '';
        $country = is_array($country)
            ? (trim((string) ($country[$lang] ?? '')) ?: (string) ($country['en'] ?? ''))
            : (string) $country;

        $d = [
            'business' => self::e((string) ($legal['businessName'] ?? '')),
            'owner' => self::e((string) ($legal['ownerName'] ?? '')),
            'street' => self::e((string) ($legal['street'] ?? '')),
            'city' => self::e(trim(($legal['postalCode'] ?? '') . ' ' . ($legal['city'] ?? ''))),
            'country' => self::e($country),
            'vat' => self::e((string) ($legal['vatId'] ?? '')),
            'email' => self::e((string) ($contact['email'] ?? '')),
            'phone' => self::e((string) ($contact['phone'] ?? '')),
            'tel' => self::e((string) preg_replace('/[^\d+]/', '', (string) ($contact['phone'] ?? ''))),
        ];

        return match ($slug) {
            'impressum' => $lang === 'de' ? self::impressumDe($d) : self::impressumEn($d),
            'datenschutz' => $lang === 'de' ? self::privacyDe($d) : self::privacyEn($d),
            default => null,
        };
    }

    /** @param array<string, string> $d */
    private static function address(array $d): string
    {
        return $d['street'] . '<br />' . $d['city'] . ($d['country'] !== '' ? '<br />' . $d['country'] : '');
    }

    /** @param array<string, string> $d */
    private static function contactLines(array $d, string $phoneLabel, string $emailLabel): string
    {
        $lines = [];
        if ($d['phone'] !== '') {
            $lines[] = $phoneLabel . ': <a href="tel:' . $d['tel'] . '">' . $d['phone'] . '</a>';
        }
        if ($d['email'] !== '') {
            $lines[] = $emailLabel . ': <a href="mailto:' . $d['email'] . '">' . $d['email'] . '</a>';
        }
        return implode('<br />', $lines);
    }

    // ------------------------------------------------------------- Impressum

    /**
     * @param array<string, string> $d
     * @return array{title: string, html: string}
     */
    private static function impressumDe(array $d): array
    {
        $name = $d['business'] !== '' && $d['business'] !== $d['owner']
            ? $d['business'] . '<br />Inhaber: ' . $d['owner']
            : $d['owner'];

        $html = '<h1>Impressum</h1>'
            . '<h2>Angaben gemäß § 5 DDG</h2>'
            . '<p>' . $name . '<br />' . self::address($d) . '</p>'
            . '<h2>Kontakt</h2>'
            . '<p>' . self::contactLines($d, 'Telefon', 'E-Mail') . '</p>'
            . ($d['vat'] !== '' ? '<h2>Umsatzsteuer-ID</h2><p>Umsatzsteuer-Identifikationsnummer gemäß § 27a Umsatzsteuergesetz: ' . $d['vat'] . '</p>' : '')
            . '<h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>'
            . '<p>' . $d['owner'] . '<br />' . self::address($d) . '</p>'
            . '<h2>Verbraucherstreitbeilegung</h2>'
            . '<p>Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer '
            . 'Verbraucherschlichtungsstelle teilzunehmen.</p>'
            . '<p class="legal-updated">' . self::UPDATED['de'] . '</p>';

        return ['title' => 'Impressum', 'html' => $html];
    }

    /**
     * @param array<string, string> $d
     * @return array{title: string, html: string}
     */
    private static function impressumEn(array $d): array
    {
        $name = $d['business'] !== '' && $d['business'] !== $d['owner']
            ? $d['business'] . '<br />Owner: ' . $d['owner']
            : $d['owner'];

        $html = '<h1>Legal notice (Impressum)</h1>'
            . '<p class="legal-note">This is a translation. The <a href="/impressum?lang=de">German version</a> is legally binding.</p>'
            . '<h2>Information according to § 5 DDG (German Digital Services Act)</h2>'
            . '<p>' . $name . '<br />' . self::address($d) . '</p>'
            . '<h2>Contact</h2>'
            . '<p>' . self::contactLines($d, 'Phone', 'Email') . '</p>'
            . ($d['vat'] !== '' ? '<h2>VAT ID</h2><p>VAT identification number according to § 27a of the German VAT Act: ' . $d['vat'] . '</p>' : '')
            . '<h2>Responsible for the content according to § 18 (2) MStV</h2>'
            . '<p>' . $d['owner'] . '<br />' . self::address($d) . '</p>'
            . '<h2>Consumer dispute resolution</h2>'
            . '<p>We are neither willing nor obliged to take part in dispute resolution proceedings '
            . 'before a consumer arbitration board.</p>'
            . '<p class="legal-updated">' . self::UPDATED['en'] . '</p>';

        return ['title' => 'Legal notice', 'html' => $html];
    }

    // --------------------------------------------------------- Privacy policy

    /**
     * @param array<string, string> $d
     * @return array{title: string, html: string}
     */
    private static function privacyDe(array $d): array
    {
        $controller = ($d['business'] !== '' ? $d['business'] . ', Inhaber: ' : '') . $d['owner'];

        $html = '<h1>Datenschutzerklärung</h1>'
            . '<h2>1. Verantwortlicher</h2>'
            . '<p>' . $controller . '<br />' . self::address($d) . '<br />'
            . self::contactLines($d, 'Telefon', 'E-Mail') . '</p>'

            . '<h2>2. Das Wichtigste in Kürze</h2>'
            . '<p>Wir setzen keine Cookies, keine Analyse- oder Tracking-Werkzeuge und keine Werbenetzwerke ein. '
            . 'Personenbezogene Daten verarbeiten wir nur, soweit es für den Betrieb dieser Website und die '
            . 'Beantwortung Ihrer Anfragen nötig ist.</p>'

            . '<h2>3. Hosting und Server-Logfiles</h2>'
            . '<p>Diese Website wird bei Bluehost gehostet (Newfold Digital, Inc., USA). Beim Aufruf der Website '
            . 'verarbeitet der Server automatisch Daten, die Ihr Browser '
            . 'übermittelt: IP-Adresse, Datum und Uhrzeit, aufgerufene Seite, zuvor besuchte Seite (Referrer) sowie '
            . 'Browser und Betriebssystem. Das ist technisch nötig, um die Website auszuliefern und ihre Sicherheit '
            . 'zu gewährleisten (Art. 6 Abs. 1 lit. f DSGVO). Die Logfiles werden vom Hoster nach dessen Vorgaben '
            . 'gelöscht. Mit dem Hoster besteht ein Vertrag zur Auftragsverarbeitung (Art. 28 DSGVO). Die Daten können '
            . 'dabei auch in den USA verarbeitet werden; Grundlage dafür sind die EU-Standardvertragsklauseln.</p>'

            . '<h2>4. Kontaktformular</h2>'
            . '<p>Wenn Sie uns über das Kontaktformular schreiben, verarbeiten wir Ihren Namen, Ihre E-Mail-Adresse, '
            . 'Ihre Telefonnummer, Betreff und Nachricht sowie Zeitpunkt und IP-Adresse der Anfrage, um Ihre Anfrage '
            . 'zu beantworten (Art. 6 Abs. 1 lit. b DSGVO, bei vorvertraglichen Anfragen; im Übrigen Art. 6 Abs. 1 '
            . 'lit. f DSGVO). Die Anfrage wird auf unserem Server außerhalb des öffentlich erreichbaren Bereichs '
            . 'gespeichert und per E-Mail an unser Postfach bei Google (Gmail; Google Ireland Limited, Gordon House, '
            . 'Barrow Street, Dublin 4, Irland) weitergeleitet. Google kann Daten auch in den USA verarbeiten; '
            . 'Google LLC ist nach dem EU-US Data Privacy Framework zertifiziert. Wir löschen Ihre Anfrage, sobald sie '
            . 'erledigt ist, es sei denn, gesetzliche Aufbewahrungspflichten (z. B. § 257 HGB, § 147 AO) stehen dem '
            . 'entgegen. Zum Schutz vor Missbrauch zählen wir die Anfragen je IP-Adresse: Dazu speichern wir einen '
            . 'Hashwert (SHA-256) Ihrer IP-Adresse mit den Zeitpunkten Ihrer Anfragen der letzten 15 Minuten (Art. 6 Abs. 1 lit. f DSGVO).</p>'

            . '<h2>5. Bilder von Unsplash</h2>'
            . '<p>Einige Fotos auf dieser Website werden von den Servern von Unsplash geladen (images.unsplash.com; '
            . 'Unsplash Inc., USA). Dabei übermittelt Ihr Browser Ihre IP-Adresse an Unsplash. Rechtsgrundlage ist '
            . 'unser berechtigtes Interesse an einer ansprechenden Darstellung (Art. 6 Abs. 1 lit. f DSGVO). '
            . 'Informationen zum Datenschutz bei Unsplash: '
            . '<a href="https://unsplash.com/privacy" rel="noopener">unsplash.com/privacy</a>.</p>'

            . '<h2>6. Schriftarten</h2>'
            . '<p>Die Schriftart „Inter“ wird von unserem eigenen Server geladen. Es findet keine Verbindung zu '
            . 'Google oder anderen Schriftanbietern statt.</p>'

            . '<h2>7. Speicherung im Browser</h2>'
            . '<p>Wenn Sie Sprache (EN/DE) oder Region (Europa/Indien) umschalten, speichern wir diese Auswahl im '
            . 'lokalen Speicher (localStorage) Ihres Browsers, damit sie beim nächsten Besuch erhalten bleibt. Diese '
            . 'Daten verlassen Ihr Gerät nicht. Die Speicherung ist für den von Ihnen gewünschten Dienst unbedingt '
            . 'erforderlich (§ 25 Abs. 2 Nr. 2 TDDDG). Sie können sie jederzeit über die Einstellungen Ihres Browsers '
            . 'löschen.</p>'

            . '<h2>8. Links zu sozialen Netzwerken</h2>'
            . '<p>Wir verlinken auf unsere Profile und Reels bei Instagram, Facebook, YouTube und TikTok. Es handelt '
            . 'sich um einfache Links, nicht um eingebettete Inhalte oder Plugins: Erst wenn Sie einen Link anklicken, '
            . 'verlassen Sie unsere Website, und es gelten die Datenschutzbestimmungen des jeweiligen Anbieters.</p>'

            . '<h2>9. Ihre Rechte</h2>'
            . '<p>Sie haben das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16), Löschung (Art. 17), '
            . 'Einschränkung der Verarbeitung (Art. 18) und Datenübertragbarkeit (Art. 20). Verarbeitungen auf '
            . 'Grundlage von Art. 6 Abs. 1 lit. f DSGVO können Sie aus Gründen, die sich aus Ihrer besonderen '
            . 'Situation ergeben, jederzeit widersprechen (Art. 21). Schreiben Sie uns dazu einfach an die oben '
            . 'genannte Adresse. Sie können sich außerdem bei einer Datenschutz-Aufsichtsbehörde beschweren '
            . '(Art. 77 DSGVO), zum Beispiel beim Hessischen Beauftragten für Datenschutz und Informationsfreiheit, '
            . 'Gustav-Stresemann-Ring 1, 65189 Wiesbaden.</p>'

            . '<p class="legal-updated">' . self::UPDATED['de'] . '</p>';

        return ['title' => 'Datenschutzerklärung', 'html' => $html];
    }

    /**
     * @param array<string, string> $d
     * @return array{title: string, html: string}
     */
    private static function privacyEn(array $d): array
    {
        $controller = ($d['business'] !== '' ? $d['business'] . ', owner: ' : '') . $d['owner'];

        $html = '<h1>Privacy policy</h1>'
            . '<p class="legal-note">This is a translation. The <a href="/datenschutz?lang=de">German version</a> is legally binding.</p>'
            . '<h2>1. Controller</h2>'
            . '<p>' . $controller . '<br />' . self::address($d) . '<br />'
            . self::contactLines($d, 'Phone', 'Email') . '</p>'

            . '<h2>2. In short</h2>'
            . '<p>We use no cookies, no analytics or tracking tools and no advertising networks. We only process '
            . 'personal data where it is needed to run this website and to answer your enquiries.</p>'

            . '<h2>3. Hosting and server log files</h2>'
            . '<p>This website is hosted by Bluehost (Newfold Digital, Inc., USA). When you open the website, '
            . 'the server automatically processes data your '
            . 'browser sends: IP address, date and time, the page requested, the previous page (referrer), and your '
            . 'browser and operating system. This is technically necessary to deliver the website and keep it secure '
            . '(Art. 6(1)(f) GDPR). The host deletes log files according to its own policy. We have a data '
            . 'processing agreement with the host (Art. 28 GDPR). The data may also be processed in the USA; this is '
            . 'based on the EU Standard Contractual Clauses.</p>'

            . '<h2>4. Contact form</h2>'
            . '<p>When you write to us through the contact form, we process your name, email address, phone number, '
            . 'subject and message, plus the time and IP address of the request, to answer you (Art. 6(1)(b) GDPR '
            . 'for pre-contractual enquiries, otherwise Art. 6(1)(f) GDPR). The enquiry is stored on our server '
            . 'outside the publicly accessible area and forwarded by email to our mailbox at Google (Gmail; Google '
            . 'Ireland Limited, Gordon House, Barrow Street, Dublin 4, Ireland). Google may also process data in the '
            . 'USA; Google LLC is certified under the EU-US Data Privacy Framework. We delete your enquiry once it '
            . 'has been dealt with, unless statutory retention periods apply (e.g. § 257 HGB, § 147 AO). To prevent '
            . 'abuse we count requests per IP address: we store a hash (SHA-256) of your IP address with the times of your requests in the last 15 minutes (Art. 6(1)(f) GDPR).</p>'

            . '<h2>5. Images from Unsplash</h2>'
            . '<p>Some photos on this website are loaded from Unsplash\'s servers (images.unsplash.com; Unsplash '
            . 'Inc., USA). Your browser sends your IP address to Unsplash when it does so. The legal basis is our '
            . 'legitimate interest in an appealing presentation (Art. 6(1)(f) GDPR). Unsplash\'s privacy policy: '
            . '<a href="https://unsplash.com/privacy" rel="noopener">unsplash.com/privacy</a>.</p>'

            . '<h2>6. Fonts</h2>'
            . '<p>The "Inter" font is served from our own server. No connection is made to Google or any other font '
            . 'provider.</p>'

            . '<h2>7. Storage in your browser</h2>'
            . '<p>When you switch language (EN/DE) or region (Europe/India), we keep your choice in your browser\'s '
            . 'local storage so it is still set on your next visit. This data never leaves your device. Storing it '
            . 'is strictly necessary for the service you asked for (§ 25(2) no. 2 TDDDG). You can delete it at any '
            . 'time in your browser settings.</p>'

            . '<h2>8. Links to social networks</h2>'
            . '<p>We link to our profiles and reels on Instagram, Facebook, YouTube and TikTok. These are plain '
            . 'links, not embedded content or plugins: only when you click one do you leave our website, and the '
            . 'privacy policy of that provider applies.</p>'

            . '<h2>9. Your rights</h2>'
            . '<p>You have the right of access (Art. 15 GDPR), rectification (Art. 16), erasure (Art. 17), '
            . 'restriction of processing (Art. 18) and data portability (Art. 20). You may object at any time, on '
            . 'grounds relating to your particular situation, to processing based on Art. 6(1)(f) GDPR (Art. 21). '
            . 'Just write to us at the address above. You can also lodge a complaint with a data protection '
            . 'authority (Art. 77 GDPR), for example the Hessian Commissioner for Data Protection and Freedom of '
            . 'Information, Gustav-Stresemann-Ring 1, 65189 Wiesbaden, Germany.</p>'

            . '<p class="legal-updated">' . self::UPDATED['en'] . '</p>';

        return ['title' => 'Privacy policy', 'html' => $html];
    }

    private static function e(string $value): string
    {
        return htmlspecialchars(trim($value), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }
}
