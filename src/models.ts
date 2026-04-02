export interface SupersetTokenPayload {
  id: string;
  supersetDomain: string;
  token: string;
  dashboardUiConfig?: SupersetDashboardUiConfig;
}

export interface SupersetDashboardUiConfig {
  hideTitle?: boolean;
  hideTab?: boolean;
  hideChartControls?: boolean;
}

export interface SupersetTokenRequest {
  url: string;
  method: 'GET' | 'POST';
  body: { dashboardId: string };
  headers?: Record<string, string>;
}

export interface SupersetTokenEndpointOptions {
  endpoint: string;
  method?: 'GET' | 'POST';
  defaultHeaders?: Record<string, string>;
  executeRequest?: (request: SupersetTokenRequest) => Promise<unknown>;
}

export interface SupersetEmbedWidgetOptions {
  mountPoint: HTMLElement;
  dashboardId: string;
  tokenEndpoint?: SupersetTokenEndpointOptions;
  hideTitle?: boolean;
  hideTab?: boolean;
  hideChartControls?: boolean;
  referrerPolicy?: ReferrerPolicy;
}
