import {
  AuthenticationResult,
  PublicClientApplication,
} from '@azure/msal-browser';

import { EnvironmentType } from 'src/atoms/enums/Environment';

const OPTIONAL_ENV_VARIABLES = [
  'IS_MOCK',
  'ALLOWED_PARENT_DOMAINS',
  'SERVICE_NOW_CONFIGURATION_ITEM',
  'API_CLIENT_ID',
  'REDIRECT_URI',
];

interface EnvVariables {
  CLIENT_ID: string;
  NAME: string;
  API_URL: string;
  API_SCOPE: string;
  API_CLIENT_ID: string;
  ENVIRONMENT_NAME: string;
  SERVICE_NOW_CONFIGURATION_ITEM: string;
  ALLOWED_PARENT_DOMAINS: string;
  REDIRECT_URI: string;
}

declare const window: { _env_: EnvVariables | undefined } & Window;

const getConfig = (param: keyof EnvVariables) => {
  if (!window._env_) {
    return '';
  }
  if (
    window._env_[param] === undefined &&
    !OPTIONAL_ENV_VARIABLES.includes(param)
  ) {
    throw new Error('Missing required environment variable: ' + param);
  }
  return window._env_[param];
};

const getAppName = (appName: string | undefined): string => {
  if (!appName) {
    return getConfig('NAME');
  }
  return appName;
};

const getClientId = (clientId: string | undefined): string => {
  if (!clientId) {
    return getConfig('CLIENT_ID');
  }
  return clientId;
};

const getApiUrl = (apiUrl: string | undefined): string => {
  if (!apiUrl) {
    return getConfig('API_URL');
  }
  return apiUrl;
};

const getApiScope = (apiScope: string | undefined): string => {
  if (!apiScope) {
    return getConfig('API_SCOPE');
  }
  return apiScope;
};
const getApiClientId = (apiClientId: string | undefined): string => {
  if (!apiClientId) {
    return getConfig('API_CLIENT_ID');
  }
  return apiClientId;
};

const getEnvironmentName = (
  environmentName: string | EnvironmentType | undefined
): EnvironmentType => {
  if (!environmentName) {
    return getConfig('ENVIRONMENT_NAME') as EnvironmentType;
  }
  return environmentName as EnvironmentType;
};

const getServiceNowConfigurationItem = (
  configurationItem: string | undefined
): string => {
  if (!configurationItem) {
    return getConfig('SERVICE_NOW_CONFIGURATION_ITEM');
  }
  return configurationItem;
};

const getIsMock = (isMock: string | undefined): boolean => {
  if (isMock === undefined) {
    return false;
  }
  return isMock === 'true';
};

// MSAL v5 requires redirectUri to point at a redirect bridge page registered in Entra
const getRedirectUri = (redirectUri: string | undefined): string => {
  if (redirectUri) return redirectUri;
  return getConfig('REDIRECT_URI') || `${window.location.origin}/auth.html`;
};

const getMockRoles = (mockedRoles: string | undefined): string[] => {
  if (mockedRoles === undefined) {
    return ['admin'];
  }
  return JSON.parse(mockedRoles) as string[];
};

const DEFAULT_MOCK_AUTH_DELAY = 1000;

const getMockAuthDelay = (mockAuthDelay: string | undefined): number => {
  if (mockAuthDelay === undefined) {
    return DEFAULT_MOCK_AUTH_DELAY;
  }
  const delay = Number(mockAuthDelay);
  return Number.isFinite(delay) && delay >= 0 ? delay : DEFAULT_MOCK_AUTH_DELAY;
};

const getAllowedParentDomains = (
  parentDomains: string | undefined
): string[] => {
  if (!parentDomains) {
    return getConfig('ALLOWED_PARENT_DOMAINS')?.split(';') || [];
  }
  return parentDomains.split(';');
};

const getMockUserPhoto = (
  isMockingUserPhoto: string | undefined
): string | undefined => {
  if (isMockingUserPhoto === undefined) {
    return undefined;
  }

  return 'https://avatars.githubusercontent.com/u/97165289'; // IMG from faker.image.avatar
};
function getPortalWithoutLocalhost() {
  let environmentName: EnvironmentType | undefined = import.meta.env
    .VITE_ENVIRONMENT_NAME as EnvironmentType;
  if (!environmentName) {
    environmentName = getConfig('ENVIRONMENT_NAME') as EnvironmentType;
  }

  if (environmentName === EnvironmentType.PRODUCTION) {
    return 'https://jsembark.equinor.com';
  }

  const environmentNameWithoutLocalHost =
    environmentName === EnvironmentType.LOCALHOST
      ? EnvironmentType.DEVELOP
      : environmentName;

  return `https://client-amplify-portal-${environmentNameWithoutLocalHost}.radix.equinor.com`;
}

const PORTAL_URL_WITHOUT_LOCALHOST = getPortalWithoutLocalhost();

const GRAPH_ENDPOINTS = {
  PHOTO: 'https://graph.microsoft.com/v1.0/me/photos/96x96/$value',
};

const fetchMsGraph = (url: string, accessToken: string) => {
  return fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};

const GRAPH_SCOPES = {
  OPENID: 'openid',
  PROFILE: 'profile',
  USER_READ: 'User.Read',
};

const GRAPH_REQUESTS_LOGIN = {
  scopes: [GRAPH_SCOPES.OPENID, GRAPH_SCOPES.PROFILE, GRAPH_SCOPES.USER_READ],
};

const GRAPH_REQUESTS_PHOTO = {
  scopes: [GRAPH_SCOPES.USER_READ],
};

const GRAPH_REQUESTS_BACKEND = (apiScope: string) => ({
  scopes: [apiScope],
});

const isInIframe = (): boolean => {
  return window.self !== window.top;
};

const msalApp = new PublicClientApplication({
  auth: {
    clientId: getClientId(import.meta.env.VITE_CLIENT_ID),
    authority: 'https://login.microsoftonline.com/StatoilSRM.onmicrosoft.com/',
    redirectUri: getRedirectUri(import.meta.env.VITE_REDIRECT_URI),
  },
  cache: {
    cacheLocation: 'localStorage',
  },
});

// MSAL v5 no longer emits SSO-specific events (ssoSilent shares ACQUIRE_TOKEN events
// with regular silent token calls), so observe SSO on the singleton itself. This also
// covers SSO started by the msal-react authentication hook.
let pendingSso = 0;
const ssoListeners = new Set<() => void>();
// Reference-counted so overlapping calls reusing a caller-supplied correlationId stay tracked
const ssoCorrelationIds = new Map<string, number>();
export const getPendingSso = () => pendingSso;
export const subscribePendingSso = (listener: () => void) => {
  ssoListeners.add(listener);
  return () => {
    ssoListeners.delete(listener);
  };
};
// Lets event callbacks tell an SSO result apart from a regular silent token result
export const isSsoResult = (result: AuthenticationResult) =>
  ssoCorrelationIds.has(result.correlationId);
const notifySsoListeners = () => ssoListeners.forEach((listener) => listener());
const ssoSilent = msalApp.ssoSilent.bind(msalApp);
msalApp.ssoSilent = async (request) => {
  const correlationId = request.correlationId ?? crypto.randomUUID();
  ssoCorrelationIds.set(
    correlationId,
    (ssoCorrelationIds.get(correlationId) ?? 0) + 1
  );
  pendingSso += 1;
  notifySsoListeners();
  try {
    return await ssoSilent({ ...request, correlationId });
  } finally {
    const remaining = (ssoCorrelationIds.get(correlationId) ?? 1) - 1;
    if (remaining > 0) ssoCorrelationIds.set(correlationId, remaining);
    else ssoCorrelationIds.delete(correlationId);
    pendingSso = Math.max(0, pendingSso - 1);
    notifySsoListeners();
  }
};

const allowedParentDomains = getAllowedParentDomains(
  import.meta.env.ALLOWED_PARENT_DOMAINS
);

// This code is needed to be able to embed our FE into another FE
// Msal documentation here:
// https://github.com/AzureAD/microsoft-authentication-library-for-js/blob/dev/lib/msal-browser/docs/iframe-usage.md#:%7E:text=Using%20MSAL%20in%20iframed%20apps%20By%20default%2C%20MSAL,redirect%20APIs%20for%20user%20interaction%20with%20the%20IdP%3A
window.addEventListener('message', async (event: MessageEvent) => {
  // Check that the origin is allowed
  if (allowedParentDomains.includes(event.origin)) {
    // TODO: type check sid
    const sid = event.data;
    if (sid) {
      try {
        await msalApp.initialize();
        await msalApp.ssoSilent({ sid });
        console.log('postMessage successfully logged in user!');
      } catch (error) {
        console.error('Something went wrong with postMessage');
        console.error(error);
      }
    }
  }
});

const getToken = async () => {
  if (getIsMock(import.meta.env.VITE_IS_MOCK)) return '';

  const activeAccount = msalApp.getActiveAccount(); // This will only return a non-null value if you have logic somewhere else that calls the setActiveAccount API
  const accounts = msalApp.getAllAccounts();

  if (!activeAccount && accounts.length === 0) {
    /*
     * User is not signed in. Throw error or wait for user to login.
     * Do not attempt to log a user in outside of the context of MsalProvider
     */
    return '';
  }

  const authResult = await msalApp.acquireTokenSilent(
    GRAPH_REQUESTS_BACKEND(getApiScope(import.meta.env.VITE_API_SCOPE))
  );

  return authResult.accessToken;
};

const isReaderOnly = (roles: string[] | undefined) => {
  if (roles) {
    const enrolledToWriterRole = roles.some((r) => r.includes('WRITE'));
    return !enrolledToWriterRole;
  } else {
    return true;
  }
};

export const auth = {
  fetchMsGraph,
  GRAPH_SCOPES,
  GRAPH_REQUESTS_LOGIN,
  GRAPH_REQUESTS_PHOTO,
  GRAPH_REQUESTS_BACKEND,
  GRAPH_ENDPOINTS,
  msalApp,
  getToken,
  isReaderOnly,
  isInIframe,
};

export const environment = {
  getConfig,
  getAppName,
  getClientId,
  getApiUrl,
  getApiScope,
  getApiClientId,
  getEnvironmentName,
  getIsMock,
  getMockUserPhoto,
  getMockRoles,
  getMockAuthDelay,
  getServiceNowConfigurationItem,
  PORTAL_URL_WITHOUT_LOCALHOST,
};
