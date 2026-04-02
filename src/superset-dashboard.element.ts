export interface SupersetDashboardElementRenderOptions {
  apiPath: string;
  dashboardId: string;
  mountPoint: HTMLElement;
}

export function defineSupersetDashboardElement(
  tagName: string,
  renderDashboard: (options: SupersetDashboardElementRenderOptions) => Promise<void>
): void {
  if (customElements.get(tagName)) {
    return;
  }

  class SupersetDashboardElement extends HTMLElement {
    static get observedAttributes(): string[] {
      return ['id', 'apipath'];
    }

    connectedCallback(): void {
      this.style.display = this.style.display || 'block';
      this.style.width = this.style.width || '100%';
      this.style.minHeight = this.style.minHeight || '400px';
      void this.renderDashboard();
    }

    attributeChangedCallback(): void {
      if (this.isConnected) {
        void this.renderDashboard();
      }
    }

    private async renderDashboard(): Promise<void> {
      const dashboardId = this.getAttribute('id');
      const apiPath = this.getAttribute('apipath');

      if (!dashboardId || !apiPath) {
        this.innerHTML = '';
        return;
      }

      await renderDashboard({
        apiPath: apiPath.trim(),
        dashboardId: dashboardId.trim(),
        mountPoint: this,
      });
    }
  }

  customElements.define(tagName, SupersetDashboardElement);
}
