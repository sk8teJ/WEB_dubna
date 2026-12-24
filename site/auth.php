<?php require 'common.php'; if(user()) redirect('/messages.php');
$mode=($_GET['mode']??'register')==='login'?'login':'register'; $error=''; $name=post('login');
if($_SERVER['REQUEST_METHOD']==='POST'){
 check(); $password=post('password');
 if(!preg_match('/^[A-Za-z0-9_-]{1,80}$/D',$name)||strlen($password)<6) $error='Логин: латиница, цифры, дефис или подчёркивание. Пароль от 6 символов.';
 else{
  $q=db()->prepare('SELECT id,password_hash FROM users WHERE login=?');$q->execute([$name]);$row=$q->fetch();
  if($mode==='register'){
   if($row){$_SESSION['existing_login']=$name;redirect('/auth.php?mode=login');}
   try{$q=db()->prepare('INSERT INTO users(login,password_hash) VALUES(?,?)');$q->execute([$name,password_hash($password,PASSWORD_DEFAULT)]);login((int)db()->lastInsertId(),post('remember')==='yes');redirect('/messages.php');}
   catch(PDOException $ex){if($ex->getCode()!=='23000')throw $ex;$_SESSION['existing_login']=$name;redirect('/auth.php?mode=login');}
  } elseif(!$row||!password_verify($password,$row['password_hash'])) $error='Неверный логин или пароль.';
  else {login((int)$row['id'],post('remember')==='yes');redirect('/messages.php');}
 }
}
headerPage($mode==='register'?'Регистрация на сайт':'Вход на сайт');
if(isset($_SESSION['existing_login'])){$name=$_SESSION['existing_login'];unset($_SESSION['existing_login']);$error='Этот логин уже зарегистрирован. Войдите в аккаунт.';}
?>
<div class="panel center"><?php errorBox($error); ?><form method="post" class="stack"><?php token(); ?>
<label>Логин <input required name="login" pattern="[A-Za-z0-9_\-]+" maxlength="80" autocomplete="username" value="<?=e($name)?>"></label>
<label>Пароль <input type="password" name="password" required minlength="6" autocomplete="<?=$mode==='register'?'new-password':'current-password'?>"></label>
<fieldset><legend><?=$mode==='register'?'Сохранить данные':'Автоматически авторизоваться'?></legend><div class="choice"><label><input type="radio" name="remember" value="yes" required> Да</label><label><input type="radio" name="remember" value="no" checked required> Нет</label></div></fieldset>
<button><?=$mode==='register'?'Зарегистрироваться':'Войти'?></button></form><p><a href="/auth.php?mode=<?=$mode==='register'?'login':'register'?>"><?=$mode==='register'?'Уже зарегистрированы? Войти':'Создать аккаунт'?></a></p></div><?php footerPage(); ?>
