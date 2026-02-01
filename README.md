# Wipro Smart Lights Custom Control

Control your Wipro smart lights with custom modes and scripts.

## Setup

```bash
npm install
cp .env.example .env
```

## Scripts

- `npm run discover` - Scan network for Wipro devices
- `npm run start` - Run control CLI
- `npm run dev` - Start web server for remote control

## Next Steps

1. Connect your iPhone via Lightning cable
2. Run network discovery to find your light's IP
3. Create custom light modes in `src/modes/`
