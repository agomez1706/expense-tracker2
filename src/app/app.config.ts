import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAnimations } from '@angular/platform-browser/animations';
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { provideFirebaseApp } from '@angular/fire/app';
import { provideFirestore } from '@angular/fire/firestore';
import { provideAuth } from '@angular/fire/auth';
import { routes } from './app.routes';

const firebaseConfig = {
    apiKey: "AIzaSyDTAkqchnJIGTGh9QWO8mecvUX8pZ1cvpg",
    authDomain: "expense-tracker-v2-70a97.firebaseapp.com",
    projectId: "expense-tracker-v2-70a97",
    storageBucket: "expense-tracker-v2-70a97.firebasestorage.app",
    messagingSenderId: "508395491289",
    appId: "1:508395491289:web:3550699d80f8bff4be13c8"
};

const app = initializeApp(firebaseConfig);

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideAnimations(),
    provideFirebaseApp(() => app),
    provideAuth(() => getAuth(app)),
    provideFirestore(() => getFirestore(app)),
  ]
};