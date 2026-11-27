import { createRoot } from 'react-dom/client';
import { StoreProvider } from '@/store';
import { FirebaseProvider } from '@/store/firebase';
import '@/styles/globals.scss';

const root = document.getElementById('root');

if (root) {
  void import('@/app/page').then(({ default: MainPage }) => {
    createRoot(root).render(
      <StoreProvider>
        <FirebaseProvider>
          <MainPage />
        </FirebaseProvider>
      </StoreProvider>,
    );
  });
}
