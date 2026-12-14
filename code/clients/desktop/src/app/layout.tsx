import '@sellgar/kit/inter.css';
import '@sellgar/kit/geologica.css';
import '@sellgar/kit/theme.css';
import '../styles/global.css';

import React from 'react';

export default function RootLayout({ children }: React.PropsWithChildren) {
  return (
    <html lang="ru" data-theme="light">
      <body>{children}</body>
    </html>
  );
}
