<?php
add_action('wp_enqueue_scripts', function () {
    wp_enqueue_style('dubna-workshop', get_stylesheet_uri(), [], '1.0.0');
});
add_theme_support('title-tag');
add_theme_support('responsive-embeds');
add_theme_support('wp-block-styles');
