<!doctype html>
<html <?php language_attributes(); ?>>
<head><meta charset="<?php bloginfo('charset'); ?>"><meta name="viewport" content="width=device-width, initial-scale=1"><?php wp_head(); ?></head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<header class="site-header"><a class="brand" href="<?php echo esc_url(home_url('/')); ?>"><span class="brand-mark">W</span> ДУБНА / МАСТЕРСКАЯ</a><nav aria-label="Разделы лендинга"><a href="#about">О мастерской</a><a href="#program">Программа</a><a href="#join">Участие</a></nav><a class="back" href="http://localhost:8080/#/home">Все задания ↗</a></header>
<main><?php while (have_posts()) : the_post(); the_content(); endwhile; ?></main>
<footer class="site-footer"><div><b>Дубна / мастерская</b><p>Учебная работа №06 · Казак Никита Александрович</p></div><a href="http://localhost:8080/#/home">← WEB / ДУБНА</a></footer>
<?php wp_footer(); ?>
</body></html>
