// ログ (誰がどの画面を開いたか・どんな操作をしたか・応答時間・エラー) の型と表示名。API と画面で共有する
import { APPS, SELF_APP_ID } from './apps';

/** CloudWatch Logs のロググループ。各アプリの CDK も同じ名前で作る */
export const ACCESS_LOG_PREFIX = '/wakalabo/access/';
export const EVENTS_LOG_GROUP = '/wakalabo/events';
/** 各アプリの CDK が読む、画面のログの送り先 (POST /events の URL) */
export const EVENTS_URL_PARAM = '/wakalabo/log/events-url';
export const LOG_RETENTION_DAYS = 90;

/** 画面から送るログの種類 */
export type ClientEventKind = 'view' | 'error' | 'perf';

/** 画面から POST /events に送る 1 件 */
export interface ClientEvent {
  kind: ClientEventKind;
  /** 画面の名前 (例: ホーム、設定) */
  screen?: string;
  /** エラーの内容 (kind = error) */
  message?: string;
  /** 表示にかかった時間 (kind = perf) */
  ms?: number;
  /** 画面で起きた時刻 (UNIX ミリ秒) */
  at?: number;
}

export type LogKind = 'api' | ClientEventKind;

export interface LogRow {
  at: string;
  app: string;
  kind: LogKind;
  /** メールアドレス。ショートカットなどログインなしは「ショートカット」 */
  user: string;
  /** 操作の名前 (API) または画面の名前 */
  action: string;
  /** API のルート (例: POST /transactions) */
  route?: string;
  status?: number;
  ms?: number;
  /** エラーの内容 */
  detail?: string;
  /** 端末 (例: iPad (iOS 12.5)) */
  device?: string;
}

export interface LogSummary {
  app: string;
  requests: number;
  /** サーバーのエラー (5xx) */
  serverErrors: number;
  /** 拒否・入力の誤り (4xx) */
  clientErrors: number;
  avgMs?: number;
  p95Ms?: number;
  views: number;
  /** 画面で起きたエラー */
  screenErrors: number;
  /** この期間に操作の記録 (アクセスログのグループ) があるか */
  recorded?: boolean;
}

/** 時間ごとの件数 (グラフ用) */
export interface LogBucket {
  /** 区切りの始まり */
  start: string;
  requests: number;
  /** サーバーのエラー (5xx) と画面のエラー */
  errors: number;
}

/** 期間全体の数字 */
export interface LogTotals {
  requests: number;
  serverErrors: number;
  clientErrors: number;
  screenErrors: number;
  views: number;
  avgMs?: number;
  p95Ms?: number;
  /** 操作した人の数 */
  users: number;
}

export interface LogsResponse {
  rows: LogRow[];
  summary: LogSummary[];
  totals: LogTotals;
  timeline: LogBucket[];
  /** グラフの 1 本の幅 (分) */
  bucketMinutes: number;
  /** 絞り込みの選択肢 */
  users: { sub: string; email: string }[];
  /** 表示件数の上限に達した */
  truncated: boolean;
  /** まだログがないなどの補足 */
  note?: string;
}

export const LOG_HOURS = [1, 24, 24 * 7, 24 * 30, 24 * 90] as const;
export type LogFilterKind = 'all' | 'api' | 'view' | 'error';

/** ログに出てくるアプリ (ダッシュボード自身も含む) */
export const LOG_APPS: { id: string; name: string }[] = [{ id: SELF_APP_ID, name: 'ダッシュボード' }, ...APPS.map((a) => ({ id: a.id, name: a.name }))];

/**
 * API の操作 (API Gateway のルート) の表示名。ここにないルートは "POST /xxx" のまま出す。
 * 新しいアプリやルートを作ったら足す
 */
export const ACTION_LABELS: Record<string, Record<string, string>> = {
  [SELF_APP_ID]: {
    'GET /apps': 'アプリ一覧を表示',
    'GET /costs': 'AWS の利用料を表示',
    'PUT /me/name': '表示名を変更',
    'GET /admin/users': 'ユーザー一覧を表示',
    'POST /admin/users': 'ユーザーを追加',
    'PUT /admin/users/{username}': 'ユーザーを変更',
    'DELETE /admin/users/{username}': 'ユーザーを削除',
    'GET /admin/logs': 'ログを表示',
  },
  'smart-home': {
    'GET /devices': '機器の状態を読み込み',
    'POST /devices/{id}/command': '家電を操作',
    'GET /automations': 'オートメーションを表示',
    'POST /automations': 'オートメーションを追加',
    'PUT /automations/{id}': 'オートメーションを変更',
    'DELETE /automations/{id}': 'オートメーションを削除',
    'POST /automations/{id}/run': 'オートメーションを今すぐ実行',
  },
  kakeibo: {
    'POST /ai/analyze': 'AI 分析を依頼',
    'GET /ai/jobs/{id}': 'AI の答えを確認',
    'GET /categories': 'カテゴリーを読み込み',
    'POST /categories': 'カテゴリーを追加',
    'PUT /categories/{id}': 'カテゴリーを変更',
    'DELETE /categories/{id}': 'カテゴリーを削除',
    'GET /transactions': '明細を読み込み',
    'POST /transactions': '明細を追加',
    'PUT /transactions/{id}': '明細を変更',
    'DELETE /transactions/{id}': '明細を削除',
    'GET /rules': '自動分類のルールを読み込み',
    'POST /rules': '自動分類のルールを追加',
    'DELETE /rules/{id}': '自動分類のルールを削除',
    'GET /tokens': 'ショートカットのトークンを表示',
    'POST /tokens': 'ショートカットのトークンを発行',
    'DELETE /tokens/{id}': 'ショートカットのトークンを削除',
    'GET /push': '通知の設定を読み込み',
    'POST /push/subscriptions': '通知をオン',
    'POST /push/unsubscribe': '通知をオフ',
    'PUT /push/settings': '通知の設定を変更',
    'POST /push/test': '通知をテスト',
    'POST /mail/preview': 'カードのメールを試す',
    'GET /installments': '分割払いを表示',
    'PUT /installments/settings': '分割払いの目安を変更',
    'DELETE /installments/{id}': '分割払いを削除',
    'POST /installments/{id}/payoff': '分割払いを繰り上げ返済',
    'POST /shortcut/transactions': 'ショートカットで明細を追加',
    'GET /shortcut/categories': 'ショートカットでカテゴリーを読み込み',
    'POST /shortcut/mail': 'カードのメールから明細を追加',
  },
  waripo: {
    'GET /api/summary': '残高と記録を表示',
    'POST /api/pair': 'ペアを作成',
    'POST /api/entries': '記録を追加',
    'DELETE /api/entries/{id}': '記録を削除',
  },
  mytask: {
    'POST /ai/reflect': 'AI のふりかえりを依頼',
    'GET /ai/jobs/{id}': 'AI の答えを確認',
    'GET /tasks': 'タスクを読み込み',
    'POST /tasks': 'タスクを追加',
    'PUT /tasks/{id}': 'タスクを変更',
    'DELETE /tasks/{id}': 'タスクを削除',
    'POST /tasks/{id}/complete': 'タスクを完了',
    'POST /tasks/{id}/keep': '放置タスクを残す',
    'GET /today': '今日のタスクを表示',
    'POST /auto/battery': '電池交換のタスクを作成',
    'GET /logs': 'やったこと日記を表示',
    'DELETE /logs/{id}': 'やったこと日記を削除',
    'GET /kakeibo/categories': '家計簿のカテゴリーを読み込み',
    'GET /tokens': 'ショートカットのトークンを表示',
    'POST /tokens': 'ショートカットのトークンを発行',
    'DELETE /tokens/{id}': 'ショートカットのトークンを削除',
    'GET /shortcut/widget': 'ウィジェットを更新',
    'GET /shortcut/today': 'ショートカットで今日のタスクを読み込み',
    'POST /shortcut/tasks': 'ショートカットでタスクを追加',
    'POST /shortcut/done': 'ショートカットでタスクを完了',
  },
  'w-share': {
    'GET /me': '自分の情報を読み込み',
    'GET /users': '共有できる人を読み込み',
    'GET /spaces': '共有フォルダの一覧を表示',
    'POST /spaces': '共有フォルダを作成',
    'PUT /spaces/{id}': '共有フォルダの設定を変更',
    'DELETE /spaces/{id}': '共有フォルダを削除',
    'GET /spaces/{id}/usage': '使っている容量を表示',
    'GET /spaces/{id}/trash': 'ごみ箱を表示',
    'DELETE /spaces/{id}/trash': 'ごみ箱を空にする',
    'GET /folders/{id}': 'フォルダを開く',
    'POST /folders': 'フォルダを作成',
    'POST /uploads': 'アップロードを開始',
    'POST /uploads/{id}/complete': 'ファイルをアップロード',
    'GET /nodes/{id}': 'ファイルの詳細を表示',
    'PUT /nodes/{id}': '名前の変更・移動',
    'DELETE /nodes/{id}': 'ごみ箱に入れる',
    'POST /nodes/{id}/restore': 'ごみ箱から戻す',
    'DELETE /nodes/{id}/trash': '完全に削除',
    'GET /files/{id}/url': 'ファイルを表示・ダウンロード',
    'GET /files/{id}/versions': '版の履歴を表示',
    'POST /files/{id}/versions/{versionId}/restore': '前の版に戻す',
    'GET /files/{id}/links': '共有リンクを表示',
    'POST /files/{id}/links': '共有リンクを作成',
    'DELETE /files/{id}/links/{linkId}': '共有リンクを止める',
    'GET /search': '検索',
    'GET /public/{token}': '共有リンクを開く (ログインなし)',
  },
  'w-ticket': {
    'GET /events': 'イベントの一覧を表示',
    'POST /events': 'イベントを作る',
    'PUT /events/{id}': 'イベントを変更 (名前・スタッフ用 PIN・メール・受付中/終了)',
    'GET /events/{id}/tickets': 'イベントのチケットの一覧を表示',
    'POST /events/{id}/tickets': 'チケットを発行',
    'POST /tickets/{id}/email': 'チケットをメールで送る',
    'POST /tickets/{id}/status': '入場の状態を直す (管理画面)',
    'GET /settings': '共通設定を表示',
    'PUT /settings': '共通設定を変更 (メールの既定の送信元)',
    'POST /staff/session': 'スキャナーに PIN で入る',
    'POST /staff/checkin': '着券 (スキャナー)',
    'POST /staff/tickets': '入場の状況を表示 (スキャナーの裏メニュー)',
    'POST /staff/undo': '着券を取り消す (スキャナーの裏メニュー)',
    'GET /public/tickets/{id}': 'チケットを表示 (参加者・ログインなし)',
    'GET /public/booking/{id}': '予約ページを表示 (ログインなし)',
    'POST /public/booking/{id}': '予約してチケットを受け取る (ログインなし)',
    'GET /public/orders/{id}': '予約の内容を表示 (ログインなし)',
    'POST /public/orders/{id}/cancel': '予約をキャンセル (ログインなし)',
    'POST /public/booking/{id}/wait': 'キャンセル待ちに並ぶ (ログインなし)',
    'GET /public/waits/{id}': 'キャンセル待ちの状況を表示 (ログインなし)',
    'POST /public/waits/{id}/cancel': 'キャンセル待ちをやめる (ログインなし)',
    'POST /public/mypage/link': 'マイページのリンクをメールで送る (ログインなし)',
    'POST /public/mypage': 'マイページを開く (メールのリンク)',
  },
  // 作成者 (/trips) は W-SSO、それ以外は招待リンクで入ったメンバー (ログインなし)
  mappy: {
    'GET /trips': '作った旅行の一覧を表示',
    'POST /trips': '旅行を作成',
    'DELETE /trips/{tripId}': '旅行を削除',
    'POST /trips/{tripId}/link': '招待リンクを作り直す',
    'GET /trip': '旅行を開く (招待リンク)',
    'POST /members': 'メンバーを追加',
    'PUT /members/{id}': 'メンバーの名前を変更',
    'DELETE /members/{id}': 'メンバーを外す',
    'PUT /pins/{id}': 'ピンを立てる・変更',
    'DELETE /pins/{id}': 'ピンを削除',
    'PUT /expenses/{id}': '支出を追加・変更',
    'DELETE /expenses/{id}': '支出を削除',
    'POST /transfers': '精算を記録',
    'DELETE /transfers/{id}': '精算の記録を取り消す',
    'PUT /plans/{id}': 'しおりの予定を追加・変更',
    'DELETE /plans/{id}': 'しおりの予定を削除',
    'PUT /days': 'しおりの日程を変更',
    'GET /kakeibo': '家計簿との連携を表示',
    'PUT /kakeibo': '家計簿と連携',
    'DELETE /kakeibo': '家計簿との連携をやめる',
    'POST /kakeibo/sync': '負担分を家計簿に反映',
    'GET /me/trips': '旅行費用にできる旅行の一覧 (家計簿から)',
    'POST /me/trips/{tripId}/expenses': '家計簿の明細を旅行費用にする',
    'POST /me/restore': '旅行費用から戻す (家計簿から)',
  },
  eventor: {
    'GET /api/events': 'イベント一覧を表示',
    'POST /api/events': 'イベントを作成',
    'GET /api/events/{id}': 'イベントを表示',
    'PUT /api/events/{id}': 'イベントを保存',
    'DELETE /api/events/{id}': 'イベントを削除',
    'POST /api/events/{id}/images': '画像をアップロード',
    'PUT /api/events/{id}/edit-passcode': '編集パスコードを変更',
    'POST /api/events/{id}/renew-link': 'リンクを作り直す',
    'GET /api/p/{key}': 'イベントのページを表示',
    'POST /api/p/{key}/unlock': '隠しページの合言葉を入力',
    'POST /api/edit/{key}/open': '編集用リンクで開く',
    'PUT /api/edit/{key}': '編集用リンクで保存',
    'POST /api/edit/{key}/images': '編集用リンクで画像をアップロード',
    'POST /api/ai/draft': 'AI で下書きを依頼',
    'GET /api/ai/jobs/{id}': 'AI の答えを確認',
  },
  launcher: {
    'GET /api/layout': 'アイコンの一覧を表示',
    'PUT /api/layout': 'アイコンの並べ方を保存',
  },
};

export const actionLabel = (app: string, route: string) => ACTION_LABELS[app]?.[route] ?? route;
export const appName = (id: string) => LOG_APPS.find((a) => a.id === id)?.name ?? id;
