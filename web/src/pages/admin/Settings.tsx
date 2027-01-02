import { useEffect, useState } from 'react'
import { Save, Globe, Bell, Shield, DollarSign, Loader2, Info } from 'lucide-react'
import { toast } from 'sonner'
import { adminApi } from '../../services/api'

interface SwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label?: string
  description?: string
}

function SwitchToggle({ checked, onChange, label, description }: SwitchProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-1.5">
      {(label || description) && (
        <div className="pr-4">
          {label && <p className="font-medium text-slate-900 dark:text-slate-100 text-sm">{label}</p>}
          {description && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{description}</p>}
        </div>
      )}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label || 'Alternar opción'}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#38A169]/30 focus:ring-offset-1 min-w-[44px] min-h-[24px] ${
          checked ? 'bg-[#38A169]' : 'bg-slate-300 dark:bg-slate-600'
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  )
}

// Llaves reales de PlatformConfig (ver ADMIN_CONFIG_KEYS en el backend).
// Esta sección sí persiste en la base de datos — a diferencia del resto de
// este formulario, que todavía es una vista previa (ver nota más abajo).
const CONFIG_FIELDS: { key: string; label: string; description: string; step: string }[] = [
  {
    key: 'exchange_rate_usd_bob',
    label: 'Tasa de cambio BOB → USD',
    description: 'Usada por Stripe/PayPal para cobrar en USD el equivalente del precio en BOB.',
    step: '0.01',
  },
  {
    key: 'commission_rate',
    label: 'Comisión de la plataforma',
    description: 'Fracción (0.1 = 10%) que se retiene de cada pago antes de liquidar al socio.',
    step: '0.01',
  },
  {
    key: 'instantanea_payment_minutes',
    label: 'Minutos para pagar (reserva instantánea)',
    description: 'Tiempo que tiene el usuario para pagar antes de que la reserva expire.',
    step: '1',
  },
  {
    key: 'solicitud_payment_hours',
    label: 'Horas para pagar (solicitud confirmada)',
    description: 'Tiempo para pagar desde que el socio confirma. Si la reserva empieza antes, vence al empezar.',
    step: '1',
  },
  {
    key: 'escrow_auto_release_hours',
    label: 'Horas para liberar el escrow automáticamente',
    description: 'Tras marcar una reserva como completada/no-show, el pago se libera solo después de este tiempo.',
    step: '1',
  },
]

export default function AdminSettings() {
  const [config, setConfig] = useState<Record<string, number> | null>(null)
  const [loadingConfig, setLoadingConfig] = useState(true)
  const [savingKey, setSavingKey] = useState<string | null>(null)

  const [platformName, setPlatformName] = useState('BoliviaExperience')
  const [contactEmail, setContactEmail] = useState('contacto@boliviaexperience.com')
  const [defaultLang, setDefaultLang] = useState('es')
  const [timezone, setTimezone] = useState('America/La_Paz')

  const [notifRegister, setNotifRegister] = useState(true)
  const [notifReviews, setNotifReviews] = useState(true)
  const [notifReports, setNotifReports] = useState(true)

  const [enable2FA, setEnable2FA] = useState(false)
  const [concurrentSessions, setConcurrentSessions] = useState(true)

  useEffect(() => {
    adminApi
      .getConfig()
      .then((res) => setConfig(res.data.data))
      .catch(() => toast.error('No se pudo cargar la configuración de la plataforma'))
      .finally(() => setLoadingConfig(false))
  }, [])

  const saveConfigField = async (key: string, value: number) => {
    setSavingKey(key)
    try {
      await adminApi.updateConfig(key, value)
      setConfig((prev) => (prev ? { ...prev, [key]: value } : prev))
      toast.success('Configuración actualizada')
    } catch {
      toast.error('No se pudo guardar el cambio')
    } finally {
      setSavingKey(null)
    }
  }

  const handlePreviewSave = (e: React.FormEvent) => {
    e.preventDefault()
    toast.info('Esta sección todavía es una vista previa — no se guardó nada en el servidor')
  }

  const inputClass =
    'w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700/70 text-slate-900 dark:text-slate-100 focus:border-[#38A169] focus:ring-2 focus:ring-[#38A169]/20 outline-none h-11 transition-all text-sm'

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Configuración</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
          Administra las preferencias generales y parámetros del sistema
        </p>
      </div>

      {/* Bloque Financiero — único realmente conectado a PlatformConfig */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-5 pb-3 border-b border-slate-100 dark:border-slate-700/60">
          <div className="p-2 rounded-xl bg-emerald-500/10 text-[#38A169]">
            <DollarSign className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Parámetros financieros</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Se guardan en la base de datos (PlatformConfig) al cambiar cada campo.
            </p>
          </div>
        </div>

        {loadingConfig || !config ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {CONFIG_FIELDS.map((field) => (
              <div key={field.key}>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {field.label}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step={field.step}
                    defaultValue={config[field.key]}
                    onBlur={(e) => {
                      const value = parseFloat(e.target.value)
                      if (!Number.isNaN(value) && value !== config[field.key]) {
                        saveConfigField(field.key, value)
                      }
                    }}
                    className={inputClass}
                  />
                  {savingKey === field.key && <Loader2 className="h-4 w-4 animate-spin text-emerald-600 flex-shrink-0" />}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{field.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 text-amber-800 dark:text-amber-300 text-xs">
        <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
        <p>
          Las secciones de abajo (General, Notificaciones, Seguridad) son una <strong>vista previa</strong> —
          todavía no están conectadas a ningún backend real. Lo que cambies ahí no se guarda.
        </p>
      </div>

      <form onSubmit={handlePreviewSave} className="space-y-6 opacity-80">
        {/* Bloque General */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-5 pb-3 border-b border-slate-100 dark:border-slate-700/60">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-[#38A169]">
              <Globe className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">General</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Ajustes principales de la plataforma</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Nombre de la plataforma
              </label>
              <input
                type="text"
                value={platformName}
                onChange={(e) => setPlatformName(e.target.value)}
                className={inputClass}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Email de contacto
              </label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className={inputClass}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Idioma por defecto
              </label>
              <select
                value={defaultLang}
                onChange={(e) => setDefaultLang(e.target.value)}
                className={inputClass}
              >
                <option value="es">Español (ES)</option>
                <option value="en">English (EN)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Zona horaria
              </label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className={inputClass}
              >
                <option value="America/La_Paz">America/La_Paz (UTC-4)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Bloque Notificaciones */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-5 pb-3 border-b border-slate-100 dark:border-slate-700/60">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-[#38A169]">
              <Bell className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Notificaciones</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Alertas del sistema y avisos por correo</p>
            </div>
          </div>

          <div className="space-y-3 divide-y divide-slate-100 dark:divide-slate-700/50">
            <SwitchToggle
              label="Nuevos registros"
              description="Recibir notificación cuando un nuevo usuario o empresa se registre"
              checked={notifRegister}
              onChange={setNotifRegister}
            />
            <SwitchToggle
              label="Nuevas reseñas"
              description="Recibir notificación cuando un cliente publique una opinión"
              checked={notifReviews}
              onChange={setNotifReviews}
            />
            <SwitchToggle
              label="Reportes de contenido"
              description="Recibir aviso prioritario ante reportes de usuarios"
              checked={notifReports}
              onChange={setNotifReports}
            />
          </div>
        </div>

        {/* Bloque Seguridad */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-5 pb-3 border-b border-slate-100 dark:border-slate-700/60">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-[#38A169]">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Seguridad</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Políticas de acceso e inicio de sesión</p>
            </div>
          </div>

          <div className="space-y-3 divide-y divide-slate-100 dark:divide-slate-700/50">
            <SwitchToggle
              label="Autenticación de dos factores (2FA)"
              description="Requerir verificación 2FA para todas las cuentas administrativas"
              checked={enable2FA}
              onChange={setEnable2FA}
            />
            <SwitchToggle
              label="Sesiones concurrentes"
              description="Permitir múltiples inicios de sesión simultáneos por cuenta"
              checked={concurrentSessions}
              onChange={setConcurrentSessions}
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-slate-400 hover:bg-slate-500 text-white font-medium rounded-xl shadow-sm transition-all min-h-[44px] text-sm"
          >
            <Save className="h-5 w-5" />
            <span>Guardar (vista previa)</span>
          </button>
        </div>
      </form>
    </div>
  )
}
