import { Routes } from '@angular/router';
import { Shell } from './shell';

/** 3.55 (request 076, AC-23): the header-only app has no lazy route, so every lazy chunk is the user menu's. */
export const routes: Routes = [{ path: '', component: Shell }];
