import React, { useEffect, useId, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  BookOpen,
  Camera,
  ClipboardCheck,
  Users,
  MessageCircle,
  Layout,
  LogOut,
  RefreshCw,
  Check,
  Menu,
  X,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Gallery from "./Gallery.jsx";
import Home from "./Home.jsx";
import "@fontsource-variable/inter";
import "./style.css";
gsap.registerPlugin(ScrollTrigger);
const tasks = [
  [
    "01",
    "Конференция",
    "conference",
    "Регистрация участников и база данных",
    Users,
  ],
  ["02", "Фотогалерея", "gallery", "Коллекция в движении", Camera],
  ["03", "Аккаунт", "auth", "Регистрация и вход", BookOpen],
  ["04", "Минитвитер", "messages", "Общение и публикации", MessageCircle],
  ["05", "Тест", "quiz", "Проверьте знания веб-разработки", ClipboardCheck],
  [
    "06",
    "Лендинг WordPress",
    "wordpress",
    "Цифровая мастерская — лендинг на WordPress",
    Layout,
  ],
  [
    "07",
    "Вёрстка по шаблону",
    "template",
    "Сайт компании по заданному макету",
    Layout,
  ],
];
const sections = ["Математика", "Физика", "Информатика"];
const labels = {
  surname: "Фамилия",
  given_name: "Имя",
  patronymic: "Отчество",
  phone: "Телефон",
  email: "Электронная почта",
  section: "Секция",
  birthday: "Дата рождения",
  report: "Доклад",
  topic: "Тема доклада",
};
const link = (page) =>
  page === "wordpress"
    ? "http://localhost:8082/"
    : page === "template"
      ? "/template.php"
      : "#/" + page;
function navigate(page) {
  location.hash = "/" + page;
}
async function api(action, payload) {
  const res = await fetch(
    "/api.php?action=" + action,
    payload
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      : { cache: "no-store" },
  );
  const data = await res.json();
  if (!res.ok)
    throw Object.assign(new Error(data.error || "Ошибка запроса"), data);
  return data;
}
function Button({ children, ...props }) {
  return (
    <button className="button" {...props}>
      {children}
    </button>
  );
}
function Page({ eyebrow, title, description, children }) {
  return (
    <section className="page">
      <div className="page-heading">
        <a className="back-link" href="#/home">
          ← Все задания
        </a>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {children}
    </section>
  );
}
function ErrorText({ error }) {
  return error ? (
    <p role="alert" className="error">
      {error}
    </p>
  ) : null;
}
function Field({ label, children, error }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {React.cloneElement(children, {
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error ? `${id}-error` : undefined,
      })}
      {error && (
        <span id={`${id}-error`} className="field-error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
function Choice({ name, options, value, onChange, required = true }) {
  return (
    <div className="choices">
      {options.map(([v, l]) => (
        <label key={v}>
          <input
            type="radio"
            name={name}
            value={v}
            checked={value === v}
            onChange={() => onChange(v)}
            required={required}
          />
          {l}
        </label>
      ))}
    </div>
  );
}
function FormDataObject(event) {
  return Object.fromEntries(new FormData(event.currentTarget));
}
function Conference({ session, onResult }) {
  const [report, setReport] = useState(""),
    [preview, setPreview] = useState({}),
    [error, setError] = useState(""),
    [fieldErrors, setFieldErrors] = useState({}),
    [busy, setBusy] = useState(false);
  function change(e) {
    const { name, value } = e.target;
    setPreview((p) => ({ ...p, [name]: value }));
    setFieldErrors((p) => ({ ...p, [name]: "" }));
  }
  function invalid(e) {
    const { name, validity } = e.target;
    const message = validity.valueMissing
      ? "Заполните это поле."
      : name === "phone"
        ? "Введите телефон в формате +79991234567."
        : name === "email"
          ? "Введите корректную электронную почту."
          : ["surname", "given_name", "patronymic"].includes(name)
            ? "Используйте только русские буквы."
            : "Проверьте указанное значение.";
    setFieldErrors((p) => ({ ...p, [name]: message }));
  }
  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const values = FormDataObject(e);
      for (const key of Object.keys(values))
        if (typeof values[key] === "string") values[key] = values[key].trim();
      if (report === "no") delete values.topic;
      const data = await api("conference", { ...values, csrf: session.csrf });
      onResult(data.participant);
      navigate("result");
    } catch (err) {
      if (err.field)
        setFieldErrors((p) => ({ ...p, [err.field]: err.message }));
      else setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Page
      eyebrow="Задание 01"
      title="Регистрация на конференцию"
      description="Заполните данные участника и выберите научную секцию."
    >
      <div className="split">
        <form
          className="panel stack"
          onChange={change}
          onInvalidCapture={invalid}
          onSubmit={submit}
        >
          <h2>Данные участника</h2>
          <ErrorText error={error} />
          <div className="grid md:grid-cols-2 gap-4">
            {["surname", "given_name", "patronymic"].map((k) => (
              <Field label={labels[k]} key={k} error={fieldErrors[k]}>
                <input
                  name={k}
                  required
                  pattern="\s*[А-Яа-яЁё]+\s*"
                  maxLength={80}
                />
              </Field>
            ))}
            <Field label="Контактный телефон" error={fieldErrors.phone}>
              <input
                name="phone"
                type="tel"
                placeholder="+79991234567"
                pattern="\+7[0-9]{10}"
                maxLength={12}
                required
              />
            </Field>
            <Field label="Электронная почта" error={fieldErrors.email}>
              <input name="email" type="email" required maxLength={254} />
            </Field>
            <Field
              label="Дата рождения (необязательно)"
              error={fieldErrors.birthday}
            >
              <input
                name="birthday"
                type="date"
                max={new Date().toISOString().slice(0, 10)}
              />
            </Field>
          </div>
          <Field label="Секция" error={fieldErrors.section}>
            <select name="section" required defaultValue="">
              <option value="" disabled>
                Выберите секцию
              </option>
              {sections.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
          <fieldset>
            <legend>Планируете доклад?</legend>
            <Choice
              name="report"
              value={report}
              onChange={setReport}
              options={[
                ["yes", "Да"],
                ["no", "Нет"],
              ]}
            />
            {fieldErrors.report && (
              <span className="field-error" role="alert">
                {fieldErrors.report}
              </span>
            )}
          </fieldset>
          {report === "yes" && (
            <div className="topic-reveal">
              <Field label="Тема доклада" error={fieldErrors.topic}>
                <input name="topic" required maxLength={255} />
              </Field>
            </div>
          )}
          <Button disabled={busy || !session.csrf}>
            {busy ? "Сохранение…" : "Отправить"} <ArrowRight size={17} />
          </Button>
        </form>
        <aside className="blue-panel" data-section={preview.section}>
          <Users size={40} strokeWidth={1.4} />
          <h2>
            {[preview.surname, preview.given_name, preview.patronymic]
              .filter(Boolean)
              .join(" ") || "Участник конференции"}
          </h2>
          <p>{preview.section || "Математика · Физика · Информатика"}</p>
          <a className="button light" href="#/participants">
            Список участников <ArrowRight size={17} />
          </a>
        </aside>
      </div>
    </Page>
  );
}
function Result({ data }) {
  return (
    <Page
      eyebrow="Конференция"
      title={data ? "Регистрация завершена" : "Результат регистрации"}
    >
      <div className="panel">
        {data && (
          <div className="success">
            <Check /> Ваши ответы сохранены в базе данных.
          </div>
        )}
        {data ? (
          <dl className="answers">
            {Object.entries(labels).map(([k, label]) => (
              <React.Fragment key={k}>
                <dt>{label}</dt>
                <dd>
                  {k === "report"
                    ? data[k] === "yes"
                      ? "Да"
                      : "Нет"
                    : data[k] || "—"}
                </dd>
              </React.Fragment>
            ))}
          </dl>
        ) : (
          <p>
            Данные последней регистрации отсутствуют. Заполните форму или
            откройте список участников.
          </p>
        )}
        <div className="actions">
          <a className="button" href="#/participants">
            Все участники
          </a>
          <a href="#/conference">Новая регистрация</a>
        </div>
      </div>
    </Page>
  );
}
function Participants() {
  const [rows, setRows] = useState([]),
    [status, setStatus] = useState("Загрузка…");
  const load = async () => {
    try {
      const data = await api("participants");
      setRows(data.rows);
      setStatus("Обновлено в " + new Date().toLocaleTimeString());
    } catch (e) {
      setStatus(e.message);
    }
  };
  useEffect(() => {
    load();
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, []);
  return (
    <Page eyebrow="Конференция" title="Участники">
      <div className="panel">
        <div className="actions table-toolbar">
          <h2>{rows.length} участников</h2>
          <span role="status">{status}</span>
          <Button onClick={load}>
            <RefreshCw size={17} /> Обновить
          </Button>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                {[
                  "ФИО",
                  "Телефон",
                  "Email",
                  "Секция",
                  "Дата рождения",
                  "Доклад",
                  "Тема",
                ].map((x) => (
                  <th key={x}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td>
                    {p.surname} {p.given_name} {p.patronymic}
                  </td>
                  <td>{p.phone}</td>
                  <td>{p.email}</td>
                  <td>{p.section}</td>
                  <td>{p.birthday || "—"}</td>
                  <td>{Number(p.has_report) ? "Да" : "Нет"}</td>
                  <td>{p.topic || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && status.startsWith("Обновлено") && (
            <p className="empty">Список пока пуст.</p>
          )}
        </div>
        <a href="#/conference">← Регистрация</a>
      </div>
    </Page>
  );
}
function Auth({ session, setSession }) {
  const [mode, setMode] = useState("register"),
    [name, setName] = useState(""),
    [remember, setRemember] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = await api(mode, {
        ...FormDataObject(e),
        csrf: session.csrf,
      });
      setSession(data);
      navigate("messages");
    } catch (err) {
      if (err.existing) {
        setMode("login");
        e.target.elements.password.value = "";
      }
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Page
      eyebrow="Задание 03"
      title={mode === "register" ? "Создайте аккаунт" : "Добро пожаловать"}
    >
      <div className="auth-card panel">
        <div className={"tabs " + (mode === "login" ? "login-mode" : "")}>
          <button
            className={mode === "register" ? "active" : ""}
            onClick={() => {
              setMode("register");
              setError("");
            }}
          >
            Регистрация
          </button>
          <button
            className={mode === "login" ? "active" : ""}
            onClick={() => {
              setMode("login");
              setError("");
            }}
          >
            Вход
          </button>
        </div>
        {session.user ? (
          <div className="stack">
            <p>Вы вошли как {session.user.login}.</p>
            <a className="button" href="#/messages">
              К сообщениям
            </a>
          </div>
        ) : (
          <form className="stack" onSubmit={submit}>
            <ErrorText error={error} />
            <Field label="Логин">
              <input
                name="login"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                pattern="[A-Za-z0-9_\-]+"
                maxLength={80}
                autoComplete="username"
              />
            </Field>
            <Field label="Пароль">
              <input
                name="password"
                type="password"
                required
                minLength={6}
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
              />
            </Field>
            <fieldset>
              <legend>
                {mode === "register"
                  ? "Сохранить данные"
                  : "Автоматически авторизоваться"}
              </legend>
              <Choice
                name="remember"
                value={remember}
                onChange={setRemember}
                options={[
                  ["yes", "Да"],
                  ["no", "Нет"],
                ]}
              />
            </fieldset>
            <Button disabled={busy || !session.csrf}>
              {mode === "register" ? "Зарегистрироваться" : "Войти"}{" "}
              <ArrowRight size={17} />
            </Button>
          </form>
        )}
      </div>
    </Page>
  );
}
function Messages({ session, setSession }) {
  const [rows, setRows] = useState([]),
    [body, setBody] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const load = async () => {
    try {
      setRows((await api("messages")).rows);
    } catch (e) {
      setError(e.message);
    }
  };
  useEffect(() => {
    if (session.user) load();
  }, [session.user?.id]);
  async function act(action, extra = {}) {
    setBusy(true);
    setError("");
    try {
      const data = await api(action, { csrf: session.csrf, ...extra });
      if (action === "logout") {
        setSession(data);
        navigate("auth");
      } else {
        if (action === "send") setBody("");
        await load();
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  if (!session.csrf)
    return (
      <Page eyebrow="Задание 04" title="Минитвитер">
        <div className="panel">
          <p role="status">{session.error || "Проверяем сессию…"}</p>
        </div>
      </Page>
    );
  if (!session.user)
    return (
      <Page eyebrow="Задание 04" title="Минитвитер">
        <div className="panel">
          <p>Для просмотра сообщений необходимо войти.</p>
          <a className="button" href="#/auth">
            Войти в аккаунт
          </a>
        </div>
      </Page>
    );
  return (
    <Page eyebrow="Задание 04" title="Минитвитер">
      <div className="messages-layout">
        <div className="panel stack">
          <div className="actions table-toolbar">
            <h2>Привет, {session.user.login}!</h2>
            <Button disabled={busy} onClick={() => act("logout")}>
              <LogOut size={18} /> Выйти
            </Button>
          </div>
          <ErrorText error={error} />
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              act("send", { body });
            }}
          >
            <Field label="Новое сообщение">
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={4}
                maxLength={500}
                required
              />
            </Field>
            <div className="actions">
              <span>{body.length}/500</span>
              <Button disabled={busy}>
                Опубликовать <ArrowRight size={17} />
              </Button>
            </div>
          </form>
        </div>
        <div className="panel table-scroll">
          <table>
            <thead>
              <tr>
                <th>Автор</th>
                <th>Сообщение</th>
                <th>Дата</th>
                <th>Действие</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>
                    <span className="avatar">{r.login[0].toUpperCase()}</span>
                    {r.login}
                  </td>
                  <td className="message">{r.body}</td>
                  <td>{r.created_at}</td>
                  <td>
                    {Number(r.user_id) === session.user.id ? (
                      <button
                        className="delete"
                        disabled={busy}
                        onClick={() => {
                          if (confirm("Удалить сообщение?"))
                            act("delete", { id: r.id });
                        }}
                      >
                        Удалить
                      </button>
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Page>
  );
}
function Quiz() {
  const [result, setResult] = useState(null);
  function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setResult([
      [
        "HTML",
        f.get("q1") === "a",
        f.get("q1") === "a"
          ? "HyperText Markup Language"
          : f.get("q1") === "b"
            ? "High Transfer Machine Language"
            : "Нет ответа",
        "HyperText Markup Language",
      ],
      [
        "Технологии браузера",
        f.getAll("q2").sort().join(",") === "css,html,js",
        f.getAll("q2").join(", ") || "Нет ответа",
        "HTML, CSS, JavaScript",
      ],
      ["HTTP-метод", f.get("q3") === "POST", f.get("q3"), "POST"],
      [
        "CSS",
        f.get("q4").trim().toLowerCase() === "color",
        f.get("q4"),
        "color",
      ],
      [
        "SQL",
        /^select\s+\*\s+from\s+users\s*;?$/i.test(f.get("q5").trim()),
        f.get("q5"),
        "SELECT * FROM users;",
      ],
      ["HTTP-код", Number(f.get("q6")) === 200, f.get("q6"), "200"],
    ]);
  }
  return (
    <Page
      eyebrow="Задание 05"
      title="Проверка знаний"
      description="Шесть вопросов по основам веб-программирования."
    >
      <form
        className="stack"
        noValidate
        onSubmit={submit}
        onReset={() => setResult(null)}
      >
        <div className="grid md:grid-cols-2 gap-4 quiz-grid">
          <fieldset className="panel">
            <legend>01 / HTML</legend>
            <p>Как расшифровывается HTML?</p>
            {[
              ["a", "HyperText Markup Language"],
              ["b", "High Transfer Machine Language"],
            ].map(([v, l]) => (
              <label className="option" key={v}>
                <input type="radio" name="q1" value={v} required />
                {l}
              </label>
            ))}
          </fieldset>
          <fieldset className="panel">
            <legend>02 / Браузер</legend>
            <p>Какие технологии работают в браузере?</p>
            {["html", "css", "js", "mysql"].map((v, i) => (
              <label className="option" key={v}>
                <input type="checkbox" name="q2" value={v} />
                {["HTML", "CSS", "JavaScript", "MySQL"][i]}
              </label>
            ))}
          </fieldset>
          <fieldset className="panel">
            <legend>03 / HTTP</legend>
            <Field label="Метод отправки данных формы">
              <select name="q3" required defaultValue="">
                <option value="">Выберите</option>
                {["GET", "POST", "HEAD"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </Field>
          </fieldset>
          <fieldset className="panel">
            <legend>04 / CSS</legend>
            <Field label="Свойство цвета текста">
              <input name="q4" required />
            </Field>
          </fieldset>
          <fieldset className="panel">
            <legend>05 / SQL</legend>
            <Field label="Как выбрать все строки таблицы users?">
              <textarea name="q5" required rows={3} />
            </Field>
          </fieldset>
          <fieldset className="panel">
            <legend>06 / HTTP</legend>
            <Field label="Код успешного ответа">
              <input name="q6" type="number" min={100} max={599} required />
            </Field>
          </fieldset>
        </div>
        <div className="actions">
          <Button>Проверить тест</Button>
          <button className="secondary" type="reset">
            Сбросить
          </button>
        </div>
      </form>
      {result && (
        <div className="panel quiz-result" role="status">
          <h2 key={result.filter((x) => x[1]).length}>
            <span className="score-number">
              {result.filter((x) => x[1]).length}
            </span>{" "}
            из 6 — правильных ответов
          </h2>
          <div className="progress">
            <i
              style={{
                width: (result.filter((x) => x[1]).length / 6) * 100 + "%",
              }}
            />
          </div>
          {result.every((x) => x[1]) ? (
            <p>Все ответы верны!</p>
          ) : (
            <ul>
              {result
                .filter((x) => !x[1])
                .map(([label, ok, actual, expected]) => (
                  <li key={label}>
                    <strong>{label}</strong> — ваш ответ:{" "}
                    {actual || "Нет ответа"}. Правильный: {expected}.
                  </li>
                ))}
            </ul>
          )}
          <button
            className="secondary"
            onClick={() => {
              document.querySelector(".quiz-grid").closest("form").reset();
              setResult(null);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            Пройти ещё раз
          </button>
        </div>
      )}
    </Page>
  );
}
function App() {
  const previousPage = useRef(location.hash.slice(2) || "home"),
    homeScroll = useRef(0);
  const [page, setPage] = useState(location.hash.slice(2) || "home"),
    [session, setSession] = useState({ csrf: "", user: null }),
    [result, setResult] = useState(null),
    [menu, setMenu] = useState(false);
  useEffect(() => {
    api("session")
      .then(setSession)
      .catch(() =>
        setSession({
          csrf: "",
          user: null,
          error: "Сервис временно недоступен. Обновите страницу.",
        }),
      );
    const handler = () => {
      const next = location.hash.slice(2) || "home";
      if (previousPage.current === "home") homeScroll.current = window.scrollY;
      previousPage.current = next;
      setPage(next);
      setMenu(false);
      requestAnimationFrame(() =>
        window.scrollTo(0, next === "home" ? homeScroll.current : 0),
      );
    };
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);
  let content;
  switch (page) {
    case "conference":
      content = <Conference session={session} onResult={setResult} />;
      break;
    case "result":
      content = <Result data={result} />;
      break;
    case "participants":
      content = <Participants />;
      break;
    case "auth":
      content = <Auth session={session} setSession={setSession} />;
      break;
    case "messages":
      content = <Messages session={session} setSession={setSession} />;
      break;
    case "quiz":
      content = <Quiz />;
      break;
    case "gallery":
      content = <Gallery />;
      break;
    default:
      content = <Home tasks={tasks} link={link} />;
  }
  return (
    <>
      <header className={page === "home" ? "home-header" : ""}>
        <div className="nav wrap">
          <a
            className="brand"
            href="#/home"
            onClick={(e) => {
              homeScroll.current = 0;
              if (page === "home") {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
          >
            <span className="mark">W</span> WEB / ДУБНА
          </a>
          <button
            className="mobile-menu"
            aria-label="Меню"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
          <nav className={menu ? "open" : ""}>
            {tasks.map(([n, t, p]) => (
              <a className={page === p ? "current" : ""} href={link(p)} key={p}>
                {p === "template"
                  ? "Шаблон"
                  : p === "wordpress"
                    ? "WordPress"
                    : t}
              </a>
            ))}
          </nav>
          <div className="header-account">
            {session.user ? (
              <button
                onClick={async () => {
                  try {
                    setSession(await api("logout", { csrf: session.csrf }));
                    navigate("auth");
                  } catch {}
                }}
              >
                {session.user.login} · Выйти
              </button>
            ) : (
              <a href="#/auth">Войти ↗</a>
            )}
          </div>
        </div>
      </header>
      <main key={page}>{content}</main>
      <footer>
        <div className="wrap">
          <span>WEB / ДУБНА</span>
          <span>Казак Никита Александрович · Веб-программирование</span>
        </div>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
