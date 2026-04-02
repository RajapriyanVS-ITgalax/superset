import { embedDashboard } from '@superset-ui/embedded-sdk';
import { Injector } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import {
  type SupersetEmbedWidgetOptions,
  type SupersetTokenEndpointOptions,
  type SupersetTokenPayload,
} from './models';

export * from './models';

let supersetInjector: Injector | null = null;

export function initSupersetWidget(injector: Injector): void {
  supersetInjector = injector;
}

function createSupersetTokenProvider(options: SupersetTokenEndpointOptions) {
  const endpointOptions: SupersetTokenEndpointOptions = {
    method: 'POST',
    ...options,
  };

  return async (dashboardId: string): Promise<SupersetTokenPayload> => {
    const normalizedDashboardId = dashboardId?.trim();
    if (!normalizedDashboardId) {
      throw new Error('dashboardId is required.');
    }

    const method = endpointOptions.method ?? 'POST';
    const body = { dashboardId: normalizedDashboardId };

    const response = endpointOptions.executeRequest
      ? await endpointOptions.executeRequest({
          url: endpointOptions.endpoint,
          method,
          body,
          headers: endpointOptions.defaultHeaders,
        })
      : await executeWithFetch(endpointOptions.endpoint, method, body, endpointOptions.defaultHeaders);

    const mappedPayload = mapDefaultTokenPayload(response);

    validateTokenPayload(mappedPayload);
    return mappedPayload;
  };
}

export async function renderSupersetEmbedWidget(options: SupersetEmbedWidgetOptions): Promise<void> {
  const dashboardId = options.dashboardId?.trim();
  if (!dashboardId) {
    throw new Error('dashboardId is required.');
  }

  // Only call token endpoint; backend resolves all restrictions with token-level RLS.
  const provider = resolveTokenProvider(options.tokenEndpoint);
  const payload = await provider(dashboardId);

  validateTokenPayload(payload);

  options.mountPoint.innerHTML = '';

  const dashboardUiConfig: {
    hideTitle: boolean;
    hideTab: boolean;
    hideChartControls: boolean;
  } = {
    hideTitle: payload.dashboardUiConfig?.hideTitle ?? options.hideTitle ?? true,
    hideTab: payload.dashboardUiConfig?.hideTab ?? options.hideTab ?? true,
    hideChartControls: payload.dashboardUiConfig?.hideChartControls ?? options.hideChartControls ?? true,
  };

  await embedDashboard({
    id: payload.id,
    supersetDomain: payload.supersetDomain,
    mountPoint: options.mountPoint,
    fetchGuestToken: async () => payload.token,
    dashboardUiConfig,
    referrerPolicy: options.referrerPolicy ?? 'strict-origin-when-cross-origin',
  });
}

function resolveTokenProvider(tokenEndpoint?: SupersetTokenEndpointOptions) {
  if (!tokenEndpoint) {
    throw new Error('Token configuration is missing. Configure token endpoint first.');
  }

  return createSupersetTokenProvider(tokenEndpoint);
}

function validateTokenPayload(payload: SupersetTokenPayload): void {
  if (!payload?.token || !payload?.id || !payload?.supersetDomain) {
    throw new Error('Invalid token payload. token, id and supersetDomain are required.');
  }
}

async function executeWithFetch(
  url: string,
  method: 'GET' | 'POST',
  body: { dashboardId: string },
  _headers?: Record<string, string>
): Promise<unknown> {
  if (!supersetInjector) {
    throw new Error(
      '@itg/superset-embed-widget: call initSupersetWidget(injector) in APP_INITIALIZER before using the widget.'
    );
  }

  const http = supersetInjector.get(HttpClient);

  if (method === 'POST') {
    return firstValueFrom(http.post<unknown>(url, body));
  }

  return firstValueFrom(http.get<unknown>(url));
}

function mapDefaultTokenPayload(response: any): SupersetTokenPayload {
  const payloadUiConfig = response?.dashboardUiConfig || response?.DashboardUiConfig;

  return {
    id: response?.id || response?.Id || response?.dashboardId || response?.DashboardId || '',
    supersetDomain:
      response?.supersetDomain || response?.SupersetDomain || response?.embedUrl || response?.EmbedUrl || '',
    token: response?.token || response?.Token || response?.guestToken || response?.GuestToken || '',
    dashboardUiConfig: payloadUiConfig
      ? {
          hideTitle: payloadUiConfig.hideTitle ?? payloadUiConfig.HideTitle,
          hideTab: payloadUiConfig.hideTab ?? payloadUiConfig.HideTab,
          hideChartControls: payloadUiConfig.hideChartControls ?? payloadUiConfig.HideChartControls,
        }
      : undefined,
  };
}
