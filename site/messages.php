<?php require 'common.php'; $id=user(); if(!$id) redirect('/auth.php?mode=login'); $error='';
if($_SERVER['REQUEST_METHOD']==='POST'){
 check(); $action=post('action');
 if($action==='logout'){$q=db()->prepare('UPDATE users SET remember_hash=NULL,remember_until=NULL WHERE id=?');$q->execute([$id]);cookie('',time()-3600);session_destroy();redirect('/auth.php?mode=login');}
 if($action==='delete'){$q=db()->prepare('DELETE FROM messages WHERE id=? AND user_id=?');$q->execute([(int)post('message_id'),$id]);redirect('/messages.php');}
 if($action==='send'){ $body=post('body');if($body===''||mb_strlen($body)>500)$error='Введите сообщение до 500 символов.';else{$q=db()->prepare('INSERT INTO messages(user_id,body) VALUES(?,?)');$q->execute([$id,$body]);redirect('/messages.php');}}
}
$rows=db()->query('SELECT messages.*,users.login FROM messages JOIN users ON users.id=messages.user_id ORDER BY messages.id DESC')->fetchAll();headerPage('Минитвитер'); ?>
<div class="panel"><div class="actions"><h2>Новое сообщение</h2><form method="post"><?php token();?><button name="action" value="logout">Выйти</button></form></div><?php errorBox($error);?><form method="post" class="stack"><?php token(); ?><label>Сообщение <textarea name="body" rows="4" required maxlength="500"><?=e(post('body'))?></textarea></label><div><button name="action" value="send">Опубликовать</button></div></form></div>
<div class="panel scroll"><table><thead><tr><th>Автор</th><th>Сообщение</th><th>Дата</th><th>Действие</th></tr></thead><tbody><?php foreach($rows as $r):?><tr><td><?=e($r['login'])?></td><td class="message"><?=e($r['body'])?></td><td><?=e($r['created_at'])?></td><td><?php if((int)$r['user_id']===$id):?><form method="post"><?php token();?><input type="hidden" name="message_id" value="<?=e($r['id'])?>"><button class="danger" name="action" value="delete">Удалить</button></form><?php else: ?>—<?php endif;?></td></tr><?php endforeach;?></tbody></table></div><?php footerPage(); ?>
