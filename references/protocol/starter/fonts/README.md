# fonts/

Drop two files here and uncomment the `@font-face` block at the top of `style.css`:

```
fonts/display.woff2    the display and body face
fonts/mono.woff2       the label and number face
```

Source them properly:

- **Open source:** Archivo, Instrument Sans, Geist, Space Grotesk, Figtree, Manrope,
  Instrument Serif, JetBrains Mono, Geist Mono. All are on Google Fonts, and all can be
  downloaded and self-hosted, which is what 82% of the font census does.
- **Licensed:** PP Neue Montreal, Suisse Int'l, Founders Grotesk, Söhne, ABC Diatype,
  GT Alpina. These cost money. Do not ship a "trial" cut of a paid face.

Subset to latin, keep each file under 60 KB, and set `font-display: swap`.

Never leave `font-family: system-ui` as the only stack. The default system face is the
strongest tell of a generated page.
