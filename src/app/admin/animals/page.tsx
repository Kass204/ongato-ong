"use client";

import { useState, useEffect, FormEvent, useRef } from "react";
import { useRouter } from "next/navigation";

interface Animal {
    id: string;
    name: string;
    imageUrl: string;
    age: number;
    gender: string;
    size: string;
    type: string;
}

interface AnimalForm {
    name: string;
    age: string;
    gender: string;
    size: string;
    type: string;
    image: File | null;
}

const emptyForm: AnimalForm = {
    name: "",
    age: "",
    gender: "",
    size: "",
    type: "",
    image: null,
};

export default function AdminAnimalsPage() {
    const router = useRouter();
    const [animals, setAnimals] = useState<Animal[]>([]);
    const [loading, setLoading] = useState(true);
    const [nextCursor, setNextCursor] = useState<string | undefined>();

    // Wrapper que redireciona para login se a sessão expirou (401)
    async function authFetch(url: string, opts?: RequestInit): Promise<Response> {
        const res = await fetch(url, opts);
        if (res.status === 401) {
            router.push("/auth/login");
            throw new Error("Sessão expirada");
        }
        return res;
    }

    // Modal state
    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState<AnimalForm>(emptyForm);
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    // Delete confirm
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);

    // ── Fetch animals ──
    async function fetchAnimals(cursor?: string) {
        try {
            const url = cursor
                ? `/api/animals?limit=20&cursor=${cursor}`
                : `/api/animals?limit=20`;
            const res = await authFetch(url);
            if (!res.ok) throw new Error();
            const data = await res.json();
            if (cursor) {
                setAnimals((prev) => [...prev, ...data.animals]);
            } else {
                setAnimals(data.animals);
            }
            setNextCursor(data.nextCursor);
        } catch {
            // silently fail
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchAnimals();
    }, []);

    // ── Logout ──
    async function handleLogout() {
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/");
    }

    // ── Open modal ──
    function openCreate() {
        setEditingId(null);
        setForm(emptyForm);
        setImagePreview(null);
        setSubmitError("");
        setModalOpen(true);
    }

    function openEdit(animal: Animal) {
        setEditingId(animal.id);
        setForm({
            name: animal.name,
            age: String(animal.age),
            gender: animal.gender,
            size: animal.size,
            type: animal.type,
            image: null,
        });
        setImagePreview(animal.imageUrl);
        setSubmitError("");
        setModalOpen(true);
    }

    function closeModal() {
        setModalOpen(false);
        setEditingId(null);
        setForm(emptyForm);
        setImagePreview(null);
    }

    // ── Image preview ──
    function handleImageChange(file: File | null) {
        setForm((f) => ({ ...f, image: file }));
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => setImagePreview(e.target?.result as string);
            reader.readAsDataURL(file);
        }
    }

    // ── Submit ──
    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setSubmitting(true);
        setSubmitError("");

        const fd = new FormData();
        fd.append("name", form.name);
        fd.append("age", form.age);
        fd.append("gender", form.gender);
        fd.append("size", form.size);
        fd.append("type", form.type);
        if (form.image) fd.append("image", form.image);

        try {
            const isEdit = !!editingId;
            const url = isEdit ? `/api/animals/${editingId}` : "/api/animals";
            const method = isEdit ? "PATCH" : "POST";

            if (!isEdit && !form.image) {
                setSubmitError("Imagem é obrigatória para novos animais.");
                setSubmitting(false);
                return;
            }

            const res = await authFetch(url, { method, body: fd });
            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Erro ao salvar");
            }

            closeModal();
            setLoading(true);
            fetchAnimals();
        } catch (err: any) {
            setSubmitError(err.message || "Erro ao salvar animal.");
        } finally {
            setSubmitting(false);
        }
    }

    // ── Delete ──
    async function handleDelete() {
        if (!deleteId) return;
        setDeleting(true);
        try {
            await authFetch(`/api/animals/${deleteId}`, { method: "DELETE" });
            setDeleteId(null);
            setLoading(true);
            fetchAnimals();
        } catch {
            // silently fail
        } finally {
            setDeleting(false);
        }
    }

    const genderLabels: Record<string, string> = {
        male: "Macho",
        female: "Fêmea",
        macho: "Macho",
        femea: "Fêmea",
        fêmea: "Fêmea",
    };

    const typeLabels: Record<string, string> = {
        cat: "Gato",
        dog: "Cachorro",
        gato: "Gato",
        cachorro: "Cachorro",
    };

    return (
        <div style={{ minHeight: "100vh", background: "var(--bg-primary)" }}>
            {/* ─── Header ─── */}
            <header style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "16px 32px",
                borderBottom: "1px solid var(--border-glass)",
                background: "var(--bg-secondary)",
            }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <span style={{ fontSize: "20px" }}>🐾</span>
                    <h1 style={{ fontSize: "1.125rem", fontWeight: 600, letterSpacing: "-0.01em" }}>
                        OnGato Admin
                    </h1>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
                    Sair
                </button>
            </header>

            {/* ─── Content ─── */}
            <main style={{ maxWidth: "1100px", margin: "0 auto", padding: "32px 24px" }}>
                {/* Title bar */}
                <div className="animate-fade-in" style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: "24px",
                    flexWrap: "wrap",
                    gap: "12px",
                }}>
                    <div>
                        <h2 style={{ fontSize: "1.5rem", fontWeight: 700, letterSpacing: "-0.02em" }}>
                            Animais
                        </h2>
                        <p style={{ color: "var(--text-muted)", fontSize: "0.875rem", marginTop: "2px" }}>
                            {animals.length} {animals.length === 1 ? "animal cadastrado" : "animais cadastrados"}
                        </p>
                    </div>
                    <button className="btn btn-primary" onClick={openCreate}>
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                            <line x1="8" y1="2" x2="8" y2="14" />
                            <line x1="2" y1="8" x2="14" y2="8" />
                        </svg>
                        Novo Animal
                    </button>
                </div>

                {/* Table */}
                {loading ? (
                    <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
                        <span className="spinner" style={{ width: "32px", height: "32px", color: "var(--accent)" }} />
                    </div>
                ) : animals.length === 0 ? (
                    <div className="glass-card animate-fade-in" style={{
                        padding: "60px 24px",
                        textAlign: "center",
                    }}>
                        <div style={{ fontSize: "48px", marginBottom: "16px" }}>🐱</div>
                        <p style={{ color: "var(--text-secondary)", fontSize: "1rem" }}>
                            Nenhum animal cadastrado ainda.
                        </p>
                        <button className="btn btn-primary" style={{ marginTop: "20px" }} onClick={openCreate}>
                            Cadastrar primeiro animal
                        </button>
                    </div>
                ) : (
                    <div className="animate-fade-in">
                        <div className="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Foto</th>
                                        <th>Nome</th>
                                        <th>Tipo</th>
                                        <th>Idade</th>
                                        <th>Gênero</th>
                                        <th>Porte</th>
                                        <th style={{ textAlign: "right" }}>Ações</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {animals.map((animal) => (
                                        <tr key={animal.id}>
                                            <td>
                                                {animal.imageUrl ? (
                                                    <img src={animal.imageUrl} alt={animal.name} className="thumbnail" />
                                                ) : (
                                                    <div className="thumbnail" style={{ background: "var(--bg-card)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" }}>
                                                        🐾
                                                    </div>
                                                )}
                                            </td>
                                            <td style={{ fontWeight: 500, color: "var(--text-primary)" }}>{animal.name}</td>
                                            <td>
                                                <span className="badge">
                                                    {typeLabels[animal.type.toLowerCase()] || animal.type}
                                                </span>
                                            </td>
                                            <td>{animal.age} {animal.age === 1 ? "ano" : "anos"}</td>
                                            <td>{genderLabels[animal.gender.toLowerCase()] || animal.gender}</td>
                                            <td>{animal.size}</td>
                                            <td>
                                                <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                                                    <button className="btn btn-ghost btn-sm" onClick={() => openEdit(animal)}>
                                                        Editar
                                                    </button>
                                                    <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(animal.id)}>
                                                        Excluir
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Load more */}
                        {nextCursor && (
                            <div style={{ display: "flex", justifyContent: "center", marginTop: "20px" }}>
                                <button className="btn btn-ghost" onClick={() => fetchAnimals(nextCursor)}>
                                    Carregar mais
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </main>

            {/* ─── Create / Edit Modal ─── */}
            {modalOpen && (
                <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && closeModal()}>
                    <div className="modal-content">
                        <h3 style={{ fontSize: "1.25rem", fontWeight: 600, marginBottom: "24px" }}>
                            {editingId ? "Editar Animal" : "Novo Animal"}
                        </h3>

                        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                            <div>
                                <label className="input-label">Nome</label>
                                <input
                                    className="input"
                                    type="text"
                                    placeholder="Nome do animal"
                                    value={form.name}
                                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                                    required
                                    autoFocus
                                />
                            </div>

                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                                <div>
                                    <label className="input-label">Idade</label>
                                    <input
                                        className="input"
                                        type="number"
                                        min="0"
                                        placeholder="Ex: 2"
                                        value={form.age}
                                        onChange={(e) => setForm((f) => ({ ...f, age: e.target.value }))}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="input-label">Gênero</label>
                                    <select
                                        className="input"
                                        value={form.gender}
                                        onChange={(e) => setForm((f) => ({ ...f, gender: e.target.value }))}
                                        required
                                    >
                                        <option value="">Selecione</option>
                                        <option value="macho">Macho</option>
                                        <option value="femea">Fêmea</option>
                                    </select>
                                </div>
                            </div>

                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                                <div>
                                    <label className="input-label">Tipo</label>
                                    <select
                                        className="input"
                                        value={form.type}
                                        onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                                        required
                                    >
                                        <option value="">Selecione</option>
                                        <option value="gato">Gato</option>
                                        <option value="cachorro">Cachorro</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="input-label">Porte</label>
                                    <select
                                        className="input"
                                        value={form.size}
                                        onChange={(e) => setForm((f) => ({ ...f, size: e.target.value }))}
                                        required
                                    >
                                        <option value="">Selecione</option>
                                        <option value="pequeno">Pequeno</option>
                                        <option value="medio">Médio</option>
                                        <option value="grande">Grande</option>
                                    </select>
                                </div>
                            </div>

                            {/* Image upload */}
                            <div>
                                <label className="input-label">
                                    Foto {editingId ? "(opcional — substitui a atual)" : ""}
                                </label>
                                <div
                                    onClick={() => fileInputRef.current?.click()}
                                    style={{
                                        border: "2px dashed var(--border-glass)",
                                        borderRadius: "var(--radius-md)",
                                        padding: "20px",
                                        textAlign: "center",
                                        cursor: "pointer",
                                        transition: "border-color var(--transition-fast)",
                                        position: "relative",
                                        overflow: "hidden",
                                    }}
                                    onMouseOver={(e) => (e.currentTarget.style.borderColor = "var(--accent)")}
                                    onMouseOut={(e) => (e.currentTarget.style.borderColor = "var(--border-glass)")}
                                >
                                    {imagePreview ? (
                                        <img
                                            src={imagePreview}
                                            alt="Preview"
                                            style={{
                                                maxWidth: "100%",
                                                maxHeight: "160px",
                                                borderRadius: "var(--radius-sm)",
                                                objectFit: "cover",
                                            }}
                                        />
                                    ) : (
                                        <div style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>
                                            <div style={{ fontSize: "24px", marginBottom: "8px" }}>📷</div>
                                            Clique para selecionar uma foto
                                        </div>
                                    )}
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        style={{ display: "none" }}
                                        onChange={(e) => handleImageChange(e.target.files?.[0] || null)}
                                    />
                                </div>
                            </div>

                            {submitError && (
                                <div style={{
                                    padding: "10px 14px",
                                    borderRadius: "var(--radius-md)",
                                    background: "var(--danger-soft)",
                                    color: "var(--danger)",
                                    fontSize: "0.8125rem",
                                    fontWeight: 500,
                                }}>
                                    {submitError}
                                </div>
                            )}

                            <div style={{ display: "flex", gap: "12px", marginTop: "8px" }}>
                                <button type="button" className="btn btn-ghost" style={{ flex: 1 }} onClick={closeModal}>
                                    Cancelar
                                </button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={submitting}>
                                    {submitting ? (
                                        <>
                                            <span className="spinner" />
                                            Salvando...
                                        </>
                                    ) : editingId ? (
                                        "Salvar"
                                    ) : (
                                        "Cadastrar"
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ─── Delete Confirm Modal ─── */}
            {deleteId && (
                <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setDeleteId(null)}>
                    <div className="modal-content" style={{ maxWidth: "380px", textAlign: "center" }}>
                        <div style={{ fontSize: "40px", marginBottom: "16px" }}>⚠️</div>
                        <h3 style={{ fontSize: "1.125rem", fontWeight: 600, marginBottom: "8px" }}>
                            Excluir animal?
                        </h3>
                        <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", marginBottom: "24px" }}>
                            Essa ação não pode ser desfeita. A imagem também será removida.
                        </p>
                        <div style={{ display: "flex", gap: "12px" }}>
                            <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setDeleteId(null)}>
                                Cancelar
                            </button>
                            <button className="btn btn-danger" style={{ flex: 1 }} onClick={handleDelete} disabled={deleting}>
                                {deleting ? (
                                    <>
                                        <span className="spinner" />
                                        Excluindo...
                                    </>
                                ) : (
                                    "Excluir"
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
