interface Props {
  open: boolean
  onClose: () => void
}

export default function SettingsPanel({ open, onClose }: Props) {
  if (!open) return null

  return (
    <div className="settings-overlay" role="dialog" aria-modal="true" aria-labelledby="settings-title">
      <div className="settings-panel">
        <header className="settings-panel__head">
          <h2 id="settings-title">Настройки</h2>
          <button type="button" className="btn icon" onClick={onClose} aria-label="Закрыть">
            ×
          </button>
        </header>
        <div className="settings-panel__body">
          <p>
            Токен и ключи GigaChat задаются через переменные окружения (см. README). На продакшене
            используйте переменные в панели хостинга, не коммитьте секреты.
          </p>
          <ul className="settings-list">
            <li>
              <code>GIGACHAT_ACCESS_TOKEN</code> или OAuth-пара на сервере
            </li>
            <li>
              <code>VITE_API_BASE_URL</code> — пусто, если API на том же домене
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}
