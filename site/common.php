<?php
declare(strict_types=1);
session_start();
function db(): PDO {
    static $db;
    return $db ??= new PDO('mysql:host='.getenv('DB_HOST').';dbname='.getenv('DB_NAME').';charset=utf8mb4', getenv('DB_USER'), getenv('DB_PASSWORD'), [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC]);
}
function e($s): string { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); }
function post(string $key): string { return is_string($_POST[$key] ?? null) ? trim($_POST[$key]) : ''; }
function redirect(string $url): never { header('Location: '.$url); exit; }
function csrf(): string { return $_SESSION['csrf'] ??= bin2hex(random_bytes(32)); }
function token(): void { echo '<input type="hidden" name="csrf" value="'.e(csrf()).'">'; }
function check(): void { if (!hash_equals(csrf(), post('csrf'))) { http_response_code(403); exit('Недействительный запрос'); } }
function cookie(string $value, int $until): void { setcookie('remember', $value, ['expires'=>$until,'path'=>'/','httponly'=>true,'samesite'=>'Lax','secure'=>!empty($_SERVER['HTTPS'])]); }
function user(): ?int {
    if (isset($_SESSION['uid'])) return (int)$_SESSION['uid'];
    $value = $_COOKIE['remember'] ?? '';
    if (!is_string($value) || !preg_match('/^[a-f0-9]{64}$/D', $value)) return null;
    $q=db()->prepare('SELECT id FROM users WHERE remember_hash=? AND remember_until>NOW()');
    $q->execute([hash('sha256',$value)]);
    $id=$q->fetchColumn();
    if (!$id) return null;
    session_regenerate_id(true);
    return $_SESSION['uid']=(int)$id;
}
function login(int $id, bool $remember): void {
    session_regenerate_id(true); $_SESSION['uid']=$id;
    $secret=$remember ? bin2hex(random_bytes(32)) : '';
    $q=db()->prepare('UPDATE users SET remember_hash=?, remember_until=? WHERE id=?');
    $q->execute([$remember ? hash('sha256',$secret) : null, $remember ? date('Y-m-d H:i:s',time()+2592000) : null,$id]);
    cookie($secret,$remember ? time()+2592000 : time()-3600);
}
function headerPage(string $title): void {
    ?><!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title><?=e($title)?></title><link rel="stylesheet" href="/assets/style.css"></head><body><header><nav><a class="brand" href="/">WEB / ДУБНА</a><a href="/conference.php">Конференция</a><a href="/gallery.php">Галерея</a><a href="/auth.php">Аккаунт</a><a href="/messages.php">Минитвитер</a><a href="/quiz.php">Тест</a><a href="http://localhost:8082/">WordPress</a><a href="/template.php">Шаблон</a></nav></header><main><h1><?=e($title)?></h1><?php
}
function footerPage(): void { echo '</main><footer>Практические задания по веб-программированию · Университет Дубна</footer></body></html>'; }
function errorBox(string $error): void { if($error!=='') echo '<p class="error" role="alert">'.e($error).'</p>'; }
