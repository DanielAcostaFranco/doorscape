import type { Metadata } from 'next';
import { Soundtrack } from '@/components/Soundtrack';
import { DEFAULT_HUD_STYLE, HUD_STYLE_SCRIPT } from '@/components/HudStyle';
import { SceneFade } from '@/components/SceneFade';
import './globals.css';
import './hud-themes.css';

export const metadata: Metadata = {
  title: 'DoorScape',
  description: 'A collaborative 3D escape-room adventure.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-hud={DEFAULT_HUD_STYLE} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: HUD_STYLE_SCRIPT }} />
      </head>
      <body>
        <Soundtrack />
        {children}
        <SceneFade />
      </body>
    </html>
  );
}
