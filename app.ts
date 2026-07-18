import five from 'johnny-five';
import express from 'express';
import path from 'node:path';
import { z } from 'zod';

const LedPin = {
  red: 11,
  green: 5,
  blue: 3,
} as const;

const PORT = 3000;

const board = new five.Board();

const app = express();
app.use(express.json());
app.use(express.static(path.join(process.cwd(), 'public')));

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
