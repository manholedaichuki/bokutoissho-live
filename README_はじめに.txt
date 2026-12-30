「僕といっしょ」ライブカレンダー

■ ファイル
- index.html：ページ本体
- style.css：デザイン
- script.js：カレンダー表示・出演情報の読み込み

■ Googleスプレッドシートの準備
1. Googleスプレッドシートを新規作成します。
2. 1行目に次の見出しを入力します。
   日付 | ライブ名 | 時間 | 会場 | 料金 | 予約URL
3. 2行目以降に出演情報を入力します。
   日付は 2027-01-12 のような YYYY-MM-DD 形式にしてください。
4. シートの「ファイル」→「共有」→「ウェブに公開」を選択します。
5. 対象シートを選び、形式を「カンマ区切り形式（.csv）」にして公開します。
6. 表示されたCSVの公開URLをコピーします。
   ※公開したシートの内容は誰でも見られる状態になります。個人情報は入力しないでください。

■ サイトにシートを接続
1. script.js をテキストエディタで開きます。
2. 先頭付近の
   const SHEET_CSV_URL = "";
   の "" の中に、コピーしたCSVのURLを貼り付けます。
3. 保存してGitHubにアップロードし直します。
以降、スプレッドシートに予定を追加・変更すると、サイトのカレンダーにも反映されます。

■ GitHub Pagesで無料公開
1. GitHubにログインし、右上の「＋」→「New repository」を選択。
2. Repository name を bokuto-issho-live などにする。
3. Public を選び、「Create repository」。
4. 「Add file」→「Upload files」から index.html / style.css / script.js をアップロードして Commit changes。
5. リポジトリの Settings → Pages を開く。
6. Source を「Deploy from a branch」、Branch を「main」、フォルダを「/(root)」にして Save。
7. 数分後、https://ユーザー名.github.io/bokuto-issho-live/ の形式で公開されます。

■ カレンダーの使い方
- 左右の矢印で月を切り替えます。
- 出演予定がある日は青い丸の日付と「○件の出演」が表示されます。
- 予定がある日をクリックすると詳細ウィンドウが開きます。
- 予約URLが入力されていれば、詳細ウィンドウから予約ページへ移動できます。
- 公開前に script.js 内のサンプル出演情報を実際の予定に差し替えてください。
