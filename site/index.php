<?php require 'common.php'; headerPage('Веб-программирование'); ?>
<section class="hero"><div class="hero-content"><p class="hero-label">УНИВЕРСИТЕТ ДУБНА · ПРАКТИЧЕСКИЕ РАБОТЫ</p><h2>Исследуй.<br>Создавай.<br><em>Открывай новое.</em></h2><p>Казак Никита Александрович</p><a class="button" href="#tasks">Смотреть задания ↓</a></div><div class="hero-aside"><span>07</span><p>Практических работ</p></div></section>
<section id="tasks" class="task-section"><h2>Задания</h2><div class="cards">
<?php foreach ([
['01','Регистрация участников','conference.php','Форма конференции и список участников','conference'],
['02','Фотогалерея','gallery.php','Интерактивная коллекция фотографий','gallery'],
['03','Регистрация на сайт','auth.php','Создание аккаунта и авторизация','auth'],
['04','Минитвитер','messages.php','Лента сообщений','messages'],
['05','Тест','quiz.php','Шесть вопросов по веб-программированию','quiz'],
['06','Лендинг на WordPress','http://localhost:8082/','Цифровая мастерская','wordpress'],
['07','Верстка по шаблону','template.php','Сайт компании','template']
] as [$n,$title,$url,$desc,$kind]): ?><a class="card task-card <?=$kind?>" href="<?=e($url)?>"><small>Задание <?=$n?></small><div><h2><?=e($title)?></h2><p><?=e($desc)?></p></div><span class="card-arrow" aria-label="Открыть">↗</span></a><?php endforeach; ?>
</div></section><?php footerPage(); ?>
