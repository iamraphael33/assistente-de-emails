import React, { useState as state } from "react";
import { createRoot } from "react-dom/client";
import {
  Radar,
  Inbox,
  Wallet,
  LayoutDashboard,
  ChartNoAxesCombined,
  Download,
  Moon,
  Sun,
  ArrowUpRight,
  Search,
  X,
  CalendarDays,
  Menu,
  Check,
  Layers,
  ChevronRight,
  SlidersHorizontal,
  RotateCcw,
  Plus,
  Database,
  Activity,
} from "lucide-react";
import c from "./config.json";
type Row = {
  id: string;
  title: string;
  group: string;
  day: number;
  value: number;
  detail: string;
  sub: string;
};
const k = c.kind,
  money = k === 2,
  mail = k === 1,
  Logo = [Radar, Inbox, Wallet][k],
  key = "portfolio-v3-" + k;
const format = (n: number) =>
  money
    ? (n / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
    : n + (mail ? "" : "%");
function load() {
  try {
    return JSON.parse(localStorage.getItem(key) || "{}");
  } catch {
    return {};
  }
}
const initial = load();
function App() {
  const [dark, D] = state(false),
    [menu, M] = state(false),
    [tab, T] = state(0),
    [days, P] = state(30),
    [query, Q] = state(""),
    [group, G] = state(""),
    [sel, S] = state<Row | null>(null),
    [add, A] = state(false),
    [web, W] = state<Row[] | null>(null),
    [msg, H] = state(""),
    [done, B] = state<Record<string, string>>(initial.done || {}),
    [extra, E] = state<Row[]>(initial.extra || []),
    [tip, F] = state(-1);
  function save(d = done, e = extra) {
    B(d);
    E(e);
    try {
      localStorage.setItem(key, JSON.stringify({ done: d, extra: e }));
    } catch {
      H("Alterações mantidas apenas nesta sessão.");
    }
  }
  const source: Row[] = web ?? [...extra, ...c.rows],
    period = source.filter((r) => r.day < days),
    groups = Array.from(new Set(period.map((r) => r.group)));
  const rows = period.filter(
    (r) =>
      (!group || r.group === group) &&
      (!tab || tab === 1 || done[r.id]) &&
      [r.title, r.sub, r.group]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const sum = (rs: Row[]) => rs.reduce((a, r) => a + r.value, 0),
    count = (rs: Row[]) => (money ? sum(rs) : rs.length);
  const stats = [
    money ? format(sum(rows)) : rows.length,
    money
      ? rows.length
      : mail
        ? rows.filter((r) => r.value === 1).length
        : format(Math.round(sum(rows) / (rows.length || 1))),
    rows.filter((r) => done[r.id]).length,
  ];
  const buckets = Array.from({ length: days === 7 ? 7 : 6 }, (_, i) =>
    count(
      rows.filter(
        (r) => Math.floor((days - 1 - r.day) / (days === 7 ? 1 : 5)) === i,
      ),
    ),
  );
  const max = Math.max(1, ...buckets),
    colors = [c.accent, "#f5b75b", "#8396ef", "#e38096", "#68c5cc", "#a887dc"];
  let offset = 0;
  const slices = groups
    .map((g, i) => {
      let v = count(rows.filter((r) => r.group === g)),
        p = (100 * v) / (count(rows) || 1),
        start = offset;
      offset += p;
      return { g, v, p, start, color: colors[i % colors.length] };
    })
    .filter((s) => s.v);
  const nav = ["Visão geral", c.list, c.saved];
  function clear() {
    Q("");
    G("");
    P(30);
    T(0);
    F(-1);
    H("");
  }
  async function sync() {
    if (web) {
      W(null);
      clear();
      return;
    }
    if (location.protocol === "file:") {
      H(
        "Conexão disponível pelo servidor local. Consulte dashboard/README.md.",
      );
      return;
    }
    try {
      const r = await fetch("/api/rows");
      if (!r.ok) throw Error();
      const data = await r.json();
      W(data);
      clear();
    } catch {
      H("Fonte indisponível. Confira o webhook e a chave no servidor local.");
    }
  }
  function exportar() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(
        [
          JSON.stringify(
            rows.map((r) => ({ ...r, acao: done[r.id] ?? null })),
            null,
            2,
          ),
        ],
        { type: "application/json" },
      ),
    );
    a.download = c.name + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 500);
  }
  return (
    <div
      className={(dark ? "dark " : "") + (menu ? "open" : "")}
      style={{ "--a": c.accent } as React.CSSProperties}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          S(null);
          A(false);
          M(false);
        }
      }}
    >
      <aside>
        <div className="brand">
          <Logo size={30} />
          {c.name}
          <button className="mobile" onClick={() => M(false)}>
            <X />
          </button>
        </div>
        <small>ESPAÇO DE TRABALHO</small>
        {nav.map((n, i) => {
          let Icon = [LayoutDashboard, Layers, Check][i];
          return (
            <button
              key={n}
              className={tab === i ? "active" : ""}
              onClick={() => {
                clear();
                T(i);
                M(false);
              }}
            >
              <Icon />
              {n}
            </button>
          );
        })}
        <small>FERRAMENTAS</small>
        <button onClick={exportar}>
          <Download />
          Exportar dados
        </button>
        <button onClick={sync}>
          <Database />
          {web ? "Voltar à demo" : "Conectar n8n"}
        </button>
        <div className="foot">
          <span className="avatar">RP</span>
          <div>
            Raphael
            <br />
            <em>Portfólio · 0{k + 1}</em>
          </div>
        </div>
      </aside>
      <main>
        <header>
          <button className="mobile" onClick={() => M(true)}>
            <Menu />
          </button>
          <span>
            {c.name}　/　<b>{nav[tab]}</b>
          </span>
          <i />
          <label className="badge">
            <span>●</span>
            {web ? "n8n · leitura" : "Dados fictícios"}
          </label>
          <button aria-label="Alternar tema" onClick={() => D(!dark)}>
            {dark ? <Sun /> : <Moon />}
          </button>
        </header>
        <section>
          <div className="line">
            <div>
              <h1>{tab ? nav[tab] : c.heading}</h1>
              <p>{c.subtitle}</p>
            </div>
            <i />
            <label className="period">
              <CalendarDays />
              <select
                aria-label="Período"
                value={days}
                onChange={(e) => {
                  P(+e.target.value);
                  G("");
                  F(-1);
                }}
              >
                <option value="30">Últimos 30 dias</option>
                <option value="7">Últimos 7 dias</option>
              </select>
            </label>
            {money && !web && (
              <button className="primary" onClick={() => A(true)}>
                <Plus />
                Despesa
              </button>
            )}
          </div>
          {msg && <p role="alert">{msg}</p>}
          {!tab && (
            <>
              <div className="cards">
                {stats.map((v, i) => {
                  let Icon = [Logo, Activity, Check][i];
                  return (
                    <article key={i}>
                      <div className="line">
                        <span className="icon">
                          <Icon />
                        </span>
                        {c.stats[i]}
                      </div>
                      <strong>{v}</strong>
                      <svg viewBox="0 0 100 36" aria-hidden="true">
                        <polyline
                          points={buckets
                            .map(
                              (_, j) =>
                                (j * 100) / (buckets.length - 1) +
                                "," +
                                (33 -
                                  (29 *
                                    rows.filter(
                                      (r) =>
                                        Math.floor(
                                          (days - 1 - r.day) /
                                            (days === 7 ? 1 : 5),
                                        ) === j &&
                                        (i === 0 ||
                                          (i === 1 &&
                                            (money ||
                                              r.value >= (mail ? 1 : 80))) ||
                                          (i === 2 && done[r.id])),
                                    ).length) /
                                    Math.max(1, rows.length / 3)),
                            )
                            .join(" ")}
                          fill="none"
                          stroke="var(--a)"
                          strokeWidth="2.5"
                        />
                      </svg>
                    </article>
                  );
                })}
              </div>
              <div className="charts">
                <article>
                  <div className="line">
                    <h2>{c.chart}</h2>
                    <i />
                    <em>
                      {tip < 0
                        ? days === 7
                          ? "Por dia"
                          : "A cada 5 dias"
                        : money
                          ? format(buckets[tip])
                          : buckets[tip] + " itens"}
                    </em>
                  </div>
                  <div className="bars">
                    {buckets.map((v, i) => (
                      <button
                        key={i}
                        onFocus={() => F(i)}
                        onMouseEnter={() => F(i)}
                        onMouseLeave={() => F(-1)}
                        onBlur={() => F(-1)}
                      >
                        <small>{money ? Math.round(v / 100) : v}</small>
                        <span
                          style={{ height: Math.max(2, (106 * v) / max) }}
                        />
                        <em>
                          {i === buckets.length - 1
                            ? "Hoje"
                            : "−" +
                              (buckets.length - 1 - i) * (days === 7 ? 1 : 5) +
                              "d"}
                        </em>
                      </button>
                    ))}
                  </div>
                </article>
                <article>
                  <h2>{c.dist}</h2>
                  <div className="dist">
                    <div
                      className="ring"
                      style={{
                        background: slices.length
                          ? "conic-gradient(" +
                            slices
                              .map(
                                (x) =>
                                  x.color +
                                  " " +
                                  x.start +
                                  "% " +
                                  (x.start + x.p) +
                                  "%",
                              )
                              .join(",") +
                            ")"
                          : "var(--border)",
                      }}
                    >
                      <div>
                        <b>{rows.length}</b>
                        <em>itens</em>
                      </div>
                    </div>
                    <div className="legend">
                      {slices.map((s) => (
                        <button key={s.g} onClick={() => G(group ? "" : s.g)}>
                          <span style={{ background: s.color }} />
                          {s.g}
                          <i />
                          {Math.round(s.p)}%
                        </button>
                      ))}
                    </div>
                  </div>
                </article>
              </div>
            </>
          )}
          <article className="table">
            <div className="line">
              <h2>{tab ? "Resultados" : c.list}</h2>
              <i />
              <label>
                <Search />
                <input
                  placeholder="Buscar..."
                  value={query}
                  onChange={(e) => Q(e.target.value)}
                />
              </label>
              <label>
                <SlidersHorizontal />
                <select
                  aria-label="Categoria"
                  value={group}
                  onChange={(e) => G(e.target.value)}
                >
                  <option value="">Todas</option>
                  {groups.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </label>
              <button aria-label="Limpar filtros" onClick={clear}>
                <RotateCcw />
              </button>
            </div>
            {rows.map((r) => (
              <button className="row" key={r.id} onClick={() => S(r)}>
                <span className="icon">
                  {done[r.id] ? <Check /> : <ArrowUpRight />}
                </span>
                <div>
                  <b>{r.title}</b>
                  <em>
                    {r.sub} · {r.day ? r.day + "d atrás" : "Hoje"}
                  </em>
                </div>
                <span className="pill">{r.group}</span>
                <b className={mail && r.value ? "urgent" : ""}>
                  {mail ? (r.value ? "Alta" : "Normal") : format(r.value)}
                </b>
                <ChevronRight />
              </button>
            ))}
            {!rows.length && <p>Nenhum item nesta seleção.</p>}
          </article>
          <p>
            As ações ficam neste navegador. Nenhuma mensagem ou candidatura é
            enviada.
          </p>
        </section>
      </main>
      {(sel || add) && (
        <div
          className="overlay"
          onClick={() => {
            S(null);
            A(false);
          }}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              if (sel) {
                const d = { ...done };
                if (d[sel.id]) delete d[sel.id];
                else d[sel.id] = String(data.get("texto") || "OK");
                save(d);
                S(null);
              } else {
                save(done, [
                  {
                    id: Date.now() + "",
                    title: String(data.get("nome")),
                    value: Math.round(Number(data.get("valor")) * 100),
                    group: String(data.get("grupo")),
                    day: 0,
                    detail: "Registro manual de demonstração",
                    sub: "Manual",
                  },
                  ...extra,
                ]);
                A(false);
                clear();
              }
            }}
          >
            <div className="line">
              <h2>{sel?.title || "Nova despesa"}</h2>
              <i />
              <button
                type="button"
                aria-label="Fechar"
                onClick={() => {
                  S(null);
                  A(false);
                }}
              >
                <X />
              </button>
            </div>
            {sel ? (
              <>
                <p>
                  {sel.group} ·{" "}
                  {mail
                    ? sel.value
                      ? "Prioridade alta"
                      : "Prioridade normal"
                    : format(sel.value)}
                </p>
                {mail ? (
                  <textarea
                    aria-label="Rascunho"
                    name="texto"
                    defaultValue={done[sel.id] || sel.detail}
                    readOnly={!!done[sel.id]}
                  />
                ) : (
                  <div className="info">{sel.detail}</div>
                )}
              </>
            ) : (
              <>
                <input required name="nome" placeholder="Descrição" />
                <input
                  required
                  type="number"
                  step=".01"
                  min=".01"
                  max="999999"
                  name="valor"
                  placeholder="Valor em reais"
                />
                <select name="grupo">
                  {Array.from(new Set(c.rows.map((r) => r.group))).map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </>
            )}
            <button className="primary">
              {sel
                ? done[sel.id]
                  ? "Desfazer ação"
                  : c.action
                : "Adicionar despesa"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
