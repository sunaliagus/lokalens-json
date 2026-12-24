export interface Issue {
  path: string
  code: 'type' | 'extra' | 'missing' | 'empty' | 'lost-token' | 'new-token' | 'lost-tag' | 'new-tag'
  severity: 'warning' | 'error'
  message: string
}
export interface Report {
  locale: string
  checked: number
  errors: number
  warnings: number
  issues: Issue[]
}
/** Audit JSON text. Throws for invalid input. Defaults to Indonesian and plural adaptation. */
export function audit(source: string, target: string, locale?: string, plural?: boolean): Report
