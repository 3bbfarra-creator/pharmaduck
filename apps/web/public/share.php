<?php
/* Link previews of /c/<link> (2026-12-23): .htaccess rule 2b sends WhatsApp, Telegram… here, never people. The tags come from
   the worker (workers/transfer/src/devchal.js sharePage); if it doesn't answer, the home page's preview is shown. */
$s = isset($_GET['s']) && is_string($_GET['s']) ? $_GET['s'] : '';
$html = preg_match('/^[a-z][a-z0-9-]{1,40}$/D', $s)
	? @file_get_contents('https://pharmaduck-transfer.pharmaduck.workers.dev/og/c/' . $s, false, stream_context_create(['http' => ['timeout' => 5]]))
	: false;
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store');
echo $html ?: file_get_contents(__DIR__ . '/index.html');
