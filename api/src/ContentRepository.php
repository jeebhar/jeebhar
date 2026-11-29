<?php

declare(strict_types=1);

namespace Jeebhar;

/**
 * Stores the site content as one JSON file.
 *
 * The whole site is a single document edited by one admin, so a database would
 * add cost and nothing else. Writes go to a temp file and are renamed into
 * place, which is atomic: a visitor never reads half-written content.
 * The previous version is kept as content.previous.json as a one-step undo.
 */
final class ContentRepository
{
    private string $file;

    private string $seedFile;

    public function __construct(string $dataDir, string $seedFile)
    {
        $this->file = $dataDir . '/content.json';
        $this->seedFile = $seedFile;
    }

    /**
     * The saved content, or the seed before the first save.
     *
     * A field added in a release after the last save (e.g. `legal`) is missing
     * from the saved file; it is taken from the seed, so the new section shows
     * its default text instead of being blank. Fields that are present, even
     * if empty, are never touched: what the editor saved wins.
     *
     * @return array<string, mixed>
     */
    public function get(): array
    {
        $seed = json_decode((string) @file_get_contents($this->seedFile), true);
        $seed = is_array($seed) ? $seed : [];
        $saved = is_file($this->file) ? json_decode((string) @file_get_contents($this->file), true) : null;
        $data = is_array($saved) ? $saved + $seed : $seed;
        return (new ContentValidator())->complete($data);
    }

    /**
     * @param array<string, mixed> $content already validated
     * @return array<string, mixed>
     */
    public function save(array $content): array
    {
        $dir = dirname($this->file);
        if (!is_dir($dir) && !mkdir($dir, 0700, true) && !is_dir($dir)) {
            throw new \RuntimeException("Cannot create data directory $dir");
        }

        if (is_file($this->file)) {
            @copy($this->file, $dir . '/content.previous.json');
        }

        $temp = $this->file . '.' . bin2hex(random_bytes(4)) . '.tmp';
        $json = json_encode($content, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        if ($json === false || file_put_contents($temp, $json, LOCK_EX) === false || !rename($temp, $this->file)) {
            @unlink($temp);
            throw new \RuntimeException('Could not write content.json');
        }

        return $content;
    }
}
