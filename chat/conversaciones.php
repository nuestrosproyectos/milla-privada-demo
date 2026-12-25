<?php
// Página privada: lo que escriben en el chat y cuántas veces lo pulsan.
// La primera vez se abre con un enlace secreto (aquí solo está su huella) para crear la contraseña;
// después se entra con esa contraseña y el enlace ya no sirve. Sin enlace ni contraseña creada: 404.
declare(strict_types=1);
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');
header('Referrer-Policy: no-referrer');
header('X-Content-Type-Options: nosniff');
header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");

const HUELLA = 'c932853d6d6561c6dc6f5b49e5e53f500962a58f2a8576f463fe786694ebcd2b';
const DIAS = 30;          // lo mismo que dice la política de privacidad
const MIN_CLAVE = 10;
const INTENTOS_HORA = 8;

date_default_timezone_set('Europe/Madrid');
$SITIO = dirname(__DIR__);
$FUERA = dirname($SITIO);
$DATOS = (is_writable($FUERA) ? $FUERA : sys_get_temp_dir()) . '/.chat-millaprivada';
$ACCESO = $DATOS . '/acceso.json';
$ahora = time();
$h = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$leer = fn(string $f) => @json_decode((string)@file_get_contents($f), true) ?: [];

$hash = (string)($leer($ACCESO)['clave'] ?? '');
$t = (string)($_POST['t'] ?? $_GET['t'] ?? '');
$crear = $hash === '' && hash_equals(HUELLA, hash('sha256', $t));
if ($hash === '' && !$crear) { http_response_code(404); exit; }

session_name('mp_conv');
session_set_cookie_params(['lifetime' => 0, 'path' => '/chat/', 'secure' => true, 'httponly' => true, 'samesite' => 'Strict']);
session_start();
$volver = function () { header('Location: conversaciones.php', true, 303); exit; };
$entrar = function () use ($ahora, &$hash) {
    session_regenerate_id(true);
    $_SESSION = ['ok' => hash('sha256', $hash), 'hasta' => $ahora + 8 * 3600, 'csrf' => bin2hex(random_bytes(16))];
};
$dentro = $hash !== '' && hash_equals(hash('sha256', $hash), (string)($_SESSION['ok'] ?? '')) && ($_SESSION['hasta'] ?? 0) > $ahora;
$post = $_SERVER['REQUEST_METHOD'] === 'POST';
$error = '';

if ($crear && $post) {
    $c = (string)($_POST['clave'] ?? '');
    if (mb_strlen($c) < MIN_CLAVE) $error = 'Es muy corta. Pon al menos ' . MIN_CLAVE . ' caracteres.';
    elseif (strlen($c) > 72) $error = 'Es demasiado larga. Pon una más corta.';
    elseif ($c !== (string)($_POST['clave2'] ?? '')) $error = 'Las dos contraseñas no son iguales. Escríbelas otra vez.';
    else {
        if (!is_dir($DATOS)) @mkdir($DATOS, 0700, true);
        $hash = password_hash($c, PASSWORD_DEFAULT);
        $fh = @fopen($ACCESO, 'x');       // 'x': nunca sobrescribe una contraseña ya creada
        if (!$fh || !fwrite($fh, json_encode(['clave' => $hash]))) $error = 'No se ha podido guardar. Vuelve a intentarlo.';
        else { fclose($fh); @chmod($ACCESO, 0600); $entrar(); $volver(); }
    }
} elseif (!$crear && !$dentro && $post) {
    $lim = $DATOS . '/ent_' . md5(($_SERVER['REMOTE_ADDR'] ?? 'x') . 'mp-conv');
    $marcas = array_values(array_filter($leer($lim), fn($x) => $x > $ahora - 3600));
    if (count($marcas) >= INTENTOS_HORA) $error = 'Demasiados intentos. Espera una hora y vuelve a probar.';
    elseif (password_verify((string)($_POST['clave'] ?? ''), $hash)) { @unlink($lim); $entrar(); $volver(); }
    else {
        $marcas[] = $ahora;
        @file_put_contents($lim, json_encode($marcas), LOCK_EX);
        $error = 'La contraseña no es correcta.';
    }
} elseif ($dentro && $post) {
    if (!hash_equals((string)$_SESSION['csrf'], (string)($_POST['csrf'] ?? ''))) { http_response_code(403); exit('Recarga la página y vuelve a probar.'); }
    if (isset($_POST['salir'])) { $_SESSION = []; session_destroy(); $volver(); }
    $id = (string)($_POST['borrar'] ?? '');
    if (preg_match('/^[a-f0-9]{32}$/', $id) && isset($_POST['seguro'])) @unlink("$DATOS/c_$id.json");
    $volver();
}

$conv = [];
$cuenta = [];
$tipos = ['chat-abre' => 'Pulsan el chat', 'chat' => 'Escriben en el chat', 'chat-reserva' => 'Piden reserva por el chat',
          'wa' => 'Pulsan WhatsApp', 'tel' => 'Pulsan Llamar'];
if ($dentro) {
    foreach (glob("$DATOS/c_*.json") ?: [] as $f) {
        if (filemtime($f) < $ahora - DIAS * 86400) { @unlink($f); continue; }
        $c = $leer($f);
        if (!$c) continue;
        $reg = $c['registro'] ?? [];
        if (!$reg || count(array_filter($reg, fn($r) => $r['q'] === 'cliente')) < ($c['turnos'] ?? 0)) {
            // Conversaciones anteriores a este registro: se sacan de los mensajes
            $reg = [];
            foreach ($c['mensajes'] ?? [] as $m) {
                $x = '';
                foreach ((array)$m['content'] as $b) if (is_array($b) && ($b['type'] ?? '') === 'text') $x .= ($x === '' ? '' : "\n") . $b['text'];
                $x = trim((string)preg_replace('~<contexto>.*?</contexto>~s', '', $x));
                if ($x !== '') $reg[] = ['t' => 0, 'q' => $m['role'] === 'user' ? 'cliente' : 'chat', 'x' => $x];
            }
        }
        $conv[] = ['id' => substr(basename($f, '.json'), 2), 'fin' => filemtime($f), 'reg' => $reg] + $c;
    }
    usort($conv, fn($a, $b) => $b['fin'] <=> $a['fin']);
    foreach ($tipos as $k => $_) {
        foreach ($leer("$FUERA/.contador-$k-millaprivada.json") as $dia => $o) {
            foreach ($o as $origen => $pags) $cuenta[$dia][$k][$origen] = array_sum($pags);
        }
    }
    krsort($cuenta);
}
$suma = function (string $k, string $desde, ?string $origen = null) use ($cuenta): int {
    $n = 0;
    foreach ($cuenta as $dia => $x) if ($dia >= $desde) $n += $origen ? ($x[$k][$origen] ?? 0) : array_sum($x[$k] ?? []);
    return $n;
};
$hoy = date('Y-m-d');
$sem = date('Y-m-d', strtotime('-6 days'));
$csrf = $h($_SESSION['csrf'] ?? '');
?><!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>Chat · Milla Privada</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#0c0a09;color:#f2ebdd;font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;padding:24px 16px 60px}
main{max-width:920px;margin:auto}main.p{max-width:440px;margin-top:10vh}h1{font:400 34px/1.1 Georgia,serif;margin:0 0 6px}h2{font-size:20px;margin:34px 0 10px}
p{margin:0 0 14px;color:#cfc7ba}label{display:block;margin:0 0 6px}
input[type=password]{width:100%;padding:13px 14px;border-radius:12px;border:1px solid #6b6259;background:#1f1b18;color:#f2ebdd;font-size:16px;margin-bottom:14px}
button{padding:12px 20px;border:0;border-radius:999px;background:#d3202e;color:#fff;font-weight:650;font-size:15px;cursor:pointer}button.s{background:none;border:1px solid #6b6259;color:#f2ebdd;padding:8px 14px;font-size:14px}
:focus-visible{outline:2px solid #f2ebdd;outline-offset:2px}.mal{padding:12px 14px;border-radius:12px;margin-bottom:16px;background:#3a1417;border:1px solid #d3202e;color:#fff}
.cab{display:flex;justify-content:space-between;align-items:flex-start;gap:16px}.t{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px}
.t div{background:#171311;border:1px solid #332c27;border-radius:14px;padding:14px}.t b{display:block;font-size:30px;line-height:1.2}.t small{color:#b8afa2;display:block}
.tabla{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:15px}th,td{text-align:right;padding:8px 10px;border-bottom:1px solid #332c27;font-variant-numeric:tabular-nums}th:first-child,td:first-child{text-align:left;white-space:nowrap}th{color:#b8afa2;font-weight:500}
details.c{background:#171311;border:1px solid #332c27;border-radius:14px;margin-bottom:10px}details.c>summary{padding:14px;cursor:pointer}summary small{color:#b8afa2;display:block}
.r{color:#6fe3a1;font-weight:650}.m{padding:0 14px 14px;display:flex;flex-direction:column;gap:8px}.m p{margin:0;max-width:85%;padding:9px 13px;border-radius:14px;white-space:pre-wrap;overflow-wrap:anywhere;color:#f2ebdd;background:#26201c;align-self:flex-start}
.m p.cliente{background:#a81824;color:#fff;align-self:flex-end}.m p.aviso{align-self:center;background:none;color:#e9b96a;font-size:14px}.m p small{display:block;opacity:.8;font-size:12px}.b{margin-top:6px;font-size:14px}.b summary{cursor:pointer;color:#b8afa2}.b form{margin-top:8px}
</style></head><body>
<?php if ($crear): ?>
<main class="p"><h1>Crea tu contraseña</h1><p>Con ella verás lo que escriben en el chat. Elige una que no uses en otro sitio, de <?= MIN_CLAVE ?> caracteres o más, y guárdala en tu navegador.</p>
<?php if ($error): ?><div class="mal" role="alert"><?= $h($error) ?></div><?php endif; ?>
<form method="post" action="conversaciones.php"><input type="hidden" name="t" value="<?= $h($t) ?>">
<label for="a">Contraseña nueva</label><input id="a" type="password" name="clave" required minlength="<?= MIN_CLAVE ?>" autocomplete="new-password">
<label for="b">Escríbela otra vez</label><input id="b" type="password" name="clave2" required autocomplete="new-password">
<button>Guardar y entrar</button></form></main>
<?php elseif (!$dentro): ?>
<main class="p"><h1>Chat de Milla Privada</h1><p>Escribe tu contraseña para ver las conversaciones.</p>
<?php if ($error): ?><div class="mal" role="alert"><?= $h($error) ?></div><?php endif; ?>
<form method="post"><label for="a">Contraseña</label><input id="a" type="password" name="clave" required autocomplete="current-password"><button>Entrar</button></form></main>
<?php else: ?>
<main><div class="cab"><div><h1>Chat de Milla Privada</h1><p>Actualizado a las <?= date('H:i') ?>. Recarga la página para ver lo último.</p></div>
<form method="post"><input type="hidden" name="csrf" value="<?= $csrf ?>"><button class="s" name="salir" value="1">Salir</button></form></div>
<h2>Últimos 7 días</h2><div class="t">
<?php foreach ($tipos as $k => $n): ?><div><small><?= $h($n) ?></small><b><?= $suma($k, $sem) ?></b><small>Hoy: <?= $suma($k, $hoy) ?> · De anuncios: <?= $suma($k, $sem, 'anuncio') ?></small></div><?php endforeach; ?>
</div>
<h2>Día a día</h2>
<?php if (!$cuenta): ?><p>Todavía no hay pulsaciones.</p><?php else: ?><div class="tabla"><table><tr><th>Día</th><?php foreach ($tipos as $n): ?><th><?= $h($n) ?></th><?php endforeach; ?></tr>
<?php foreach (array_slice($cuenta, 0, 60, true) as $dia => $x): ?><tr><td><?= $h(date('d/m/Y', (int)strtotime((string)$dia))) ?></td><?php foreach ($tipos as $k => $_): ?><td><?= array_sum($x[$k] ?? []) ?></td><?php endforeach; ?></tr><?php endforeach; ?></table></div><?php endif; ?>
<p style="margin-top:12px">«Pulsan el chat» se cuenta desde el 25/12/2026. Son pulsaciones, no personas: si alguien lo abre tres veces, cuenta tres. También cuentan tus propias pruebas.</p>
<h2>Conversaciones (<?= count($conv) ?>)</h2><p>Se borran solas a los <?= DIAS ?> días, como dice tu política de privacidad.</p>
<?php if (!$conv): ?><p>Todavía no hay conversaciones guardadas.</p><?php endif; ?>
<?php foreach ($conv as $c): $primero = '';
    foreach ($c['reg'] as $r) if ($r['q'] === 'cliente') { $primero = $r['x']; break; } ?>
<details class="c"><summary><?= $h(mb_strimwidth($primero, 0, 110, '…')) ?><small><?= date('d/m/Y H:i', (int)($c['creado'] ?? $c['fin'])) ?> · <?= $h($c['pagina'] ?? '/') ?> · <?= $h(strtoupper((string)($c['idioma'] ?? 'es'))) ?><?= !empty($c['ads']) ? ' · viene de un anuncio' : '' ?><?php if (!empty($c['reservas'])): ?> · <span class="r">Pidió reserva</span><?php endif; ?></small></summary>
<div class="m"><?php foreach ($c['reg'] as $r): ?><p class="<?= in_array($r['q'], ['cliente', 'aviso'], true) ? $r['q'] : 'chat' ?>"><small><?= ['cliente' => 'Cliente', 'chat' => 'Chat', 'aviso' => 'Aviso'][$r['q']] ?? '' ?><?= $r['t'] ? ' · ' . date('H:i', (int)$r['t']) : '' ?></small><?= $h($r['x']) ?></p><?php endforeach; ?>
<details class="b"><summary>Borrar esta conversación</summary><form method="post"><input type="hidden" name="csrf" value="<?= $csrf ?>"><input type="hidden" name="seguro" value="1"><button class="s" name="borrar" value="<?= $h($c['id']) ?>">Sí, borrarla para siempre</button></form></details></div></details>
<?php endforeach; ?></main>
<?php endif; ?></body></html>
