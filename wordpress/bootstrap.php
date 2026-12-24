<?php
// This script runs once the database service has started, before Apache accepts requests.
$host = explode(':', getenv('WORDPRESS_DB_HOST'), 2)[0];
mysqli_report(MYSQLI_REPORT_OFF);
for ($attempt = 0; $attempt < 60; $attempt++) {
    $connection = @mysqli_connect($host, getenv('WORDPRESS_DB_USER'), getenv('WORDPRESS_DB_PASSWORD'), getenv('WORDPRESS_DB_NAME'));
    if ($connection) { mysqli_close($connection); break; }
    sleep(2);
}
if (!$connection) throw new RuntimeException('WordPress database is unavailable');
define('WP_INSTALLING', true);
require '/var/www/html/wp-load.php';
require_once ABSPATH . 'wp-admin/includes/upgrade.php';
if (!is_blog_installed()) {
    $result = wp_install('Дубна / Цифровая мастерская', getenv('WP_ADMIN_USER'), 'student@example.test', false, '', getenv('WP_ADMIN_PASSWORD'));
    if (is_wp_error($result)) throw new RuntimeException($result->get_error_message());
}
update_option('blog_public', 0);
$administrator = get_user_by('login', getenv('WP_ADMIN_USER'));
if ($administrator) wp_set_current_user($administrator->ID);
if (get_stylesheet() !== 'dubna-workshop') switch_theme('dubna-workshop');
$page = get_page_by_path('workshop', OBJECT, 'page');
if (!$page) {
    $page_id = wp_insert_post([
        'post_title' => 'Цифровая мастерская',
        'post_name' => 'workshop',
        'post_type' => 'page',
        'post_status' => 'publish',
        'post_content' => wp_slash(file_get_contents('/opt/dubna/landing.html')),
    ], true);
    if (is_wp_error($page_id)) throw new RuntimeException($page_id->get_error_message());
} else {
    $page_id = $page->ID;
}
update_option('show_on_front', 'page');
update_option('page_on_front', $page_id);
echo "WordPress landing is ready.\n";
