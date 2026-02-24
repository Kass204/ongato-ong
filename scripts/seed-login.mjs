// Script temporário para criar o login admin no banco.
// Execute com: node scripts/seed-login.mjs
// Depois de rodar, pode apagar este arquivo.

import pg from "pg";
import "dotenv/config";

const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
});

async function main() {
    try {
        // Verifica se já existe
        const existing = await pool.query(
            `SELECT id FROM "Login" WHERE name = $1`,
            ["admin"]
        );

        if (existing.rows.length > 0) {
            console.log("⚠️  Login 'admin' já existe no banco.");
        } else {
            const id =
                Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
            await pool.query(
                `INSERT INTO "Login" (id, name, password) VALUES ($1, $2, $3)`,
                [id, "admin", "Sempreamarelo@2025"]
            );
            console.log("✅ Login 'admin' criado com sucesso!");
        }
    } catch (err) {
        console.error("❌ Erro:", err.message);
    } finally {
        await pool.end();
    }
}

main();
