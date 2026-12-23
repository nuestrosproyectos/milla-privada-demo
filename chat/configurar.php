<?php
// Página privada para poner la clave de Claude del chat sin entrar en el servidor.
// Solo funciona con el enlace secreto (aquí se guarda únicamente su huella) y solo mientras no haya clave guardada.
// La clave se comprueba con Claude y se guarda en clave-claude.txt, en la carpeta por encima de public_html.
declare(strict_types=1);
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');
header('Referrer-Policy: no-referrer');

const HUELLA = '89816d89f1a176e369a236b9cd4624e2c5d2843e2e526c2ffac06be44872c486';
const MODELO = 'claude-opus-5-6';

$FUERA = dirname(__DIR__, 2);
$FICH = $FUERA . '/clave-claude.txt';
$t = (string)($_POST['t'] ?? $_GET['t'] ?? '');
if (!hash_equals(HUELLA, hash('sha256', $t))) { http_response_code(404); exit; }

// Como mucho 8 intentos por hora desde la misma conexión
$lim = sys_get_temp_dir() . '/mp_conf_' . md5($_SERVER['REMOTE_ADDR'] ?? 'x');
$ahora = time();
$marcas = array_filter(@json_decode((string)@file_get_contents($lim), true) ?: [], fn($x) => $x > $ahora - 3600);

$estado = '';
$tipo = '';
if (is_file($FICH) && trim((string)@file_get_contents($FICH)) !== '') {
    $estado = 'La clave ya está guardada y el chat está activo. Para cambiarla, borra el archivo clave-claude.txt en el Administrador de archivos de Hostinger (carpeta por encima de public_html) y vuelve a abrir este enlace.';
    $tipo = 'ok';
} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $marcas[] = $ahora;
    @file_put_contents($lim, json_encode(array_values($marcas)), LOCK_EX);
    $clave = trim((string)($_POST['clave'] ?? ''));
    if (count($marcas) > 8) {
        $estado = 'Demasiados intentos. Espera una hora y vuelve a probar.'; $tipo = 'mal';
    } elseif (!preg_match('/^sk-ant-[A-Za-z0-9_\-]{20,300}$/', $clave)) {
        $estado = 'Eso no parece una clave de Claude. Debe empezar por «sk-ant-». Cópiala entera desde la consola de Claude.'; $tipo = 'mal';
    } else {
        require __DIR__ . '/vendor/autoload.php';
        try {
            $c = new Anthropic\Client(apiKey: $clave, requestOptions: ['timeout' => 20, 'maxRetries' => 1]);
            $c->models->retrieve(MODELO);
            if (!is_writable($FUERA)) {
                $estado = 'La clave funciona, pero no puedo guardarla en el servidor (sin permiso de escritura). Hay que crear clave-claude.txt a mano en Hostinger.'; $tipo = 'mal';
            } elseif (@file_put_contents($FICH, $clave . "\n", LOCK_EX) === false) {
                $estado = 'La clave funciona, pero no se ha podido guardar. Vuelve a intentarlo.'; $tipo = 'mal';
            } else {
                @chmod($FICH, 0600);
                $estado = '¡Hecho! La clave funciona y está guardada. El chat aparecerá en la web en unos minutos (abre la web en una pestaña nueva o en modo incógnito).'; $tipo = 'ok';
            }
        } catch (Anthropic\Core\Exceptions\AuthenticationException $e) {
            $estado = 'Claude dice que la clave no es válida. Revisa que la has copiado entera.'; $tipo = 'mal';
        } catch (Anthropic\Core\Exceptions\PermissionDeniedException | Anthropic\Core\Exceptions\NotFoundException $e) {
            $estado = 'La clave es válida pero no tiene acceso al modelo del chat. Revisa en la consola de Claude que la cuenta tiene saldo y acceso a Claude Opus 5.6.'; $tipo = 'mal';
        } catch (Throwable $e) {
            error_log('configurar chat: ' . get_class($e) . ' ' . $e->getMessage());
            $estado = 'No he podido comprobar la clave con Claude ahora mismo. Espera un minuto y vuelve a probar.'; $tipo = 'mal';
        }
    }
}
$h = fn($s) => htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
?><!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>Activar el chat · Milla Privada</title>
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0c0a09;color:#f2ebdd;font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;padding:20px}
main{width:100%;max-width:460px;background:#151210;border:1px solid rgba(242,235,221,.14);border-radius:20px;padding:28px}
h1{font:400 30px/1.1 "Instrument Serif","Times New Roman",serif;margin:0 0 6px}p{margin:0 0 14px;color:rgba(242,235,221,.8)}
ol{padding-left:20px;margin:0 0 18px;color:rgba(242,235,221,.8)}a{color:#f2ebdd}
input{width:100%;box-sizing:border-box;padding:13px 14px;border-radius:12px;border:1px solid rgba(242,235,221,.25);background:#1f1b18;color:#f2ebdd;font:15px/1.2 ui-monospace,monospace;margin-bottom:12px}
button{width:100%;padding:14px;border:0;border-radius:999px;background:#d3202e;color:#fff;font-weight:650;font-size:16px;cursor:pointer}
.e{padding:12px 14px;border-radius:12px;margin-bottom:16px}.ok{background:rgba(61,220,132,.12);border:1px solid rgba(61,220,132,.4)}.mal{background:rgba(211,32,46,.14);border:1px solid rgba(211,32,46,.5)}
</style></head><body><main>
<h1>Activar el chat</h1>
<?php if ($estado): ?><div class="e <?= $tipo ?>"><?= $h($estado) ?></div><?php endif; ?>
<?php if ($tipo !== 'ok'): ?>
<ol><li>Crea la clave en <a href="https://platform.claude.com/settings/keys" target="_blank" rel="noopener">la consola de Claude</a> (botón «Create Key») y cópiala.</li>
<li>Pégala aquí. Se comprueba con Claude y se guarda en el servidor, fuera de la web pública. Nadie más la verá.</li></ol>
<form method="post" autocomplete="off"><input type="hidden" name="t" value="<?= $h($t) ?>">
<input type="password" name="clave" placeholder="sk-ant-…" required autocomplete="off" spellcheck="false">
<button type="submit">Comprobar y guardar</button></form>
<?php else: ?><p><a href="/">Ir a millaprivada.com →</a></p><?php endif; ?>
</main></body></html>
