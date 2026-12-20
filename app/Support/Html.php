<?php

namespace App\Support;

use DOMComment;
use DOMDocument;
use DOMElement;
use DOMNode;
use LIBXML_HTML_NODEFDTD;
use LIBXML_HTML_NOIMPLIED;

/** Keeps admin-authored rich text from becoming stored XSS. */
class Html
{
    /** Tags that are safe to render inside .prose-site. */
    private const ALLOWED = [
        'p', 'br', 'hr', 'div', 'span', 'strong', 'b', 'em', 'i', 'u', 's', 'small',
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'blockquote',
        'a', 'img', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td',
        'code', 'pre', 'figure', 'figcaption',
    ];

    /** Tags removed together with their contents. */
    private const DROP = [
        'script', 'style', 'iframe', 'object', 'embed', 'applet', 'svg', 'math',
        'form', 'input', 'button', 'select', 'textarea', 'template', 'link', 'meta',
    ];

    public static function clean(?string $html): ?string
    {
        if ($html === null || $html === '') {
            return $html;
        }

        $document = new DOMDocument('1.0', 'UTF-8');
        $previous = libxml_use_internal_errors(true);
        $document->loadHTML(
            '<?xml encoding="UTF-8"?><div id="af-clean-root">'.$html.'</div>',
            LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD,
        );
        libxml_clear_errors();
        libxml_use_internal_errors($previous);

        $root = $document->documentElement;
        if (! $root) {
            return '';
        }

        self::purge($root);

        $output = '';
        foreach ($root->childNodes as $node) {
            $output .= $document->saveHTML($node);
        }

        return $output;
    }

    private static function purge(DOMNode $parent): void
    {
        foreach (iterator_to_array($parent->childNodes) as $child) {
            self::purgeNode($parent, $child);
        }
    }

    private static function purgeNode(DOMNode $parent, DOMNode $child): void
    {
        if ($child instanceof DOMComment) {
            $parent->removeChild($child);

            return;
        }

        if (! $child instanceof DOMElement) {
            return;
        }

        $tag = strtolower($child->nodeName);

        if (in_array($tag, self::DROP, true)) {
            $parent->removeChild($child);

            return;
        }

        if (! in_array($tag, self::ALLOWED, true)) {
            $children = iterator_to_array($child->childNodes);
            while ($child->firstChild) {
                $parent->insertBefore($child->firstChild, $child);
            }
            $parent->removeChild($child);

            foreach ($children as $grandchild) {
                self::purgeNode($parent, $grandchild);
            }

            return;
        }

        self::cleanAttributes($child);
        self::purge($child);
    }

    private static function cleanAttributes(DOMElement $element): void
    {
        $tag = strtolower($element->nodeName);
        $allowed = match ($tag) {
            'a' => ['href', 'title', 'target', 'rel'],
            'img' => ['src', 'alt', 'width', 'height', 'title'],
            default => [],
        };

        foreach (iterator_to_array($element->attributes) as $attribute) {
            $name = strtolower($attribute->nodeName);

            if (! in_array($name, $allowed, true)) {
                $element->removeAttributeNode($attribute);

                continue;
            }

            if (in_array($name, ['href', 'src'], true) && ! self::safeUrl($attribute->value)) {
                $element->removeAttributeNode($attribute);
            }
        }

        if ($tag === 'a' && $element->hasAttribute('href')) {
            $element->setAttribute('rel', 'noopener noreferrer');
        }
    }

    public static function safeUrl(string $value): bool
    {
        // Browsers ignore embedded control characters when reading URLs.
        $value = preg_replace('/[\x00-\x20\x7F]/', '', trim($value)) ?? '';

        if ($value === '' || str_starts_with($value, '//') || str_starts_with($value, '\\\\')) {
            return false;
        }

        if (preg_match('/^[a-z][a-z0-9+.-]*:/i', $value)) {
            return (bool) preg_match('/^(https?:\/\/|mailto:|tel:)/i', $value);
        }

        // No scheme: a relative path or fragment.
        return true;
    }
}
