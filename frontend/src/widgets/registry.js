import ReportPreviewWidget from "./ReportPreviewWidget.jsx";
import ServiceStatusWidget from "./ServiceStatusWidget.jsx";

/**
 * Registry mapping backend widget IDs (/api/v1/widgets) to React components.
 * Add new interactive widgets here without modifying page layouts.
 */
export const WIDGET_REGISTRY = {
  "report-preview": ReportPreviewWidget,
  "status-ping": ServiceStatusWidget,
};

export function resolveWidgetComponent(widgetId) {
  return WIDGET_REGISTRY[widgetId] || null;
}

export function listRegisteredWidgets() {
  return Object.keys(WIDGET_REGISTRY).sort();
}
