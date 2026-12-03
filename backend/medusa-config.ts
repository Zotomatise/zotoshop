import { loadEnv, defineConfig } from '@medusajs/framework/utils'

loadEnv(process.env.NODE_ENV || 'development', process.cwd())

// En production, les secrets DOIVENT venir de l'environnement (pas de "supersecret")
if (process.env.NODE_ENV === "production") {
  for (const key of ["JWT_SECRET", "COOKIE_SECRET"]) {
    if (!process.env[key]) throw new Error(`${key} manquant : définis-le dans l'environnement de production.`)
  }
}

module.exports = defineConfig({
  admin: {
    disable: process.env.DISABLE_ADMIN === "true",
  },
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    redisUrl: process.env.REDIS_URL,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET || "supersecret",
      cookieSecret: process.env.COOKIE_SECRET || "supersecret",
    }
  },
  modules: [
    {
      resolve: "./src/modules/review",
    },
  ],
})
