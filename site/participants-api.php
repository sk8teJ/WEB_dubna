<?php require 'common.php';
$rows=db()->query('SELECT surname,given_name,patronymic,phone,email,section,birthday,has_report,topic FROM participants ORDER BY id DESC')->fetchAll();
header('Content-Type: application/json; charset=utf-8'); echo json_encode($rows, JSON_UNESCAPED_UNICODE);
