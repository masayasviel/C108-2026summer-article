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

```ts
import five from 'johnny-five';
import express from 'express';
import { z } from 'zod';

const LedPin = {
  red: /** PIN */,
  green: /** PIN */,
  blue: /** PIN */,
} as const;

const PORT = 3000;

const board = new five.Board();

const app = express();
app.use(express.json());

let rgbLed: five.Led.RGB | null = null;

board.on('ready', () => {
  rgbLed = new five.Led.RGB({ pins: LedPin });
});

const rgbSchema = z.object({
  red: z.number().int().min(0).max(255),
  green: z.number().int().min(0).max(255),
  blue: z.number().int().min(0).max(255),
});

const rgbToHex = ({ red, green, blue }: {red: number, green: number, blue: number}): string => {
  const toHex = (value: number) => Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, "0");

  return `${toHex(red)}${toHex(green)}${toHex(blue)}`;
};

app.post('/on', (req, res) => {
  if (!rgbLed) {
    return res.status(503).json({
      error: 'Arduino is not ready',
    });
  }

  const result = rgbSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      error: 'red, green, blue must be integers between 0 and 255',
    });
  }

  const {red, green, blue} = result.data;

  rgbLed.color(rgbToHex({red, green, blue}));

  res.status(200).json({
    ok: true,
    color: { red, green, blue },
  });
});

app.post('/off', (_req, res) => {
  if (!rgbLed) {
    return res.status(503).json({
      error: 'Arduino is not ready',
    });
  }

  rgbLed.off();

  res.status(200).json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`running http://localhost:${PORT}`);
});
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
