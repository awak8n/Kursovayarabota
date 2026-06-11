export function LoadingState({ error }: { error?: string | null }) {
  if (error) {
    return <div className="state state-error">{error}</div>;
  }

  return <div className="state">Загрузка данных...</div>;
}
