import type { ApiClient } from '../types';
import { restApi } from './client';
import { mockApi } from './mockClient';

const useMocks = import.meta.env.VITE_USE_MOCKS === 'true';

export const api: ApiClient = useMocks ? mockApi : restApi;
export const isMockMode = useMocks;
