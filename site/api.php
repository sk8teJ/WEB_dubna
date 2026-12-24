<?php
require 'common.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function reply(array $data, int $status=200): never { http_response_code($status); echo json_encode($data,JSON_UNESCAPED_UNICODE); exit; }
function fail(string $message, int $status=422, ?string $field=null): never { reply($field===null?['error'=>$message]:['error'=>$message,'field'=>$field],$status); }
$action=$_GET['action']??'';
if($_SERVER['REQUEST_METHOD']==='GET'){
 if($action==='session'){ $id=user(); $name=null; if($id){$q=db()->prepare('SELECT login FROM users WHERE id=?');$q->execute([$id]);$name=$q->fetchColumn();} reply(['csrf'=>csrf(),'user'=>$name?['id'=>$id,'login'=>$name]:null]);}
 if($action==='participants') reply(['rows'=>db()->query('SELECT * FROM participants ORDER BY id DESC')->fetchAll()]);
 if($action==='messages'){ if(!user())fail('Войдите в аккаунт.',401); reply(['rows'=>db()->query('SELECT messages.*,users.login FROM messages JOIN users ON users.id=messages.user_id ORDER BY messages.id DESC')->fetchAll()]);}
 fail('Неизвестный запрос.',404);
}
if($_SERVER['REQUEST_METHOD']!=='POST')fail('Метод не поддерживается.',405);
$data=json_decode(file_get_contents('php://input'),true);
if(!is_array($data)||!is_string($data['csrf']??null)||!hash_equals(csrf(),$data['csrf']))fail('Недействительный запрос.',403);
function field(string $name): string { global $data; return is_string($data[$name]??null)?trim($data[$name]):''; }
if($action==='conference'){
 $v=[];foreach(['surname','given_name','patronymic','phone','email','section','birthday','report','topic'] as $key)$v[$key]=field($key);
 foreach(['surname','given_name','patronymic'] as $key)if(!preg_match('/^[А-Яа-яЁё]{1,80}$/uD',$v[$key]))fail('ФИО должно содержать только русские буквы.',422,$key);
 if(!preg_match('/^\+7[0-9]{10}$/D',$v['phone']))fail('Укажите телефон в формате +79991234567.',422,'phone');
 if(!filter_var($v['email'],FILTER_VALIDATE_EMAIL)||strlen($v['email'])>254)fail('Введите правильный email.',422,'email');
 if(!in_array($v['section'],['Математика','Физика','Информатика'],true))fail('Выберите секцию.',422,'section');
 if(!in_array($v['report'],['yes','no'],true))fail('Укажите наличие доклада.',422,'report');
 if($v['birthday']!==''){$d=DateTime::createFromFormat('!Y-m-d',$v['birthday']);if(!$d||$d->format('Y-m-d')!==$v['birthday']||$d>new DateTime('today'))fail('Введите корректную дату рождения.',422,'birthday');}
 if($v['report']==='yes'&&($v['topic']===''||mb_strlen($v['topic'])>255))fail('Укажите тему доклада.',422,'topic');
 if($v['report']==='no')$v['topic']='';
 $q=db()->prepare('INSERT INTO participants(surname,given_name,patronymic,phone,email,section,birthday,has_report,topic) VALUES(?,?,?,?,?,?,?,?,?)');
 $q->execute([$v['surname'],$v['given_name'],$v['patronymic'],$v['phone'],$v['email'],$v['section'],$v['birthday']?:null,$v['report']==='yes'?1:0,$v['topic']?:null]);reply(['participant'=>$v],201);
}
if(in_array($action,['register','login'],true)){
 if(!in_array(field('remember'),['yes','no'],true))fail('Выберите сохранение данных.',422);
 $name=field('login');$password=is_string($data['password']??null)?$data['password']:'';
 if(!preg_match('/^[A-Za-z0-9_-]{1,80}$/D',$name)||mb_strlen($password)<6||strlen($password)>72)fail('Логин: латиница, цифры, дефис или подчеркивание. Пароль от 6 символов.');
 $q=db()->prepare('SELECT id,password_hash FROM users WHERE login=?');$q->execute([$name]);$row=$q->fetch();
 if($action==='register'){
  if($row)reply(['error'=>'Такой логин уже зарегистрирован. Войдите в аккаунт.','existing'=>true],409);
  try{$q=db()->prepare('INSERT INTO users(login,password_hash) VALUES(?,?)');$q->execute([$name,password_hash($password,PASSWORD_DEFAULT)]);$id=(int)db()->lastInsertId();}
  catch(PDOException $ex){if($ex->getCode()!=='23000')throw $ex;reply(['error'=>'Такой логин уже зарегистрирован. Войдите в аккаунт.','existing'=>true],409);}
 }else{if(!$row||!password_verify($password,$row['password_hash']))fail('Неверный логин или пароль.');$id=(int)$row['id'];}
 login($id,field('remember')==='yes');reply(['user'=>['id'=>$id,'login'=>$name],'csrf'=>csrf()]);
}
$id=user();if(!$id)fail('Войдите в аккаунт.',401);
if($action==='logout'){$q=db()->prepare('UPDATE users SET remember_hash=NULL,remember_until=NULL WHERE id=?');$q->execute([$id]);cookie('',time()-3600);$_SESSION=[];session_regenerate_id(true);reply(['csrf'=>csrf(),'user'=>null]);}
if($action==='send'){$body=field('body');if($body===''||mb_strlen($body)>500)fail('Введите сообщение до 500 символов.');$q=db()->prepare('INSERT INTO messages(user_id,body) VALUES(?,?)');$q->execute([$id,$body]);reply(['ok'=>true],201);}
if($action==='delete'){$q=db()->prepare('DELETE FROM messages WHERE id=? AND user_id=?');$q->execute([(int)($data['id']??0),$id]);if(!$q->rowCount())fail('Сообщение не найдено или принадлежит другому пользователю.',403);reply(['ok'=>true]);}
fail('Неизвестный запрос.',404);
