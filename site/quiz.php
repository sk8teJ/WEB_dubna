<?php require 'common.php'; headerPage('Тест по основам веб-программирования'); ?>
<p class="intro">Ответьте на шесть вопросов. Каждый правильный ответ — один балл.</p>
<form id="quiz" class="stack"><div class="quiz">
<fieldset><legend>1. Что расшифровывается как HTML?</legend><div class="stack"><label class="choice"><input type="radio" name="q1" value="a" required> HyperText Markup Language</label><label class="choice"><input type="radio" name="q1" value="b"> High Transfer Machine Language</label></div></fieldset>
<fieldset><legend>2. Какие технологии работают в браузере?</legend><div class="stack"><label class="choice"><input type="checkbox" name="q2" value="html"> HTML</label><label class="choice"><input type="checkbox" name="q2" value="css"> CSS</label><label class="choice"><input type="checkbox" name="q2" value="js"> JavaScript</label><label class="choice"><input type="checkbox" name="q2" value="mysql"> MySQL</label></div></fieldset>
<fieldset><legend>3. Какой HTTP-метод обычно отправляет данные формы?</legend><label>Метод<select name="q3" required><option value="">Выберите</option><option>GET</option><option>POST</option><option>HEAD</option></select></label></fieldset>
<fieldset><legend>4. Как называется CSS-свойство для цвета текста?</legend><label>Свойство<input name="q4" required placeholder="Название свойства"></label></fieldset>
<fieldset><legend>5. Как выбрать все строки таблицы users?</legend><label>Введите SQL-запрос<textarea name="q5" required rows="3"></textarea></label></fieldset>
<fieldset><legend>6. Какой код HTTP означает успех?</legend><label>Код<input type="number" name="q6" required min="100" max="599"></label></fieldset>
</div><div class="actions"><button type="submit">Проверить тест</button><button type="reset">Сбросить</button></div></form><section id="result" class="panel" hidden tabindex="-1" aria-live="polite"></section>
<script>
const form=document.querySelector('#quiz'),result=document.querySelector('#result');
form.addEventListener('submit',event=>{event.preventDefault();const f=new FormData(form);const answers=[
['Расшифровка HTML',f.get('q1')==='a',f.get('q1')==='a'?'HyperText Markup Language':'High Transfer Machine Language','HyperText Markup Language'],
['Технологии браузера',f.getAll('q2').sort().join(',')==='css,html,js',f.getAll('q2').join(', ')||'Нет ответа','HTML, CSS, JavaScript'],
['HTTP-метод',f.get('q3')==='POST',f.get('q3'),'POST'],
['Цвет текста',f.get('q4').trim().toLowerCase()==='color',f.get('q4'),'color'],
['SQL-запрос',/^select\s+\*\s+from\s+users\s*;?$/i.test(f.get('q5').trim()),f.get('q5'),'SELECT * FROM users;'],
['HTTP-код',Number(f.get('q6'))===200,f.get('q6'),'200']
];result.replaceChildren();let h=document.createElement('h2');h.textContent='Результат: '+answers.filter(a=>a[1]).length+' из 6';result.append(h);const wrong=answers.filter(a=>!a[1]);if(!wrong.length){const p=document.createElement('p');p.className='success';p.textContent='Все ответы верны!';result.append(p);}else{let list=document.createElement('ol');for(const [title,ok,actual,expected] of wrong){let li=document.createElement('li');li.textContent=title+' — ваш ответ: '+actual+'. Правильный ответ: '+expected;list.append(li);}result.append(list);}result.hidden=false;result.focus();});
form.addEventListener('reset',()=>{result.hidden=true;});
</script><?php footerPage(); ?>
