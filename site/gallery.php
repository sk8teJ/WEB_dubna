<?php require 'common.php'; headerPage('Фотогалерея'); ?>
<link rel="stylesheet" href="/assets/gallery.css">
<section class="gallery-scene" aria-label="Интерактивная фотогалерея">
<div class="gallery-copy"><p>КОЛЛЕКЦИЯ ФОТОГРАФИЙ</p><h2>За пределами<br><em>кадра.</em></h2><span>Шесть взглядов на мир</span></div>
<div class="orbit" id="orbit">
<?php foreach(['Горы','Лес','Море','Озеро','Пустыня','Водопад'] as $i=>$name):?>
<button class="floating-photo" data-index="<?=$i?>" aria-label="Открыть фотографию <?=e($name)?>"><img src="/assets/photo-<?=$i?>.jpg" alt="<?=e($name)?>"><span><?=e($name)?></span></button><?php endforeach;?>
</div>
<div class="gallery-controls"><button id="backward" aria-label="Предыдущая фотография">←</button><button id="pause" aria-pressed="false">Пауза</button><button id="forward" aria-label="Следующая фотография">→</button></div>
<a class="explore" href="#collection">Прокрутите для просмотра ↓</a>
</section>
<section id="collection" class="collection"><h2>Вся коллекция</h2><div class="ribbon">
<?php foreach(['Горы','Лес','Море','Озеро','Пустыня','Водопад'] as $i=>$name): ?><button class="ribbon-photo" data-index="<?=$i?>"><img src="/assets/photo-<?=$i?>.jpg" alt="<?=e($name)?>"><span>0<?=$i+1?> / <?=e($name)?></span></button><?php endforeach;?>
</div></section>
<dialog class="lightbox"><img alt=""><div class="actions"><button id="prev" aria-label="Предыдущая фотография">←</button><span id="caption"></span><button id="next" aria-label="Следующая фотография">→</button><button id="close">Закрыть</button></div></dialog>
<script src="/assets/gallery.js" defer></script><?php footerPage();?>
