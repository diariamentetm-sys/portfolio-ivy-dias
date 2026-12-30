import { inboxRecovery, supabase } from "../lib/supabase";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { SeoHead } from "../components/seo/SeoHead";
import {
  getInboxAdminSession,
  isInboxAdmin,
  listInboxMessages,
  signInInboxAdmin,
  signOutInboxAdmin,
  updateInboxStatus,
  type InboxMessage,
  type InboxStatus,
} from "../lib/inboxAdmin";
import { loadApprovedTestimonials } from "../v2/data/approvedTestimonialsStore";

type Filter = "pending" | "approved" | "archived";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "pending", label: "Pendentes" },
  { id: "approved", label: "No mural" },
  { id: "archived", label: "Arquivados" },
];

function formatDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}

export function InboxAdminPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "request" | "reset">("login");
  const [confirm, setConfirm] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [ready, setReady] = useState(false);
  const [messages, setMessages] = useState<InboxMessage[]>([]);
  const [filter, setFilter] = useState<Filter>("pending");
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const visible = useMemo(
    () => messages.filter((item) => item.status === filter),
    [filter, messages],
  );

  async function loadMessages() {
    const rows = await listInboxMessages();
    setMessages(rows);
  }

  useEffect(() => {
    let cancelled = false;
    getInboxAdminSession()
      .then(async (session) => {
        if (cancelled) return;
        if (inboxRecovery) {
          const userId = await inboxRecovery;
          if (cancelled) return;
          if (!userId || userId !== session?.user.id) {
            setMode("request");
            setError("O link expirou ou é inválido. Solicite outro abaixo.");
            return;
          }
          if (!(await isInboxAdmin())) {
            await signOutInboxAdmin();
            setError("Esta conta não tem acesso aos recados.");
            return;
          }
          setMode("reset");
          return;
        }
        if (!session) {
          setSignedIn(false);
          return;
        }
        const allowed = await isInboxAdmin();
        if (!allowed) {
          await signOutInboxAdmin();
          setError("Esta conta não pode aprovar recados.");
          setSignedIn(false);
          return;
        }
        setSignedIn(true);
        await loadMessages();
      })
      .catch((cause: unknown) => {
        if (!cancelled) {
          setError(cause instanceof Error ? cause.message : "Não foi possível abrir os recados.");
        }
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleRecovery(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setNotice("");
    setBusy(true);
    try {
      if (!supabase) throw new Error();
      if (mode === "request") {
        const { error: sendError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: "https://www.ivydc.cx/admin/recados",
        });
        if (sendError) {
          setError(sendError.status === 429 ? "Aguarde alguns minutos antes de pedir outro link." : "Não foi possível solicitar o link. Tente novamente.");
          return;
        }
        setNotice("Se o e-mail estiver cadastrado, você receberá um link. Confira também o spam.");
        return;
      }
      if (password !== confirm) {
        setError("As senhas precisam ser iguais.");
        return;
      }
      const userId = await inboxRecovery;
      if (!userId || (await getInboxAdminSession())?.user.id !== userId || !(await isInboxAdmin())) {
        setMode("request");
        setError("Sessão inválida. Solicite um novo link.");
        return;
      }
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError(updateError.code === "same_password" ? "Escolha uma senha diferente da anterior." :
          "Não foi possível salvar. Tente uma senha mais forte ou solicite outro link.");
        return;
      }
      setPassword("");
      setConfirm("");
      await signOutInboxAdmin();
      setMode("login");
      setNotice("Senha alterada. Entre com a nova senha.");
    } catch {
      setError("Não foi possível concluir. Confira sua conexão e tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  async function handleLogin(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      setNotice("");
      await signInInboxAdmin(email.trim(), password);
      const allowed = await isInboxAdmin();
      if (!allowed) {
        await signOutInboxAdmin();
        setError("Esta conta não pode aprovar recados.");
        return;
      }
      setSignedIn(true);
      setPassword("");
      await loadMessages();
    } catch {
      setError("Não foi possível entrar. Confira o e-mail e a senha.");
    }
  }

  async function handleStatus(id: string, status: InboxStatus) {
    setBusyId(id);
    setError("");
    try {
      await updateInboxStatus(id, status);
      await loadMessages();
      await loadApprovedTestimonials();
    } catch {
      setError("Não foi possível atualizar este recado.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleLogout() {
    await signOutInboxAdmin();
    setSignedIn(false);
    setMessages([]);
  }

  if (!ready) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center px-5">
        <p className="text-sm text-neutral-500">Carregando recados…</p>
      </div>
    );
  }

  if (!signedIn) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center px-5">
        <SeoHead
          title="Recados"
          description="Aprovação privada dos recados do portfólio."
          path="/admin/recados"
          robots="noindex, nofollow"
          locale="pt"
        />
        <form onSubmit={mode === "login" ? handleLogin : handleRecovery} className="card w-full max-w-md p-8 flex flex-col gap-4">
          <h1 className="text-2xl font-bold text-neutral-950">{mode === "login" ? "Recados" : mode === "request" ? "Recuperar senha" : "Nova senha"}</h1>
          <p className="text-sm text-neutral-500">
            {mode === "login" ? "Entre para ler e aprovar as mensagens enviadas pelo site." :
              mode === "request" ? "Informe o e-mail da conta administrativa para receber o link." :
              "Escolha uma senha com pelo menos 8 caracteres."}
          </p>
          {mode !== "reset" && <label className="flex flex-col gap-2">
            <span className="eyebrow">E-mail</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="input-field"
              autoComplete="username"
              required
              autoFocus
            />
          </label>}
          {mode !== "request" && <label className="flex flex-col gap-2">
            <span className="eyebrow">{mode === "reset" ? "Nova senha" : "Senha"}</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="input-field"
              autoComplete={mode === "reset" ? "new-password" : "current-password"}
              minLength={mode === "reset" ? 8 : undefined}
              required
            />
          </label>}
          {mode === "reset" && <label className="flex flex-col gap-2">
            <span className="eyebrow">Confirme a nova senha</span>
            <input className="input-field" type="password" autoComplete="new-password" required
              value={confirm} onChange={(event) => setConfirm(event.target.value)} />
          </label>}
          {error && <p role="alert" className="text-sm text-error">{error}</p>}
          {notice && <p role="status" className="text-sm text-neutral-950">{notice}</p>}
          <button type="submit" disabled={busy} className="btn-primary">
            {busy ? "Aguarde…" : mode === "login" ? "Entrar" : mode === "reset" ? "Salvar nova senha" : "Enviar link"}
          </button>
          <button type="button" disabled={busy} className="text-sm underline text-neutral-950"
            onClick={async () => {
              if (mode === "reset") await signOutInboxAdmin();
              setPassword(""); setConfirm(""); setError(""); setNotice("");
              setMode(mode === "login" ? "request" : "login");
            }}>
            {mode === "login" ? "Esqueci minha senha" : "Voltar ao login"}
          </button>
          <Link to="/" className="text-sm text-center text-neutral-500 hover:text-accent">
            ← Portfólio
          </Link>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-950">
      <SeoHead
        title="Recados"
        description="Aprovação privada dos recados do portfólio."
        path="/admin/recados"
        robots="noindex, nofollow"
        locale="pt"
      />
      <header className="sticky top-0 z-40 border-b border-neutral-200 bg-neutral-50/95 backdrop-blur-md px-5 md:px-10 py-4 flex flex-wrap gap-4 items-center justify-between">
        <div>
          <p className="eyebrow text-accent">Recados</p>
          <p className="text-sm text-neutral-500">Aprove para publicar no mural.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin" className="btn-ghost px-4 py-2 text-sm">Admin</Link>
          <button type="button" onClick={() => void handleLogout()} className="btn-ghost px-4 py-2 text-sm">
            Sair
          </button>
        </div>
      </header>

      <main className="px-5 md:px-10 py-6 flex flex-col gap-5 max-w-3xl">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={filter === item.id ? "btn-primary px-4 py-2 text-sm" : "btn-ghost px-4 py-2 text-sm"}
            >
              {item.label}
            </button>
          ))}
        </div>

        {error && <p className="text-sm text-error">{error}</p>}

        {visible.length === 0 ? (
          <p className="text-sm text-neutral-500">Nenhum recado nesta lista.</p>
        ) : (
          <ul className="flex flex-col gap-4">
            {visible.map((item) => (
              <li key={item.id} className="card p-5 flex flex-col gap-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-xs text-neutral-500">{formatDate(item.created_at)}</p>
                </div>
                <p className="text-sm text-neutral-500">
                  {item.kind === "testimonial" ? "Depoimento" : "Contato"}
                  {item.role ? ` · ${item.role}` : ""}
                  {` · ${item.email}`}
                </p>
                <p className="whitespace-pre-wrap">{item.message}</p>
                <div className="flex flex-wrap gap-2">
                  {item.kind === "testimonial" && item.status !== "approved" && (
                    <button
                      type="button"
                      className="btn-primary px-4 py-2 text-sm"
                      disabled={busyId === item.id}
                      onClick={() => void handleStatus(item.id, "approved")}
                    >
                      Aprovar
                    </button>
                  )}
                  {item.status === "approved" && (
                    <button
                      type="button"
                      className="btn-ghost px-4 py-2 text-sm"
                      disabled={busyId === item.id}
                      onClick={() => void handleStatus(item.id, "pending")}
                    >
                      Tirar do mural
                    </button>
                  )}
                  {item.status !== "archived" && (
                    <button
                      type="button"
                      className="btn-ghost px-4 py-2 text-sm"
                      disabled={busyId === item.id}
                      onClick={() => void handleStatus(item.id, "archived")}
                    >
                      Arquivar
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
