"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
    const router = useRouter();
    const [name, setName] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, password }),
            });

            if (!res.ok) {
                const data = await res.json();
                setError(data.error || "Credenciais inválidas");
                return;
            }

            router.push("/admin/animals");
        } catch {
            setError("Erro de conexão. Tente novamente.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="bg-gradient-animated" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
            {/* Decorative orbs */}
            <div style={{
                position: "fixed",
                top: "-20%",
                right: "-10%",
                width: "500px",
                height: "500px",
                borderRadius: "50%",
                background: "radial-gradient(circle, rgba(124,92,252,0.15) 0%, transparent 70%)",
                pointerEvents: "none",
            }} />
            <div style={{
                position: "fixed",
                bottom: "-15%",
                left: "-10%",
                width: "400px",
                height: "400px",
                borderRadius: "50%",
                background: "radial-gradient(circle, rgba(99,102,241,0.1) 0%, transparent 70%)",
                pointerEvents: "none",
            }} />

            <div className="animate-fade-in" style={{ width: "100%", maxWidth: "400px" }}>
                {/* Logo / Brand */}
                <div style={{ textAlign: "center", marginBottom: "32px" }}>
                    <div style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: "56px",
                        height: "56px",
                        borderRadius: "var(--radius-lg)",
                        background: "var(--accent-soft)",
                        marginBottom: "16px",
                        fontSize: "24px",
                    }}>
                        🐾
                    </div>
                    <h1 style={{
                        fontSize: "1.5rem",
                        fontWeight: 700,
                        color: "var(--text-primary)",
                        letterSpacing: "-0.02em",
                    }}>
                        OnGato Admin
                    </h1>
                    <p style={{
                        fontSize: "0.875rem",
                        color: "var(--text-muted)",
                        marginTop: "4px",
                    }}>
                        Acesso restrito
                    </p>
                </div>

                {/* Card */}
                <div className="glass-card" style={{ padding: "32px" }}>
                    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                        <div>
                            <label className="input-label" htmlFor="login-name">Nome</label>
                            <input
                                id="login-name"
                                className="input"
                                type="text"
                                placeholder="Seu nome de acesso"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                autoFocus
                            />
                        </div>

                        <div>
                            <label className="input-label" htmlFor="login-password">Senha</label>
                            <input
                                id="login-password"
                                className="input"
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        {error && (
                            <div style={{
                                padding: "10px 14px",
                                borderRadius: "var(--radius-md)",
                                background: "var(--danger-soft)",
                                color: "var(--danger)",
                                fontSize: "0.8125rem",
                                fontWeight: 500,
                            }}>
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading}
                            style={{ width: "100%", padding: "12px", fontSize: "0.9375rem" }}
                        >
                            {loading ? (
                                <>
                                    <span className="spinner" />
                                    Entrando...
                                </>
                            ) : (
                                "Entrar"
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
