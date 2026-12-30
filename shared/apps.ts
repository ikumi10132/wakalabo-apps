// 管理しているアプリの一覧。新しいアプリを作ったらここに足してデプロイする。
// - infra: 共通ログイン用のアプリ クライアントと、利用者を絞るグループ (app-<id>) を作る
// - api: ダッシュボードに出す一覧と、利用料のアプリ別集計 (AWS リソースの app タグ) に使う

export interface AppDef {
  /** 英小文字とハイフン。AWS リソースの app タグ、Cognito のグループ名 (app-<id>) にも使う */
  id: string;
  name: string;
  description: string;
  /** 絵文字 1 文字 */
  icon: string;
  url: string;
  /** 前に使っていたアドレス (古い端末のブックマーク用)。W-SSO のログイン後に戻ってよい先に入れる */
  oldUrls?: string[];
  /** GitHub の owner/repo */
  repo?: string;
  /** CloudFormation のスタック名 */
  stack?: string;
}

export const REGION = 'ap-southeast-2';

export const APPS: AppDef[] = [
  {
    id: 'smart-home',
    name: 'おうちダッシュボード',
    description: 'SwitchBot と Nature Remo の家電を操作',
    icon: '🏠',
    url: 'https://ouchi.wakalabo.net',
    oldUrls: ['https://d16ascn5rqjdeo.cloudfront.net'],
    repo: 'ikumi10132/smart-home-dashboard',
    stack: 'SmartHomeDashboard',
  },
  {
    id: 'kakeibo',
    name: 'MyKakeibo!',
    description: 'Apple Pay で払うと自動で記録される家計簿アプリ',
    icon: '💴',
    url: 'https://kakeibo.wakalabo.net',
    repo: 'ikumi10132/kakeibo',
    stack: 'Kakeibo',
  },
  {
    id: 'waripo',
    name: 'waripo',
    description: '2 人の割り勘と貸し借りの精算。家計簿と連動',
    icon: '🤝',
    url: 'https://waripo.wakalabo.net',
    repo: 'ikumi10132/waripo',
    stack: 'Waripo',
  },
  {
    id: 'mytask',
    name: 'MyTask!',
    description: '前回から何日・家計簿連携つきのタスク管理',
    icon: '✅',
    url: 'https://mytask.wakalabo.net',
    repo: 'ikumi10132/mytask',
    stack: 'MyTask',
  },
  {
    id: 'w-share',
    name: 'W-share',
    description: 'フォルダごとに相手を決めて共有できるファイル置き場',
    icon: '📁',
    url: 'https://w-share.wakalabo.net',
    repo: 'ikumi10132/w-share',
    stack: 'WShare',
  },
  {
    id: 'w-ticket',
    name: 'W-ticket',
    description: 'QR コードの電子チケットを発行し、入場ゲートで着券する',
    icon: '🎫',
    url: 'https://w-ticket.wakalabo.net',
    repo: 'ikumi10132/w-ticket',
    stack: 'WTicket',
  },
  {
    id: 'mappy',
    name: 'mappy',
    description: '旅行の割り勘と、行った場所を地図にピンで残す',
    icon: '🗺️',
    url: 'https://mappy.wakalabo.net',
    repo: 'ikumi10132/mappy',
    stack: 'Mappy',
  },
  {
    id: 'eventor',
    name: 'eventor',
    description: 'イベントのページを作る。合言葉で開く隠しページつき',
    icon: '🎉',
    url: 'https://eventor.wakalabo.net',
    repo: 'ikumi10132/eventor',
    stack: 'Eventor',
  },
  {
    id: 'launcher',
    name: 'launcher',
    description: 'よく使うアプリとサイトを並べて、ワンタップで開く',
    icon: '🚀',
    url: 'https://launcher.wakalabo.net',
    repo: 'ikumi10132/launcher',
    stack: 'Launcher',
  },
  {
    id: 'games',
    name: 'games',
    description: 'ブラウザで遊べるゲーム置き場。ログインなしで遊べる',
    icon: '🎮',
    url: 'https://games.wakalabo.net',
    repo: 'ikumi10132/games',
    stack: 'Games',
  },
];

/** このダッシュボード自身 (利用料の集計にだけ使う) */
export const SELF_APP_ID = 'wakalabo-apps';

export const appGroup = (id: string) => `app-${id}`;
export const ADMIN_GROUP = 'admin';
