# 動作環境

- M1 mac

# Arduino IDE

```sh
brew install --cask arduino-ide
```

# 日本語設定

File > Preferences > Language

# ツール

- ツール > ボード > Arduino UNO
- ツール > ポート

# Lチカ

```c
int led = 7;

void setup() {
  pinMode(led, OUTPUT);
}

void loop() {
  digitalWrite(led, HIGH);
  delay(1000);

  digitalWrite(led, LOW);
  delay(1000);
}
```

# Firmata

ファイル > スケッチの例 > Firmata > StandardFirmata

# Johnny-five

```sh
npm init -y
npm install typescript ts-node
npm install johnny-five @types/johnny-five
npx tsc --init
```

## ts 1295

ECMAScript のインポートとエクスポートは、CommonJS ファイルの 'verbatimModuleSyntax' の下に書き込むことができません。最も近い 'package.json' の 'type' フィールドを調整してこのファイルを ECMAScript モジュールにするか、TypeScript で 'verbatimModuleSyntax'、'module'、'moduleResolution' の設定を調整します。ts(1295)

と出る場合

-> package.json

```json
{
  "type": "module",
}
```

-> tsconfig.json

```json
{
  "module": "NodeNext",
}
```

## Lチカ

```ts
import five from 'johnny-five';

const board = new five.Board();
const led = 7;

board.on('ready', () => {
  const led = new five.Led(led);
  led.blink(500);
});
```

windowsだとBoardにポート指定する必要あり

```ts
const board = new five.Board({ port: /** %ポート番号% */ });
```

ポート番号はArduino IDEの『ツール→シリアルポート』から確認できる
例えばシリアルポートが COM1 であれば下記のようになる

```ts
const board = new five.Board({ port: 'COM1' });
```

# httpサーバー

Expressでhttpサーバーを作ってフルカラーLEDを制御

```sh
npm i express @types/express zod
```

## 実装

`app.ts` 参照

## 実行

```sh
npx ts-node app.ts
```

## curl

```sh
# 赤
curl -X POST http://localhost:3000/on \
  -H "Content-Type: application/json" \
  -d '{"red":255,"green":0,"blue":0}'
# 緑
curl -X POST http://localhost:3000/on \
  -H "Content-Type: application/json" \
  -d '{"red":0,"green":255,"blue":0}'
# 青
curl -X POST http://localhost:3000/on \
  -H "Content-Type: application/json" \
  -d '{"red":0,"green":0,"blue":255}'
# 消灯
curl -X POST http://localhost:3000/off
```

# 画面

下記プロンプトで出力されたHTMLを、 `public/index.html` に貼り付ける

## プロンプト

以下の仕様を満たす、ArduinoのRGB LEDをブラウザから操作するHTMLを作成してください。

## 出力条件

* HTML、CSS、JavaScriptを1つのHTMLファイルにまとめる
* 外部ライブラリやフレームワークは使用しない
* 通信にはブラウザ標準の`fetch API`を使用する
* コードは省略せず、完成したHTML全文だけを出力する

## 画面仕様

Arduinoに接続されたRGB LEDを操作する画面を作成する。

画面には以下を配置する。

* Redの値を指定する入力欄
* Greenの値を指定する入力欄
* Blueの値を指定する入力欄
* 各値は0〜255の整数
* RGB値を視覚的に確認できるカラープレビュー
* 「点灯」ボタン
* 「消灯」ボタン
* APIの実行結果やエラーを表示するメッセージ欄

入力方法は、数値入力欄またはレンジスライダーのどちらか一方でよい。

初期値は以下とする。

* Red: 255
* Green: 255
* Blue: 255

## API仕様

APIサーバーは同一オリジンから配信される

### LEDを点灯する

以下のエンドポイントへPOSTする。

```text
POST /on
```

リクエストヘッダー:

```text
Content-Type: application/json
```

リクエストボディ:

```json
{
  "red": 255,
  "green": 128,
  "blue": 0
}
```

成功時のレスポンス例:

```json
{
  "ok": true,
  "color": {
    "red": 255,
    "green": 128,
    "blue": 0
  }
}
```

Arduinoが準備できていない場合は、HTTPステータス503と以下のJSONが返る。

```json
{
  "error": "Arduino is not ready"
}
```

RGB値が不正な場合は、HTTPステータス400と以下のJSONが返る。

```json
{
  "error": "red, green, blue must be integers between 0 and 255"
}
```

### LEDを消灯する

以下のエンドポイントへPOSTする。

```text
POST /off
```

リクエストボディは不要。

成功時のレスポンス:

```json
{
  "ok": true
}
```

## JavaScriptの実装条件

* 「点灯」ボタンを押したら、入力されたRGB値を数値に変換して`/on`へ送信する
* RGB値が0〜255の整数であることを送信前にも確認する
* 「消灯」ボタンを押したら、`/off`へPOSTする
* `response.ok`を確認する
* エラーレスポンスのJSONに`error`が含まれている場合は、その内容を画面に表示する
* 通信エラーが発生した場合も画面にエラーを表示する
* API実行中はボタンを一時的に無効化する
* `fetch`処理には`async/await`を使用する
* HTMLの要素取得には`document.getElementById`を使用する
* コードを読みやすくするため、API呼び出し処理は関数として分離する

## 実行

```sh
npx ts-node app.ts
```

`http://localhost:3000/` にアクセス

## スマホから操作

IPアドレスを調べる

```sh
# mac
ipconfig getifaddr en0
# windows
ipconfig
```

スマホからアクセス

`http://{IPアドレス}:3000`
