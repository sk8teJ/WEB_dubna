<?php
require 'common.php';
$sections=['Математика','Физика','Информатика'];
$error=''; $fields=['surname','given_name','patronymic','phone','email','section','birthday','report','topic']; $v=[];
foreach($fields as $f) $v[$f]=post($f);
if($_SERVER['REQUEST_METHOD']==='POST'){
 check();
 foreach(['surname','given_name','patronymic'] as $f) if(!preg_match('/^[А-Яа-яЁё]{1,80}$/uD',$v[$f])) $error='Фамилия, имя и отчество должны содержать русские буквы.';
 if(!$error && !preg_match('/^\+7[0-9]{10}$/D',$v['phone'])) $error='Введите +7 и десять цифр.';
 if(!$error && (!filter_var($v['email'],FILTER_VALIDATE_EMAIL)||strlen($v['email'])>254)) $error='Введите корректный email.';
 if(!$error && (!in_array($v['section'],$sections,true)||!in_array($v['report'],['yes','no'],true))) $error='Выберите секцию и наличие доклада.';
 if(!$error && $v['birthday']!==''){ $d=DateTime::createFromFormat('!Y-m-d',$v['birthday']); if(!$d || $d->format('Y-m-d')!==$v['birthday'] || $d>new DateTime('today')) $error='Укажите корректную дату рождения.'; }
 if(!$error && $v['report']==='yes' && ($v['topic']==='' || mb_strlen($v['topic'])>255)) $error='Введите тему доклада (до 255 символов).';
 if(!$error){
  $q=db()->prepare('INSERT INTO participants(surname,given_name,patronymic,phone,email,section,birthday,has_report,topic) VALUES(?,?,?,?,?,?,?,?,?)');
  $q->execute([$v['surname'],$v['given_name'],$v['patronymic'],$v['phone'],$v['email'],$v['section'],$v['birthday']?:null,$v['report']==='yes'?1:0,$v['report']==='yes'?$v['topic']:null]);
  $_SESSION['participant']=$v; redirect('/conference-result.php');
 }
}
headerPage('Регистрация участников конференции'); ?>
<div class="panel"><div class="actions"><a href="/participants.php" class="button">Список участников</a></div><?php errorBox($error); ?>
<form method="post" class="stack"><?php token(); ?><div class="grid">
<?php foreach(['surname'=>'Фамилия','given_name'=>'Имя','patronymic'=>'Отчество'] as $f=>$label): ?><label><?=$label?> <input name="<?=$f?>" pattern="[А-Яа-яЁё]+" maxlength="80" required value="<?=e($v[$f])?>"></label><?php endforeach; ?>
<label>Телефон <input type="tel" name="phone" placeholder="+79991234567" pattern="\+7[0-9]{10}" maxlength="12" required value="<?=e($v['phone'])?>"></label>
<label>Email <input type="email" name="email" required maxlength="254" value="<?=e($v['email'])?>"></label>
<label>Секция <select name="section" required><option value="">Выберите секцию</option><?php foreach($sections as $section): ?><option <?=($v['section']===$section?'selected':'')?>><?=e($section)?></option><?php endforeach; ?></select></label>
<label>Дата рождения <input type="date" name="birthday" max="<?=date('Y-m-d')?>" value="<?=e($v['birthday'])?>"></label></div>
<fieldset><legend>Доклад</legend><div class="choice"><label><input type="radio" name="report" value="yes" required <?=$v['report']==='yes'?'checked':''?>> Есть</label><label><input type="radio" name="report" value="no" required <?=$v['report']==='no'?'checked':''?>> Нет</label></div></fieldset>
<label id="topic-label" hidden>Тема доклада <input name="topic" maxlength="255" value="<?=e($v['topic'])?>"></label>
<div><button>Отправить</button></div></form></div>
<script>
const topic=document.querySelector('[name=topic]');
function toggleTopic(){const yes=document.querySelector('[name=report]:checked')?.value==='yes';document.querySelector('#topic-label').hidden=!yes;topic.required=yes;topic.disabled=!yes;}
document.querySelectorAll('[name=report]').forEach(r=>r.addEventListener('change',toggleTopic));toggleTopic();
</script><?php footerPage(); ?>
