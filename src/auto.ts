import { renderSupersetEmbedWidget } from './index';
import { defineSupersetDashboardElement } from './superset-dashboard.element';

defineSupersetDashboardElement('superset-dashboard', async ({ apiPath, dashboardId, mountPoint }) => {
	await renderSupersetEmbedWidget({
		mountPoint,
		dashboardId,
		tokenEndpoint: {
			endpoint: apiPath,
			method: 'POST',
		},
	});
});
