# Accessibility Standards

- **Reduced Motion:** `client/src/index.css` includes `@media (prefers-reduced-motion: reduce)` to disable animations when requested by the OS.
- **Keyboard Navigation:** All buttons, links, form inputs, and `Ctrl+Enter` / `Cmd+Enter` IDE execution shortcuts are keyboard-accessible.
- **Video Captions & Transcripts:** `AnimatedVideoPlayer.tsx` provides toggleable subtitles and a full expandable transcript.
- **Color Contrast:** High-contrast `#F8FAFC` / `#CBD5E1` text on deep `#090D1F` / `#101633` cosmic backgrounds.
