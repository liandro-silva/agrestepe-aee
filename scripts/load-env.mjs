import nextEnv from '@next/env'

const { loadEnvConfig } = nextEnv
loadEnvConfig(process.cwd())

function isPlaceholder(value) {
  return !value || /x{4,}|your-|example|changeme/i.test(value)
}

export function getSupabaseEnv() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceKey) {
    console.error('❌ Missing env vars: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY required')
    process.exit(1)
  }

  let parsedUrl

  try {
    parsedUrl = new URL(supabaseUrl)
  } catch {
    console.error('❌ NEXT_PUBLIC_SUPABASE_URL is not a valid URL')
    process.exit(1)
  }

  if (isPlaceholder(supabaseUrl)) {
    console.error('❌ NEXT_PUBLIC_SUPABASE_URL is still using the placeholder value from .env.example')
    process.exit(1)
  }

  if (!parsedUrl.hostname.endsWith('.supabase.co')) {
    console.error('❌ NEXT_PUBLIC_SUPABASE_URL must point to your Supabase project host')
    process.exit(1)
  }

  if (isPlaceholder(serviceKey)) {
    console.error('❌ SUPABASE_SERVICE_ROLE_KEY is still using the placeholder value from .env.example')
    process.exit(1)
  }

  return { supabaseUrl, serviceKey }
}
