export type CoinTxType =
  | 'DAILY_REWARD'
  | 'PACKAGE_UNLOCK'
  | 'BATTLE_WIN'
  | 'COIN_PURCHASE'
  | 'BONUS'
  | 'EXAM_REWARD'
  | 'BATTLE_ENTRY'
  | 'BATTLE_REFUND'
  | 'CONTEST_ENTRY'
  | 'CONTEST_PRIZE'
  | 'CONTEST_REFUND'
  | 'ADJUSTMENT'
  | 'WELCOME_BONUS'
  | 'OPENING_BALANCE'
  | 'LEVEL_REWARD'

export const COIN_TX_LABEL: Record<CoinTxType, string> = {
  DAILY_REWARD: 'Daily reward',
  PACKAGE_UNLOCK: 'Package unlock',
  BATTLE_WIN: 'Battle win',
  COIN_PURCHASE: 'Coin purchase',
  BONUS: 'Quiz reward',
  EXAM_REWARD: 'Exam reward',
  BATTLE_ENTRY: 'Battle entry',
  BATTLE_REFUND: 'Battle refund',
  CONTEST_ENTRY: 'Contest entry',
  CONTEST_PRIZE: 'Contest prize',
  CONTEST_REFUND: 'Contest refund',
  ADJUSTMENT: 'Manual adjustment',
  WELCOME_BONUS: 'Welcome bonus',
  OPENING_BALANCE: 'Opening balance',
  LEVEL_REWARD: 'Journey level reward',
}

export const txLabel = (t: string) => COIN_TX_LABEL[t as CoinTxType] ?? t

export interface CoinTransaction {
  id: string
  user_id: string
  user: { id: string; name: string | null; email: string | null }
  amount: number
  type: CoinTxType
  description: string
  idempotency_key: string | null
  created_at: string
}

export interface TransactionListParams {
  page: number
  limit: number
  userId?: string
  type?: CoinTxType
  direction?: 'in' | 'out'
  search?: string
  from?: string
  to?: string
}

export interface LedgerSummary {
  days: number
  issued: number
  spent: number
  net: number
  coins_in_circulation: number
  wallets: number
  by_type: { type: CoinTxType; issued: number; spent: number; count: number }[]
  per_day: { day: string; issued: number; spent: number }[]
}

export interface ReconciliationRow {
  user_id: string
  name: string | null
  email: string | null
  balance: number
  ledger: number
  difference: number
}

export interface UserWallet {
  user: { id: string; name: string; email: string }
  has_wallet: boolean
  balance: number
  ledger: number
  difference: number
  total_earnings: number
  by_type: { type: CoinTxType; total: number; count: number }[]
  recent: CoinTransaction[]
}

export interface AdjustPayload {
  amount: number
  reason: string
  request_id: string
}
